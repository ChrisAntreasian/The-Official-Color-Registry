-- Buy Color Function
-- Add this to your Supabase SQL Editor after the initial schema

CREATE OR REPLACE FUNCTION buy_color(
    listing_id UUID,
    buyer_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_listing RECORD;
    v_seller_id UUID;
    v_color_hex TEXT;
    v_price INTEGER;
    v_buyer_balance INTEGER;
BEGIN
    -- Get listing details
    SELECT * INTO v_listing FROM public.listings WHERE id = listing_id;
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Listing not found');
    END IF;
    
    v_seller_id := v_listing.seller_id;
    v_color_hex := v_listing.color_hex;
    v_price := v_listing.price;
    
    -- Can't buy your own listing
    IF v_seller_id = buyer_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'Cannot buy your own listing');
    END IF;
    
    -- Check buyer balance
    SELECT balance INTO v_buyer_balance FROM public.users WHERE id = buyer_id;
    
    IF v_buyer_balance < v_price THEN
        RETURN jsonb_build_object('success', false, 'error', 'Insufficient balance');
    END IF;
    
    -- Handle sale vs rental
    IF v_listing.type = 'sale' THEN
        -- Transfer ownership
        UPDATE public.colors 
        SET owner_id = buyer_id, for_sale = false
        WHERE hex = v_color_hex;
        
        -- Transfer funds
        UPDATE public.users SET balance = balance - v_price WHERE id = buyer_id;
        UPDATE public.users SET balance = balance + v_price WHERE id = v_seller_id;
        
        -- Record transaction
        INSERT INTO public.transactions (color_hex, from_user, to_user, price, type)
        VALUES (v_color_hex, v_seller_id, buyer_id, v_price, 'buy');
        
        -- Remove listing
        DELETE FROM public.listings WHERE id = listing_id;
        
    ELSE
        -- Rental: Set rental period
        UPDATE public.colors 
        SET is_rented = true, 
            rental_expires = NOW() + INTERVAL '30 minutes'
        WHERE hex = v_color_hex;
        
        -- Transfer rental fee
        UPDATE public.users SET balance = balance - v_price WHERE id = buyer_id;
        UPDATE public.users SET balance = balance + v_price WHERE id = v_seller_id;
        
        -- Record transaction
        INSERT INTO public.transactions (color_hex, from_user, to_user, price, type)
        VALUES (v_color_hex, v_seller_id, buyer_id, v_price, 'rent');
        
        -- Remove listing
        DELETE FROM public.listings WHERE id = listing_id;
    END IF;
    
    RETURN jsonb_build_object(
        'success', true,
        'type', v_listing.type,
        'hex', v_color_hex,
        'price', v_price
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- List Color for Sale Function
CREATE OR REPLACE FUNCTION list_color_for_sale(
    user_id UUID,
    hex_value TEXT,
    sale_price INTEGER,
    sale_type TEXT DEFAULT 'sale'
)
RETURNS JSONB AS $$
DECLARE
    v_owner_id UUID;
BEGIN
    hex_value := UPPER(hex_value);
    
    -- Verify ownership
    SELECT owner_id INTO v_owner_id FROM public.colors WHERE hex = hex_value;
    
    IF v_owner_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Color not found');
    END IF;
    
    IF v_owner_id != user_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not the owner');
    END IF;
    
    -- Check if already listed
    IF EXISTS (SELECT 1 FROM public.listings WHERE color_hex = hex_value) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Already listed');
    END IF;
    
    -- Validate price
    IF sale_price < 1 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Price must be positive');
    END IF;
    
    -- Create listing
    INSERT INTO public.listings (color_hex, seller_id, price, type)
    VALUES (hex_value, user_id, sale_price, sale_type::listing_type);
    
    -- Mark color as for sale
    UPDATE public.colors SET for_sale = true WHERE hex = hex_value;
    
    RETURN jsonb_build_object('success', true, 'hex', hex_value, 'price', sale_price);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Remove Listing Function
CREATE OR REPLACE FUNCTION remove_listing(
    user_id UUID,
    hex_value TEXT
)
RETURNS JSONB AS $$
BEGIN
    hex_value := UPPER(hex_value);
    
    -- Verify ownership of listing
    IF NOT EXISTS (
        SELECT 1 FROM public.listings 
        WHERE color_hex = hex_value AND seller_id = user_id
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Listing not found or not owner');
    END IF;
    
    -- Remove listing
    DELETE FROM public.listings WHERE color_hex = hex_value AND seller_id = user_id;
    
    -- Update color
    UPDATE public.colors SET for_sale = false WHERE hex = hex_value;
    
    RETURN jsonb_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Expire Rentals Function (call via cron job or Edge Function)
CREATE OR REPLACE FUNCTION expire_rentals()
RETURNS INTEGER AS $$
DECLARE
    expired_count INTEGER;
BEGIN
    UPDATE public.colors
    SET is_rented = false, rental_expires = NULL
    WHERE is_rented = true AND rental_expires < NOW();
    
    GET DIAGNOSTICS expired_count = ROW_COUNT;
    RETURN expired_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
