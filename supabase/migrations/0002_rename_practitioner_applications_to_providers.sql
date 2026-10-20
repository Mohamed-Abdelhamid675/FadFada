-- The doctor/provider table is called "providers".
alter table public.practitioner_applications rename to providers;
alter table public.providers rename constraint practitioner_applications_pkey to providers_pkey;
alter table public.providers rename constraint practitioner_applications_id_fkey to providers_id_fkey;
alter table public.providers rename constraint practitioner_applications_type_check to providers_type_check;
alter table public.providers rename constraint practitioner_applications_status_check to providers_status_check;
alter policy "applications: read" on public.providers rename to "providers: read";
alter policy "applications: submit own" on public.providers rename to "providers: submit own";
alter policy "applications: admin review" on public.providers rename to "providers: admin review";
