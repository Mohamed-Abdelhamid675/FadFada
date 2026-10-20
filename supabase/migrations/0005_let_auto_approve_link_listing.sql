-- Signed-in users still can't change their own role, email or listing link,
-- but the auto-approval step (running inside the provider's request) may set the link.
create or replace function public.protect_profile_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin()
     and coalesce(current_setting('fadfada.system_update', true), '') <> 'on' then
    new.role := old.role;
    new.email := old.email;
    new.therapist_profile_id := old.therapist_profile_id;
  end if;
  return new;
end;
$$;

create or replace function public.auto_approve_provider()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform set_config('fadfada.system_update', 'on', true);
  update public.providers set status = 'approved', updated_at = now() where id = new.id;
  update public.profiles set therapist_profile_id = new.id::text where id = new.id;
  perform set_config('fadfada.system_update', '', true);
  return null;
end;
$$;
revoke execute on function public.auto_approve_provider() from public, anon, authenticated;
