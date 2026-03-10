-- Contracts system schema
-- Tables: contracts, contract_versions, contract_version_clauses, contract_decisions, contract_amendments

create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  status text not null default 'pending_client', -- pending_client | active | amend_pending
  current_version_id uuid null,
  created_by uuid not null, -- profiles.id (freelancer/owner)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(project_id)
);

create table if not exists public.contract_versions (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id) on delete cascade,
  version_number int not null,
  status text not null default 'proposed', -- draft | proposed | active | superseded | rejected
  created_by uuid not null, -- profiles.id (owner or client)
  created_at timestamptz not null default now()
);

create unique index if not exists contract_versions_unique_version
  on public.contract_versions(contract_id, version_number);

create table if not exists public.contract_version_clauses (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.contract_versions(id) on delete cascade,
  clause_text text not null,
  added_by text not null, -- 'owner' | 'client' | 'system'
  is_default boolean not null default false,
  position int not null default 0
);

create index if not exists idx_contract_version_clauses_version
  on public.contract_version_clauses(version_id);

create table if not exists public.contract_decisions (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.contract_versions(id) on delete cascade,
  party text not null, -- 'owner' | 'client'
  decision text not null, -- 'accepted' | 'rejected'
  remarks text null,
  decided_by uuid not null, -- profiles.id or auth.user id
  created_at timestamptz not null default now()
);

create index if not exists idx_contract_decisions_version
  on public.contract_decisions(version_id);

create table if not exists public.contract_amendments (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id) on delete cascade,
  requested_by text not null, -- 'owner' | 'client'
  requester_id uuid not null, -- profiles.id
  remarks text null,
  proposed_changes jsonb null, -- optional structured deltas
  status text not null default 'open', -- open | accepted | rejected | withdrawn
  created_at timestamptz not null default now(),
  resolved_at timestamptz null
);

create index if not exists idx_contract_amendments_contract
  on public.contract_amendments(contract_id);

-- Link contracts.current_version_id to contract_versions.id after table exists
alter table public.contracts
  add constraint contracts_current_version_fk
  foreign key (current_version_id) references public.contract_versions(id) on delete set null;

-- Updated at trigger for contracts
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

-- Basic RLS (enable; permissive policies can be refined later)
alter table public.contracts enable row level security;
alter table public.contract_versions enable row level security;
alter table public.contract_version_clauses enable row level security;
alter table public.contract_decisions enable row level security;
alter table public.contract_amendments enable row level security;

-- For now, allow authenticated users to access rows tied to projects they own or are client of
-- You may refine these with has_role() or joins to projects.freelancer_id/client_user_id

create policy contracts_select on public.contracts for select
  using (
    exists (
      select 1 from public.projects p
      where p.id = contracts.project_id
        and (p.freelancer_id = auth.uid() or p.client_user_id = auth.uid())
    )
  );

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


