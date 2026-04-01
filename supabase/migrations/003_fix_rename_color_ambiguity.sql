-- Fix ambiguous column reference in rename_color function
-- Variable "is_rented" clashed with the column name on public.colors

DROP FUNCTION IF EXISTS rename_color(UUID, TEXT, TEXT);

CREATE OR REPLACE FUNCTION rename_color(
    p_user_id UUID,
    p_hex_value TEXT,
    p_new_name TEXT
)
RETURNS JSONB AS $$
DECLARE
    v_owner_id UUID;
    v_is_rented BOOLEAN;
    v_rental_expires TIMESTAMPTZ;
BEGIN
    p_hex_value := UPPER(p_hex_value);

    -- Get color info
    SELECT owner_id, is_rented, rental_expires
    INTO v_owner_id, v_is_rented, v_rental_expires
    FROM public.colors WHERE hex = p_hex_value;

    IF v_owner_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Color not found');
    END IF;

    -- Check ownership or valid rental
    IF v_owner_id != p_user_id THEN
        IF NOT v_is_rented OR v_rental_expires < NOW() THEN
            RETURN jsonb_build_object('success', false, 'error', 'Not authorized to rename');
        END IF;
    END IF;

    -- Update name
    UPDATE public.colors
    SET name = p_new_name, named_at = NOW()
    WHERE hex = p_hex_value;

    RETURN jsonb_build_object('success', true, 'name', p_new_name);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
