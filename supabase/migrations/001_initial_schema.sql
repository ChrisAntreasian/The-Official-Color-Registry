-- The Official Color Registry - Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE transaction_type AS ENUM ('claim', 'buy', 'sell', 'rent');
CREATE TYPE listing_type AS ENUM ('sale', 'rental');

-- ============================================
-- USERS TABLE
-- ============================================
-- Extends Supabase auth.users with app-specific data

CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    balance INTEGER NOT NULL DEFAULT 1000,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 30),
    CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_]+$'),
    CONSTRAINT balance_non_negative CHECK (balance >= 0)
);

-- ============================================
-- COLORS TABLE
-- ============================================
-- Each claimed color in the registry

CREATE TABLE public.colors (
    hex TEXT PRIMARY KEY,
    owner_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    name TEXT,
    is_rented BOOLEAN NOT NULL DEFAULT FALSE,
    rental_expires TIMESTAMPTZ,
    price INTEGER NOT NULL DEFAULT 100,
    for_sale BOOLEAN NOT NULL DEFAULT FALSE,
    is_premium BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    named_at TIMESTAMPTZ,
    
    CONSTRAINT hex_format CHECK (hex ~ '^[0-9A-F]{6}$'),
    CONSTRAINT name_length CHECK (name IS NULL OR char_length(name) <= 100),
    CONSTRAINT price_positive CHECK (price > 0)
);

-- ============================================
-- TRANSACTIONS TABLE
-- ============================================
-- History of all color transactions

CREATE TABLE public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    color_hex TEXT NOT NULL REFERENCES public.colors(hex) ON DELETE CASCADE,
    from_user UUID REFERENCES public.users(id) ON DELETE SET NULL,
    to_user UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    price INTEGER NOT NULL,
    type transaction_type NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT price_non_negative CHECK (price >= 0)
);

-- ============================================
-- LISTINGS TABLE
-- ============================================
-- Colors currently for sale or rent

CREATE TABLE public.listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    color_hex TEXT NOT NULL REFERENCES public.colors(hex) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    price INTEGER NOT NULL,
    type listing_type NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    
    CONSTRAINT price_positive CHECK (price > 0),
    CONSTRAINT unique_active_listing UNIQUE (color_hex)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_colors_owner ON public.colors(owner_id);
CREATE INDEX idx_colors_for_sale ON public.colors(for_sale) WHERE for_sale = TRUE;
CREATE INDEX idx_colors_created ON public.colors(created_at DESC);
CREATE INDEX idx_colors_named ON public.colors(named_at DESC) WHERE named_at IS NOT NULL;

CREATE INDEX idx_transactions_color ON public.transactions(color_hex);
CREATE INDEX idx_transactions_to_user ON public.transactions(to_user);
CREATE INDEX idx_transactions_created ON public.transactions(created_at DESC);

CREATE INDEX idx_listings_type ON public.listings(type);
CREATE INDEX idx_listings_price ON public.listings(price);
CREATE INDEX idx_listings_created ON public.listings(created_at DESC);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create user profile on auth signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, username, balance)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(
            NEW.raw_user_meta_data->>'username',
            'user_' || substring(NEW.id::text, 1, 8)
        ),
        1000
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if color is premium and return price
CREATE OR REPLACE FUNCTION get_color_price(hex_value TEXT)
RETURNS INTEGER AS $$
DECLARE
    price INTEGER := 100;
BEGIN
    -- Black & White
    IF hex_value IN ('000000', 'FFFFFF') THEN
        RETURN 1000;
    END IF;
    
    -- Primary colors
    IF hex_value IN ('FF0000', '00FF00', '0000FF') THEN
        RETURN 750;
    END IF;
    
    -- Secondary colors
    IF hex_value IN ('FFFF00', 'FF00FF', '00FFFF') THEN
        RETURN 500;
    END IF;
    
    -- Sequential patterns
    IF hex_value IN ('123456', 'ABCDEF', '654321', 'FEDCBA') THEN
        RETURN 500;
    END IF;
    
    -- Memorable colors
    IF hex_value IN ('C0FFEE', 'BADA55', 'DECADE', 'BEEFED', 'FACADE', 'DEFACE') THEN
        RETURN 500;
    END IF;
    
    -- Repeating patterns (AABBCC)
    IF substring(hex_value, 1, 1) = substring(hex_value, 2, 1) AND
       substring(hex_value, 3, 1) = substring(hex_value, 4, 1) AND
       substring(hex_value, 5, 1) = substring(hex_value, 6, 1) THEN
        RETURN 300;
    END IF;
    
    RETURN 100;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Claim a color
CREATE OR REPLACE FUNCTION claim_color(
    user_id UUID,
    hex_value TEXT
)
RETURNS JSONB AS $$
DECLARE
    color_price INTEGER;
    user_balance INTEGER;
    is_premium BOOLEAN;
BEGIN
    -- Normalize hex
    hex_value := UPPER(hex_value);
    
    -- Check if color already claimed
    IF EXISTS (SELECT 1 FROM public.colors WHERE hex = hex_value) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Color already claimed');
    END IF;
    
    -- Get price
    color_price := get_color_price(hex_value);
    is_premium := color_price > 100;
    
    -- Get user balance
    SELECT balance INTO user_balance FROM public.users WHERE id = user_id;
    
    IF user_balance IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'User not found');
    END IF;
    
    IF user_balance < color_price THEN
        RETURN jsonb_build_object('success', false, 'error', 'Insufficient balance');
    END IF;
    
    -- Deduct balance
    UPDATE public.users SET balance = balance - color_price WHERE id = user_id;
    
    -- Create color
    INSERT INTO public.colors (hex, owner_id, price, is_premium)
    VALUES (hex_value, user_id, color_price, is_premium);
    
    -- Record transaction
    INSERT INTO public.transactions (color_hex, to_user, price, type)
    VALUES (hex_value, user_id, color_price, 'claim');
    
    RETURN jsonb_build_object(
        'success', true,
        'hex', hex_value,
        'price', color_price,
        'is_premium', is_premium
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Rename a color
CREATE OR REPLACE FUNCTION rename_color(
    user_id UUID,
    hex_value TEXT,
    new_name TEXT
)
RETURNS JSONB AS $$
DECLARE
    color_owner UUID;
    is_rented BOOLEAN;
    rental_exp TIMESTAMPTZ;
BEGIN
    hex_value := UPPER(hex_value);
    
    -- Get color info
    SELECT owner_id, is_rented, rental_expires 
    INTO color_owner, is_rented, rental_exp
    FROM public.colors WHERE hex = hex_value;
    
    IF color_owner IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Color not found');
    END IF;
    
    -- Check ownership or valid rental
    IF color_owner != user_id THEN
        IF NOT is_rented OR rental_exp < NOW() THEN
            RETURN jsonb_build_object('success', false, 'error', 'Not authorized to rename');
        END IF;
    END IF;
    
    -- Update name
    UPDATE public.colors 
    SET name = new_name, named_at = NOW()
    WHERE hex = hex_value;
    
    RETURN jsonb_build_object('success', true, 'name', new_name);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- TRIGGERS
-- ============================================

CREATE TRIGGER on_user_update
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view all profiles"
    ON public.users FOR SELECT
    USING (true);

CREATE POLICY "Users can update own profile"
    ON public.users FOR UPDATE
    USING (auth.uid() = id);

-- Colors policies
CREATE POLICY "Anyone can view colors"
    ON public.colors FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can insert colors"
    ON public.colors FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Owners can update their colors"
    ON public.colors FOR UPDATE
    USING (auth.uid() = owner_id);

-- Transactions policies
CREATE POLICY "Users can view their transactions"
    ON public.transactions FOR SELECT
    USING (auth.uid() = to_user OR auth.uid() = from_user);

CREATE POLICY "Authenticated can insert transactions"
    ON public.transactions FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Listings policies
CREATE POLICY "Anyone can view listings"
    ON public.listings FOR SELECT
    USING (true);

CREATE POLICY "Users can manage their listings"
    ON public.listings FOR ALL
    USING (auth.uid() = seller_id);

-- ============================================
-- SEED SOME PREMIUM COLORS (optional)
-- ============================================
-- Uncomment to pre-register premium colors without owners

-- INSERT INTO public.colors (hex, price, is_premium) VALUES
--     ('000000', 1000, true),
--     ('FFFFFF', 1000, true),
--     ('FF0000', 750, true),
--     ('00FF00', 750, true),
--     ('0000FF', 750, true);
