-- Package ownership and notification queue for Beaver Den.
alter table public.purchases
  add column if not exists child_id uuid
  references public.children(id) on delete set null;

create index if not exists purchases_family_child_status_idx
  on public.purchases (family_id, child_id, status, created_at desc);

create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  family_id uuid references public.families(id) on delete cascade,
  child_id uuid references public.children(id) on delete cascade,
  notification_type text not null,
  title text not null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists admin_notifications_unread_created_idx
  on public.admin_notifications (read_at, created_at desc);

alter table public.admin_notifications enable row level security;

drop policy if exists "Staff can read admin notifications" on public.admin_notifications;
create policy "Staff can read admin notifications"
  on public.admin_notifications for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'staff')
    )
  );

drop policy if exists "Staff can update admin notifications" on public.admin_notifications;
create policy "Staff can update admin notifications"
  on public.admin_notifications for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'staff')
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'staff')
    )
  );
