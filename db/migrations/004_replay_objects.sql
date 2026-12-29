-- Allow MCP recordings to move from inline data to compressed replay objects.
ALTER TABLE agent_runs ADD COLUMN IF NOT EXISTS object_key TEXT;
