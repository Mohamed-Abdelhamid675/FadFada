-- =====================================================================
-- FadFada database: tables, security rules (RLS) and file storage.
--
-- HOW TO RUN: Supabase dashboard -> SQL Editor -> New query ->
-- paste this whole file -> Run. Run it once, on a new project.
--
-- Security model: every table has Row Level Security turned on, so each
-- person can only read or change their own rows. Practitioners can also see
-- their own clients' sessions. Admins (the verification team) can see
-- practitioner applications.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. PROFILES: one row per account (client, practitioner or admin).
--    Passwords are kept by Supabase Auth, never here.
-- ---------------------------------------------------------------------
create table public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  role                 text not null check (role in ('patient', 'practitioner', 'admin')),
  email                text not null,
  full_name            text not null default '',
  nickname             text not null default '',
  anonymous_mode       boolean not null default false,
  -- The public profile clients book with (e.g. 'th-nour'). Set by the team after approval.
  therapist_profile_id text,
  created_at           timestamptz not null default now()
);

-- Helper: is the signed-in person an admin?
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Helper: the public profile id of the signed-in practitioner (null for everyone else).
create function public.my_therapist_profile_id() returns text
language sql stable security definer set search_path = public as $$
  select therapist_profile_id from public.profiles where id = auth.uid();
$$;

-- When someone signs up, create their profile from the details sent with the sign-up.
-- Nobody can make themselves an admin this way.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  requested_role text := coalesce(new.raw_user_meta_data ->> 'role', 'patient');
begin
  if requested_role not in ('patient', 'practitioner') then
    requested_role := 'patient';
  end if;
  insert into public.profiles (id, role, email, full_name, nickname, anonymous_mode)
  values (
    new.id,
    requested_role,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'nickname', ''),
    coalesce((new.raw_user_meta_data ->> 'anonymous_mode')::boolean, false)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- People may edit their own name and nickname, but not their role, email or public profile link.
-- (Changes made in the SQL Editor, where there is no signed-in user, are allowed.)
create function public.protect_profile_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.email := old.email;
    new.therapist_profile_id := old.therapist_profile_id;
  end if;
  return new;
end;
$$;

create trigger protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();


-- ---------------------------------------------------------------------
-- 2. INTAKES: each client's answers to the intake questions.
-- ---------------------------------------------------------------------
create table public.intakes (
  patient_id   uuid primary key references public.profiles (id) on delete cascade,
  safety       jsonb not null,
  concerns     text[] not null default '{}',
  goals        text not null default '',
  preferences  jsonb not null,
  completed_at timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 3. PRACTITIONER APPLICATIONS: licences, ID details and verification checks.
-- ---------------------------------------------------------------------
create table public.practitioner_applications (
  id           uuid primary key references public.profiles (id) on delete cascade,
  type         text not null check (type in ('psychiatrist', 'psychotherapist', 'coach')),
  profile      jsonb not null,
  national_id  text not null,
  credentials  jsonb not null default '{}',
  documents    jsonb not null default '{}',
  declarations jsonb not null,
  status       text not null default 'underReview' check (status in ('underReview', 'needsInfo', 'approved', 'rejected')),
  checks       jsonb not null default '{}',
  review_note  text not null default '',
  submitted_at timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 4. BOOKINGS: booked sessions.
-- ---------------------------------------------------------------------
create table public.bookings (
  id               text primary key,
  patient_id       uuid not null references public.profiles (id) on delete cascade,
  therapist_id     text not null,
  start            timestamptz not null,
  duration_minutes integer not null check (duration_minutes > 0),
  mode             text not null check (mode in ('video', 'audio')),
  price_egp        integer not null check (price_egp >= 0),
  status           text not null default 'confirmed' check (status in ('confirmed', 'completed', 'missed', 'cancelled')),
  payment_status   text not null default 'pending' check (payment_status in ('pending', 'paid', 'refunded')),
  created_at       timestamptz not null default now()
);

create index bookings_patient_idx on public.bookings (patient_id);
create index bookings_therapist_idx on public.bookings (therapist_id);
-- Two people can never hold the same confirmed time with the same therapist.
create unique index bookings_no_double_booking on public.bookings (therapist_id, start) where status = 'confirmed';

-- Times already taken with a therapist, without revealing who booked them.
create function public.taken_slots(p_therapist_id text)
returns table (start timestamptz, duration_minutes integer)
language sql stable security definer set search_path = public as $$
  select b.start, b.duration_minutes from public.bookings b
  where b.therapist_id = p_therapist_id and b.status = 'confirmed';
$$;


-- ---------------------------------------------------------------------
-- 5. CALLS: start and end time of every session call (never audio or video).
-- ---------------------------------------------------------------------
create table public.calls (
  id           text primary key,
  booking_id   text not null references public.bookings (id) on delete cascade,
  patient_id   uuid not null references public.profiles (id) on delete cascade,
  therapist_id text not null,
  mode         text not null check (mode in ('video', 'audio')),
  started_at   timestamptz not null,
  ended_at     timestamptz,
  ended_by     text check (ended_by in ('patient', 'practitioner', 'system'))
);

create index calls_booking_idx on public.calls (booking_id);

-- Helper: is this booking the signed-in person's (as client or as practitioner)?
create function public.is_my_booking(p_booking_id text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.bookings b
    where b.id = p_booking_id
      and (b.patient_id = auth.uid() or b.therapist_id = public.my_therapist_profile_id())
  );
$$;


-- ---------------------------------------------------------------------
-- 6. SECURITY RULES (Row Level Security)
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.intakes enable row level security;
alter table public.practitioner_applications enable row level security;
alter table public.bookings enable row level security;
alter table public.calls enable row level security;

-- Profiles: yourself; admins see everyone; practitioners see their own clients.
create policy "profiles: read" on public.profiles for select using (
  id = auth.uid()
  or public.is_admin()
  or (
    role = 'patient'
    and exists (
      select 1 from public.bookings b
      where b.patient_id = profiles.id and b.therapist_id = public.my_therapist_profile_id()
    )
  )
);
create policy "profiles: create own" on public.profiles for insert
  with check (id = auth.uid() and role in ('patient', 'practitioner'));
create policy "profiles: update own" on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- Intakes: the client; their practitioners can read them before sessions.
create policy "intakes: client" on public.intakes for all
  using (patient_id = auth.uid()) with check (patient_id = auth.uid());
create policy "intakes: practitioner reads clients" on public.intakes for select using (
  exists (
    select 1 from public.bookings b
    where b.patient_id = intakes.patient_id and b.therapist_id = public.my_therapist_profile_id()
  )
);

-- Applications: the applicant submits and reads their own; only admins review them.
create policy "applications: read" on public.practitioner_applications for select
  using (id = auth.uid() or public.is_admin());
create policy "applications: submit own" on public.practitioner_applications for insert
  with check (id = auth.uid() and status = 'underReview');
create policy "applications: admin review" on public.practitioner_applications for update
  using (public.is_admin()) with check (public.is_admin());

-- Bookings: clients book and cancel their own; practitioners see and complete theirs.
create policy "bookings: read" on public.bookings for select using (
  patient_id = auth.uid() or therapist_id = public.my_therapist_profile_id() or public.is_admin()
);
create policy "bookings: client books" on public.bookings for insert
  with check (patient_id = auth.uid() and status = 'confirmed');
create policy "bookings: update own" on public.bookings for update
  using (patient_id = auth.uid() or therapist_id = public.my_therapist_profile_id())
  with check (patient_id = auth.uid() or therapist_id = public.my_therapist_profile_id());

-- Calls: only the two people in the session.
create policy "calls: read" on public.calls for select using (public.is_my_booking(booking_id) or public.is_admin());
create policy "calls: start" on public.calls for insert with check (public.is_my_booking(booking_id));
create policy "calls: end" on public.calls for update
  using (public.is_my_booking(booking_id)) with check (public.is_my_booking(booking_id));


-- ---------------------------------------------------------------------
-- 7. FILE STORAGE for practitioner documents (ID and licence scans).
--    Private: each practitioner uploads into a folder named after their
--    account; only they and admins can open the files.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('practitioner-documents', 'practitioner-documents', false)
on conflict (id) do nothing;

create policy "documents: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'practitioner-documents' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "documents: read own or admin" on storage.objects for select to authenticated
  using (
    bucket_id = 'practitioner-documents'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );
