-- HOTFIX 004: organizers should be able to manually add a player even
-- after they've closed public registration. The insert policy only
-- checked is_open=true, blocking the organizer's own "Add Player Manually"
-- button once registration closed.

drop policy if exists "players_public_register" on players;
create policy "players_public_register" on players
  for insert with check (
    exists (
      select 1 from tournaments t
      where t.id = tournament_id
      and (
        t.is_open = true
        or t.organizer_id = auth.uid()
        or public.is_admin()
      )
    )
  );
