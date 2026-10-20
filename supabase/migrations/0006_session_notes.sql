-- Short structured notes for each session. Providers write and approve; clients read only approved notes.
create table public.session_notes (
  booking_id text primary key references public.bookings(id) on delete cascade,
  patient_id uuid not null references public.profiles(id) on delete cascade,
  therapist_id text not null,
  complaints text[] not null default '{}',
  diagnosis text[] not null default '{}',
  prescription text[] not null default '{}',
  exercises text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'approved')),
  source text not null default 'provider' check (source in ('ai', 'provider')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz
);
create index session_notes_patient_idx on public.session_notes (patient_id);
create index session_notes_therapist_idx on public.session_notes (therapist_id);

alter table public.session_notes enable row level security;

-- The provider of the session, for a booking that really is theirs with that client.
create or replace function public.is_my_session_as_provider(p_booking_id text, p_patient_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.bookings b
    where b.id = p_booking_id and b.patient_id = p_patient_id
      and b.therapist_id = public.my_therapist_profile_id()
  );
$$;

create policy "notes: provider reads" on public.session_notes for select
  using (therapist_id = public.my_therapist_profile_id());
create policy "notes: client reads approved" on public.session_notes for select
  using (patient_id = auth.uid() and status = 'approved');
create policy "notes: provider writes" on public.session_notes for insert
  with check (public.is_my_session_as_provider(booking_id, patient_id) and therapist_id = public.my_therapist_profile_id());
-- Only drafts can be changed; once approved the note is final.
create policy "notes: provider edits draft" on public.session_notes for update
  using (therapist_id = public.my_therapist_profile_id() and status = 'draft')
  with check (public.is_my_session_as_provider(booking_id, patient_id) and therapist_id = public.my_therapist_profile_id());
