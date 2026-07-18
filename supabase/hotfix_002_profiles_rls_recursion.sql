-- HOTFIX 002: "infinite recursion detected in policy for relation profiles"
-- The admin-select/update policies on `profiles` queried `profiles` again
-- inside their own USING clause, causing Postgres to recurse into the same
-- policy forever. Moving the admin check into a SECURITY DEFINER function
-- (owned by a role that bypasses RLS) breaks the recursion.

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "profile_admin_select_all" on profiles;
create policy "profile_admin_select_all" on profiles
  for select using (public.is_admin());

drop policy if exists "profile_admin_update_all" on profiles;
create policy "profile_admin_update_all" on profiles
  for update using (public.is_admin());

-- Also simplify the tournaments/players admin checks to use the same
-- function (not required to fix the recursion, but keeps one source of truth).
drop policy if exists "tournament_owner_update" on tournaments;
create policy "tournament_owner_update" on tournaments
  for update using (organizer_id = auth.uid() or public.is_admin());

drop policy if exists "tournament_owner_delete" on tournaments;
create policy "tournament_owner_delete" on tournaments
  for delete using (organizer_id = auth.uid() or public.is_admin());

drop policy if exists "players_organizer_update" on players;
create policy "players_organizer_update" on players
  for update using (
    exists (
      select 1 from tournaments t
      where t.id = tournament_id
      and (t.organizer_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "players_organizer_delete" on players;
create policy "players_organizer_delete" on players
  for delete using (
    exists (
      select 1 from tournaments t
      where t.id = tournament_id
      and (t.organizer_id = auth.uid() or public.is_admin())
    )
  );
