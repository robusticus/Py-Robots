// Tournament names include the player after the separator. Both sides must
// belong to different players for a result to qualify.
module.exports = `
    strpos(summary::jsonb->'names'->>0, ' · ') > 0
    AND strpos(summary::jsonb->'names'->>1, ' · ') > 0
    AND lower(split_part(summary::jsonb->'names'->>0, ' · ', 2))
        <> lower(split_part(summary::jsonb->'names'->>1, ' · ', 2))
    AND (summary::jsonb->>'seriesRound' IS NULL OR summary::jsonb->>'seriesRound' = '1')
`
