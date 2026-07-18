-- HOTFIX: handle_new_user() couldn't resolve the `user_role` enum type
-- because the Supabase Auth service role's search_path doesn't include
-- `public` by default. Schema-qualifying the type + setting search_path
-- explicitly fixes it for good.

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    new.raw_user_meta_data->>'phone',
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'organizer'::public.user_role)
  );
  return new;
end;
$$ language plpgsql security definer
set search_path = public;
