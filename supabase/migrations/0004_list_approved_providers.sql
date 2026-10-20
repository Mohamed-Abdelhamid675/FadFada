-- Public directory of approved providers: only what a patient needs to see (no national ID, phone, documents or email).
create or replace function public.approved_providers()
returns table (id uuid, type text, profile jsonb, approved_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.type, p.profile - 'phone', p.updated_at
  from public.providers p
  where p.status = 'approved';
$$;
revoke execute on function public.approved_providers() from public;
grant execute on function public.approved_providers() to anon, authenticated;

-- An approved provider's public listing id is their account id, so their bookings show up for them.
update public.profiles pf set therapist_profile_id = pr.id::text
from public.providers pr
where pr.id = pf.id and pr.status = 'approved' and pf.therapist_profile_id is null;
