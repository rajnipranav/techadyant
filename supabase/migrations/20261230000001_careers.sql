-- Careers hub: its own Supabase project, separate from Labs.
-- Schema only. No keys and no subscriber data belong in this repository.

create schema if not exists admin;
create schema if not exists private;

-- ---------------------------------------------------------------- admin

create table admin.sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null,
  kind text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table admin.source_checks (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references admin.sources on delete cascade,
  checked_at timestamptz not null default now(),
  ok boolean not null,
  note text
);
create table admin.admin_users (
  user_id uuid primary key,
  role text not null check (role in ('owner','admin','counsellor','finance','trainer')),
  created_at timestamptz not null default now()
);
create table admin.submission_log (
  id bigint generated always as identity primary key,
  kind text not null,
  received_at timestamptz not null default now(),
  outcome text not null
);
create table admin.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  table_name text not null,
  action text not null,
  row_id text
);

-- ---------------------------------------------------------------- public

create table public.lab_areas (
  id text primary key,
  name text not null,
  summary text not null default '',
  sort int not null default 0
);
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  lab_area_id text not null references public.lab_areas,
  title text not null,
  hours int not null check (hours > 0),
  summary text not null default '',
  job_roles text[] not null default '{}',
  status text not null default 'planned' check (status in ('planned','open','running')),
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
create table public.updates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body text not null default '',
  source_id uuid references admin.sources,
  source_url text not null check (source_url ~ '^https://'),
  source_date date,
  labs_signal_id text,
  status text not null default 'draft' check (status in ('draft','approved','published','archived')),
  published_at timestamptz,
  created_by uuid,
  approved_by uuid
);
create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  type text not null check (type in ('job','internship','apprenticeship','hackathon','scholarship','scheme')),
  title text not null,
  organisation text not null,
  summary text not null default '',
  official_url text not null check (official_url ~ '^https://'),
  source_id uuid references admin.sources,
  eligibility text[] not null default '{}' check (eligibility <@ array['iti','diploma','degree','working']),
  location_scope text not null check (location_scope in ('vijayapura','karnataka','india','online')),
  location_detail text,
  cost text not null default 'free' check (cost in ('free','paid')),
  pay_note text,
  opens_on date,
  closes_on date,
  checked_at date not null default current_date,
  link_ok boolean not null default true,
  status text not null default 'draft' check (status in ('draft','approved','published','archived')),
  published_at timestamptz
);
create table public.career_guides (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  role_title text not null,
  summary text not null default '',
  body text not null default '',
  skills text[] not null default '{}',
  typical_employers text[] not null default '{}',
  source_url text not null check (source_url ~ '^https://'),
  pay_note text,
  pay_source_url text,
  pay_source_date date,
  status text not null default 'draft' check (status in ('draft','approved','published','archived')),
  last_reviewed_on date,
  -- a pay figure is never shown without saying where and when it came from
  check (pay_note is null or (pay_source_url is not null and pay_source_date is not null))
);

create table public.update_lab_areas (update_id uuid references public.updates on delete cascade, lab_area_id text references public.lab_areas, primary key (update_id, lab_area_id));
create table public.update_courses (update_id uuid references public.updates on delete cascade, course_id uuid references public.courses on delete cascade, primary key (update_id, course_id));
create table public.opportunity_lab_areas (opportunity_id uuid references public.opportunities on delete cascade, lab_area_id text references public.lab_areas, primary key (opportunity_id, lab_area_id));
create table public.opportunity_courses (opportunity_id uuid references public.opportunities on delete cascade, course_id uuid references public.courses on delete cascade, primary key (opportunity_id, course_id));
create table public.guide_lab_areas (guide_id uuid references public.career_guides on delete cascade, lab_area_id text references public.lab_areas, primary key (guide_id, lab_area_id));
create table public.guide_courses (guide_id uuid references public.career_guides on delete cascade, course_id uuid references public.courses on delete cascade, primary key (guide_id, course_id));

-- Nothing is published without a lab area. (The source link is a not-null column.)
-- So: insert as draft, link the lab areas, then set status to 'published'.
create function admin.require_lab_area() returns trigger language plpgsql set search_path = '' as $$
declare found_one boolean;
begin
  if new.status = 'published' then
    execute format('select exists (select 1 from public.%I where %I = $1)', tg_argv[0], tg_argv[1]) into found_one using new.id;
    if not found_one then raise exception 'link a lab area before publishing'; end if;
  end if;
  return new;
end $$;
create trigger updates_need_lab before insert or update on public.updates for each row execute function admin.require_lab_area('update_lab_areas', 'update_id');
create trigger opportunities_need_lab before insert or update on public.opportunities for each row execute function admin.require_lab_area('opportunity_lab_areas', 'opportunity_id');
create trigger guides_need_lab before insert or update on public.career_guides for each row execute function admin.require_lab_area('guide_lab_areas', 'guide_id');

-- open / closing_soon (14 days) / closed, by the date in India
create view public.opportunity_listing with (security_invoker = true) as
  select o.*,
    case
      when o.closes_on < (now() at time zone 'Asia/Kolkata')::date then 'closed'
      when o.closes_on <= (now() at time zone 'Asia/Kolkata')::date + 14 then 'closing_soon'
      else 'open'
    end as state
  from public.opportunities o;

-- ---------------------------------------------------------------- admin (digests)

create table admin.digests (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  week_of date not null,
  status text not null default 'draft' check (status in ('draft','approved','sent')),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create table admin.digest_items (
  digest_id uuid not null references admin.digests on delete cascade,
  item_type text not null check (item_type in ('update','opportunity','guide')),
  item_id uuid not null,
  sort int not null default 0,
  primary key (digest_id, item_type, item_id)
);

-- ---------------------------------------------------------------- private

create table private.subscribers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  channel text not null default 'email' check (channel = 'email'),
  contact text not null unique,
  age_band text not null check (age_band in ('under18','18to24','25plus')),
  guardian_name text,
  guardian_contact text,
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  check (age_band <> 'under18' or (guardian_name is not null and guardian_contact is not null))
);
create table private.subscriber_interests (
  subscriber_id uuid not null references private.subscribers on delete cascade,
  lab_area_id text not null references public.lab_areas,
  primary key (subscriber_id, lab_area_id)
);
create table private.consent_records (
  id bigint generated always as identity primary key,
  subscriber_id uuid not null references private.subscribers on delete cascade,
  consent_text text not null,
  consent_version text not null,
  given_at timestamptz not null default now(),
  given_by text not null check (given_by in ('self','guardian'))
);

-- ---------------------------------------------------------------- audit

create function admin.audit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into admin.audit_log (actor, table_name, action, row_id)
  values (
    nullif(current_setting('request.jwt.claim.sub', true), '')::uuid,
    tg_table_schema || '.' || tg_table_name,
    tg_op,
    coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id', to_jsonb(new) ->> 'user_id', to_jsonb(old) ->> 'user_id')
  );
  return coalesce(new, old);
end $$;

do $$
declare t text;
begin
  foreach t in array array['public.lab_areas','public.courses','public.updates','public.opportunities','public.career_guides',
                           'admin.sources','admin.admin_users','admin.digests','private.subscribers']
  loop
    execute format('create trigger audit after insert or update or delete on %s for each row execute function admin.audit()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- access

do $$
declare t record;
begin
  for t in select schemaname, tablename from pg_tables where schemaname in ('public','admin','private') loop
    execute format('alter table %I.%I enable row level security', t.schemaname, t.tablename);
    execute format('revoke all on %I.%I from anon, authenticated', t.schemaname, t.tablename);
  end loop;
end $$;
revoke all on schema admin, private from anon, authenticated;
revoke all on public.opportunity_listing from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant select on public.lab_areas, public.courses, public.updates, public.opportunities, public.career_guides, public.opportunity_listing,
  public.update_lab_areas, public.update_courses, public.opportunity_lab_areas, public.opportunity_courses, public.guide_lab_areas, public.guide_courses
  to anon, authenticated, service_role;

-- staff ids stay private
revoke select on public.updates from anon, authenticated;
grant select (id, slug, title, summary, body, source_id, source_url, source_date, labs_signal_id, status, published_at) on public.updates to anon, authenticated;

create policy read on public.lab_areas for select using (true);
create policy read on public.courses for select using (true);
create policy read on public.update_lab_areas for select using (true);
create policy read on public.update_courses for select using (true);
create policy read on public.opportunity_lab_areas for select using (true);
create policy read on public.opportunity_courses for select using (true);
create policy read on public.guide_lab_areas for select using (true);
create policy read on public.guide_courses for select using (true);
create policy read_published on public.updates for select using (status = 'published');
create policy read_published on public.opportunities for select using (status = 'published');
create policy read_published on public.career_guides for select using (status = 'published');

-- ---------------------------------------------------------------- sign-up and unsubscribe
-- The private schema is never exposed through the API. The site's server calls
-- these two functions with the service key; nobody else may run them.

create function public.careers_subscribe(
  p_name text, p_email text, p_age_band text, p_guardian_name text, p_guardian_contact text,
  p_areas text[], p_consent_text text, p_consent_version text
) returns void language plpgsql security definer set search_path = '' as $$
declare sid uuid;
begin
  insert into private.subscribers (name, contact, age_band, guardian_name, guardian_contact)
  values (p_name, lower(p_email), p_age_band, p_guardian_name, p_guardian_contact)
  on conflict (contact) do update set
    name = excluded.name, age_band = excluded.age_band, guardian_name = excluded.guardian_name,
    guardian_contact = excluded.guardian_contact, unsubscribed_at = null
  returning id into sid;
  delete from private.subscriber_interests where subscriber_id = sid;
  insert into private.subscriber_interests (subscriber_id, lab_area_id) select sid, unnest(p_areas);
  insert into private.consent_records (subscriber_id, consent_text, consent_version, given_by)
  values (sid, p_consent_text, p_consent_version, case when p_age_band = 'under18' then 'guardian' else 'self' end);
end $$;

create function public.careers_unsubscribe(p_token uuid) returns void
language sql security definer set search_path = '' as $$
  update private.subscribers set unsubscribed_at = coalesce(unsubscribed_at, now()) where unsubscribe_token = p_token;
$$;

revoke all on function public.careers_subscribe(text,text,text,text,text,text[],text,text) from public, anon, authenticated;
revoke all on function public.careers_unsubscribe(uuid) from public, anon, authenticated;
grant execute on function public.careers_subscribe(text,text,text,text,text,text[],text,text) to service_role;
grant execute on function public.careers_unsubscribe(uuid) to service_role;
