-- Ensure extension first
create extension if not exists pgcrypto;

-- Create contracts tables safely (idempotent where possible)
create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  status text not null default 'pending_client',
  current_version_id uuid null,
  created_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(project_id)
);

create table if not exists public.contract_versions (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id) on delete cascade,
  version_number int not null,
  status text not null default 'proposed',
  created_by uuid not null,
  created_at timestamptz not null default now()
);

create unique index if not exists contract_versions_unique_version
  on public.contract_versions(contract_id, version_number);

create table if not exists public.contract_version_clauses (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.contract_versions(id) on delete cascade,
  clause_text text not null,
  added_by text not null,
  is_default boolean not null default false,
  position int not null default 0
);

create index if not exists idx_contract_version_clauses_version
  on public.contract_version_clauses(version_id);

create table if not exists public.contract_decisions (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.contract_versions(id) on delete cascade,
  party text not null,
  decision text not null,
  remarks text null,
  decided_by uuid not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_contract_decisions_version
  on public.contract_decisions(version_id);

create table if not exists public.contract_amendments (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id) on delete cascade,
  requested_by text not null,
  requester_id uuid not null,
  remarks text null,
  proposed_changes jsonb null,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz null
);

create index if not exists idx_contract_amendments_contract
  on public.contract_amendments(contract_id);

-- Add FK for current_version_id if missing
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'contracts_current_version_fk'
  ) then
    alter table public.contracts
      add constraint contracts_current_version_fk
      foreign key (current_version_id) references public.contract_versions(id) on delete set null;
  end if;
end $$;

-- updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_contracts_updated_at on public.contracts;
create trigger set_contracts_updated_at
before update on public.contracts
for each row execute procedure public.set_updated_at();

-- Enable RLS
alter table public.contracts enable row level security;
alter table public.contract_versions enable row level security;
alter table public.contract_version_clauses enable row level security;
alter table public.contract_decisions enable row level security;
alter table public.contract_amendments enable row level security;

-- Policies (idempotent via create policy if not exists is not supported; guard using names)
do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'contracts' and policyname = 'contracts_select'
  ) then
    create policy contracts_select on public.contracts for select
      using (
        exists (
          select 1 from public.projects p
          where p.id = contracts.project_id
            and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      );
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'contracts' and policyname = 'contracts_modify'
  ) then
    create policy contracts_modify on public.contracts for all
      using (
        exists (
          select 1 from public.projects p
          where p.id = contracts.project_id
            and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      ) with check (
        exists (
          select 1 from public.projects p
          where p.id = project_id
            and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'contract_versions' and policyname = 'contract_versions_access'
  ) then
    create policy contract_versions_access on public.contract_versions for all
      using (
        exists (
          select 1 from public.contracts c join public.projects p on p.id = c.project_id
          where c.id = contract_id and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      ) with check (
        exists (
          select 1 from public.contracts c join public.projects p on p.id = c.project_id
          where c.id = contract_id and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'contract_version_clauses' and policyname = 'contract_version_clauses_access'
  ) then
    create policy contract_version_clauses_access on public.contract_version_clauses for all
      using (
        exists (
          select 1 from public.contract_versions v join public.contracts c on c.id = v.contract_id
          join public.projects p on p.id = c.project_id
          where v.id = version_id and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      ) with check (
        exists (
          select 1 from public.contract_versions v join public.contracts c on c.id = v.contract_id
          join public.projects p on p.id = c.project_id
          where v.id = version_id and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'contract_decisions' and policyname = 'contract_decisions_access'
  ) then
    create policy contract_decisions_access on public.contract_decisions for all
      using (
        exists (
          select 1 from public.contract_versions v join public.contracts c on c.id = v.contract_id
          join public.projects p on p.id = c.project_id
          where v.id = version_id and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      ) with check (
        exists (
          select 1 from public.contract_versions v join public.contracts c on c.id = v.contract_id
          join public.projects p on p.id = c.project_id
          where v.id = version_id and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'contract_amendments' and policyname = 'contract_amendments_access'
  ) then
    create policy contract_amendments_access on public.contract_amendments for all
      using (
        exists (
          select 1 from public.contracts c join public.projects p on p.id = c.project_id
          where c.id = contract_id and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      ) with check (
        exists (
          select 1 from public.contracts c join public.projects p on p.id = c.project_id
          where c.id = contract_id and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
        )
      );
  end if;
end $$;


