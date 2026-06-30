-- Mission Control — Supabase schema
-- Run this in the Supabase SQL editor when connecting the app.

create type entity_type as enum ('personal', 'murren_estates', 'tullett_estates');
create type mortgage_type as enum ('interest_only', 'repayment');
create type investment_type as enum ('pension', 'isa', 'gia', 'cash');
create type compliance_type as enum ('gas_safety', 'eicr', 'buildings_insurance', 'mortgage_expiry', 'other');

create table profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  current_age integer not null default 37,
  target_work_optional_age integer not null default 55,
  target_passive_income numeric(12, 2) not null default 60000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table entities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  type entity_type not null,
  ownership_percentage numeric(5, 2) not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table home (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  address text not null,
  current_valuation numeric(12, 2) not null,
  mortgage_balance numeric(12, 2) not null default 0,
  monthly_payment numeric(10, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table properties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  entity_id uuid references entities(id) on delete set null,
  address text not null,
  ownership_percentage numeric(5, 2) not null default 100,
  current_valuation numeric(12, 2) not null,
  mortgage_balance numeric(12, 2) not null default 0,
  planned_mortgage_balance numeric(12, 2),
  monthly_mortgage_payment numeric(10, 2) not null default 0,
  monthly_rent numeric(10, 2) not null default 0,
  management_fee_percent numeric(5, 2) not null default 10,
  is_home boolean not null default false,
  include_in_net_worth boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table mortgages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  property_id uuid references properties(id) on delete cascade,
  lender text not null,
  balance numeric(12, 2) not null,
  interest_rate numeric(5, 2) not null,
  monthly_payment numeric(10, 2) not null,
  type mortgage_type not null default 'interest_only',
  fixed_rate_expiry date,
  remortgage_alert_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table investments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  type investment_type not null,
  name text not null,
  current_value numeric(12, 2) not null,
  monthly_contribution numeric(10, 2) not null default 0,
  projected_growth_rate numeric(5, 2) not null default 6,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table compliance_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  property_id uuid references properties(id) on delete cascade,
  type compliance_type not null,
  label text not null,
  due_date date not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Row Level Security
alter table profiles enable row level security;
alter table entities enable row level security;
alter table home enable row level security;
alter table properties enable row level security;
alter table mortgages enable row level security;
alter table investments enable row level security;
alter table compliance_items enable row level security;

create policy "Users manage own profile" on profiles for all using (auth.uid() = user_id);
create policy "Users manage own entities" on entities for all using (auth.uid() = user_id);
create policy "Users manage own home" on home for all using (auth.uid() = user_id);
create policy "Users manage own properties" on properties for all using (auth.uid() = user_id);
create policy "Users manage own mortgages" on mortgages for all using (auth.uid() = user_id);
create policy "Users manage own investments" on investments for all using (auth.uid() = user_id);
create policy "Users manage own compliance" on compliance_items for all using (auth.uid() = user_id);

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at before update on profiles for each row execute function update_updated_at();
create trigger entities_updated_at before update on entities for each row execute function update_updated_at();
create trigger home_updated_at before update on home for each row execute function update_updated_at();
create trigger properties_updated_at before update on properties for each row execute function update_updated_at();
create trigger mortgages_updated_at before update on mortgages for each row execute function update_updated_at();
create trigger investments_updated_at before update on investments for each row execute function update_updated_at();
create trigger compliance_updated_at before update on compliance_items for each row execute function update_updated_at();
