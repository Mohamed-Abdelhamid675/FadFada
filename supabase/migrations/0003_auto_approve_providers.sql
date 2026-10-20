-- Temporary: approve every provider as soon as they submit, until manual review is set up.
-- To turn it off later: drop trigger auto_approve_provider on public.providers;
create or replace function public.auto_approve_provider()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.providers set status = 'approved', updated_at = now() where id = new.id;
  return null;
end;
$$;
revoke execute on function public.auto_approve_provider() from public, anon, authenticated;

create trigger auto_approve_provider
  after insert on public.providers
  for each row execute function public.auto_approve_provider();

update public.providers set status = 'approved', updated_at = now() where status = 'underReview';
