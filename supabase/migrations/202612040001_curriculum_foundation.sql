-- Beaver Den curriculum foundation.
-- Additive only: existing rows and current visual components remain unchanged.

alter table public.families
  add column if not exists postal_code text,
  add column if not exists travel_radius_miles integer;

alter table public.families
  drop constraint if exists families_travel_radius_miles_check;

alter table public.families
  add constraint families_travel_radius_miles_check
  check (
    travel_radius_miles is null
    or travel_radius_miles between 1 and 250
  );

alter table public.intake_responses
  add column if not exists child_id uuid
  references public.children(id) on delete cascade;

create index if not exists intake_responses_child_status_updated_idx
  on public.intake_responses (child_id, status, updated_at desc);

alter table public.blueprints
  add column if not exists package text,
  add column if not exists blueprint_version integer not null default 1,
  add column if not exists generation_progress jsonb not null default '{}'::jsonb,
  add column if not exists generated_at timestamptz,
  add column if not exists published_at timestamptz;

alter table public.blueprints
  drop constraint if exists blueprints_package_check;

alter table public.blueprints
  add constraint blueprints_package_check
  check (package is null or package in ('semester', 'annual'));
