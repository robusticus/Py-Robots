-- Resolve one existing Baddie duplicate before registering unique robot names.
DO $$
DECLARE
    candidate RECORD;
BEGIN
    IF EXISTS (
        SELECT 1 FROM users u,
        LATERAL jsonb_array_elements(u.garage::jsonb) AS b(bot)
        WHERE lower(b.bot->>'name') = 'baddie1'
    ) OR EXISTS (SELECT 1 FROM robot_registry WHERE name = 'Baddie1') THEN
        RETURN;
    END IF;

    SELECT * INTO candidate FROM (
        SELECT u.name AS owner, (b.ordinality - 1)::integer AS slot,
               count(*) OVER () AS matches
        FROM users u,
        LATERAL jsonb_array_elements(u.garage::jsonb) WITH ORDINALITY AS b(bot, ordinality)
        WHERE b.ordinality > 6 AND lower(b.bot->>'name') = 'baddie'
    ) duplicates
    WHERE matches > 1
    ORDER BY owner::text DESC, slot DESC
    LIMIT 1;
    IF NOT FOUND THEN RETURN; END IF;

    UPDATE users SET garage = jsonb_set(
        garage::jsonb, ARRAY[candidate.slot::text, 'name'], to_jsonb('Baddie1'::text)
    )::text, revision = revision + 1
    WHERE name = candidate.owner;

    UPDATE published_robots SET name = 'Baddie1',
        snapshot = jsonb_set(snapshot::jsonb, '{name}', to_jsonb('Baddie1'::text))::text
    WHERE owner = candidate.owner AND slot = candidate.slot;

    UPDATE robot_registry SET name = 'Baddie1'
    WHERE owner = candidate.owner AND slot = candidate.slot;
END $$;
