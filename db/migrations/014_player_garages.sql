-- Keep player robots in slot order. Model, publication and record slots stay unchanged.
UPDATE users AS u
SET garage = jsonb_build_object('robots', COALESCE((
    SELECT jsonb_agg(bot ORDER BY position)
    FROM jsonb_array_elements(u.garage::jsonb) WITH ORDINALITY AS items(bot, position)
    WHERE position > 6
), '[]'::jsonb))::text
WHERE jsonb_typeof(u.garage::jsonb) = 'array';
