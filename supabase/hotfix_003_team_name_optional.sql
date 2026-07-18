-- HOTFIX 003: team_name should never have been required.
-- At registration time, players join a TOURNAMENT (an event/pool) —
-- actual teams only get formed later, during the auction. team_name
-- is really just an optional "hosting club/brand" label for the header.

alter table tournaments alter column team_name drop not null;
alter table tournaments alter column tournament_name set not null;
