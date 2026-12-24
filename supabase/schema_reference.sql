-- Schema aktif Invoice BAS pada project Supabase bas_invoicing.
-- Sudah diterapkan dan diverifikasi pada project ref dvplezzcsolohjbquadp.
create extension if not exists pgcrypto;

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  sequence_no integer,
  invoice_number text not null unique,
  verification_id text not null unique default ('VER-' || gen_random_uuid()::text),
  invoice_date date not null default current_date,
  customer_name text not null,
  job_no text,
  po_date date,
  discount numeric(16,2) not null default 0 check (discount >= 0),
  deposit numeric(16,2) not null default 0 check (deposit >= 0),
  bank_code text not null default 'BASF' check (bank_code in ('BASF','BASA','BASC','NONE')),
  subtotal numeric(16,2) not null default 0 check (subtotal >= 0),
  grand_total numeric(16,2) not null default 0 check (grand_total >= 0),
  status text not null default 'issued' check (status in ('draft','issued','paid','void')),
  legacy_source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  item_date date,
  item_name text not null,
  quantity numeric(16,3) not null default 0 check (quantity >= 0),
  unit text not null default 'pcs',
  unit_price numeric(16,2) not null default 0 check (unit_price >= 0),
  line_total numeric(16,2) not null default 0 check (line_total >= 0),
  sort_order integer not null default 1,
  legacy_sheet_row integer,
  created_at timestamptz not null default now()
);

create table if not exists public.company_settings (
  id integer primary key default 1 check (id = 1),
  company_name text not null default 'PT. BANGUNAN ABID SEJAHTERA',
  address text,
  phone text,
  email text,
  logo_url text,
  signatory_name text,
  bank_accounts jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists invoices_date_idx on public.invoices(invoice_date desc);
create index if not exists invoices_customer_idx on public.invoices using gin (to_tsvector('simple', customer_name));
create index if not exists invoice_items_invoice_id_idx on public.invoice_items(invoice_id, sort_order);
create index if not exists invoices_verification_id_idx on public.invoices(verification_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists invoices_set_updated_at on public.invoices;
create trigger invoices_set_updated_at before update on public.invoices
for each row execute function public.set_updated_at();
drop trigger if exists company_settings_set_updated_at on public.company_settings;
create trigger company_settings_set_updated_at before update on public.company_settings
for each row execute function public.set_updated_at();

alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.company_settings enable row level security;

drop policy if exists "admin full access invoices" on public.invoices;
create policy "admin full access invoices" on public.invoices for all to authenticated
using (((select auth.jwt())->'app_metadata'->>'role') = 'admin')
with check (((select auth.jwt())->'app_metadata'->>'role') = 'admin');
drop policy if exists "admin full access invoice items" on public.invoice_items;
create policy "admin full access invoice items" on public.invoice_items for all to authenticated
using (((select auth.jwt())->'app_metadata'->>'role') = 'admin')
with check (((select auth.jwt())->'app_metadata'->>'role') = 'admin');
drop policy if exists "admin full access company settings" on public.company_settings;
create policy "admin full access company settings" on public.company_settings for all to authenticated
using (((select auth.jwt())->'app_metadata'->>'role') = 'admin')
with check (((select auth.jwt())->'app_metadata'->>'role') = 'admin');

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.invoices, public.invoice_items, public.company_settings to authenticated;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.verify_invoice_impl(p_verification_id text)
returns table(invoice_number text, verification_id text, invoice_date date, customer_name text,
 job_no text, subtotal numeric, discount numeric, deposit numeric, grand_total numeric, status text)
language sql stable security definer set search_path = '' as $
  select i.invoice_number, i.verification_id, i.invoice_date, i.customer_name,
    i.job_no, i.subtotal, i.discount, i.deposit, i.grand_total, i.status
  from public.invoices i where i.verification_id = p_verification_id and i.status <> 'void' limit 1;
$;
revoke all on function private.verify_invoice_impl(text) from public;
grant execute on function private.verify_invoice_impl(text) to anon, authenticated;

create or replace function public.verify_invoice(p_verification_id text)
returns table(invoice_number text, verification_id text, invoice_date date, customer_name text,
 job_no text, subtotal numeric, discount numeric, deposit numeric, grand_total numeric, status text)
language sql stable security invoker set search_path = '' as $
  select * from private.verify_invoice_impl(p_verification_id);
$;
revoke all on function public.verify_invoice(text) from public;
grant execute on function public.verify_invoice(text) to anon, authenticated;

create or replace function public.update_invoice(p_invoice_id uuid, p_invoice jsonb, p_items jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
begin
  if coalesce(auth.jwt()->'app_metadata'->>'role','') <> 'admin' then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  update public.invoices set
    sequence_no = nullif(p_invoice->>'sequence_no','')::integer,
    invoice_number = p_invoice->>'invoice_number',
    invoice_date = (p_invoice->>'invoice_date')::date,
    customer_name = p_invoice->>'customer_name',
    job_no = nullif(p_invoice->>'job_no',''),
    po_date = nullif(p_invoice->>'po_date','')::date,
    discount = coalesce(nullif(p_invoice->>'discount','')::numeric,0),
    deposit = coalesce(nullif(p_invoice->>'deposit','')::numeric,0),
    bank_code = coalesce(p_invoice->>'bank_code','BASF'),
    subtotal = coalesce(nullif(p_invoice->>'subtotal','')::numeric,0),
    grand_total = coalesce(nullif(p_invoice->>'grand_total','')::numeric,0),
    status = coalesce(p_invoice->>'status','issued')
  where id = p_invoice_id;
  if not found then raise exception 'Invoice not found' using errcode = 'P0002'; end if;
  delete from public.invoice_items where invoice_id = p_invoice_id;
  insert into public.invoice_items(invoice_id,item_date,item_name,quantity,unit,unit_price,line_total,sort_order)
  select p_invoice_id,x.item_date,x.item_name,x.quantity,x.unit,x.unit_price,x.line_total,x.sort_order
  from jsonb_to_recordset(coalesce(p_items,'[]'::jsonb)) as x(
    item_date date,item_name text,quantity numeric,unit text,unit_price numeric,line_total numeric,sort_order integer
  );
  return p_invoice_id;
end;
$$;
revoke all on function public.update_invoice(uuid,jsonb,jsonb) from public;
grant execute on function public.update_invoice(uuid,jsonb,jsonb) to authenticated;

insert into public.company_settings(id,company_name,address,phone,email,signatory_name,bank_accounts)
values (1,'PT. BANGUNAN ABID SEJAHTERA',
'Jl. Tiga Puluh Waisai, Waigeo Selatan, Raja Ampat; Jl. Jend. Ahmad Yani No. 21 D (Ochang Autosport)',
'0812.4897.5637','birunisq@gmail.com','Rizal',
'{"BASF":{"bank":"BANK BRI","account":"031.00100.2652.301","owner":"PT. BANGUNAN ABID SEJAHTERA"},"BASA":{"bank":"BANK BRI","account":"031.00100.2597.307","owner":"PT. BANGUNAN ABID SEJAHTERA"},"BASC":{"bank":"BANK BRI","account":"031.00100.2650.309","owner":"PT. BANGUNAN ABID SEJAHTERA"}}'::jsonb)
on conflict(id) do nothing;

insert into storage.buckets(id,name,public)
values ('company-assets','company-assets',true),('invoice-pdfs','invoice-pdfs',false)
on conflict(id) do update set public=excluded.public;

drop policy if exists "public read company assets" on storage.objects;
create policy "public read company assets" on storage.objects for select to anon,authenticated using(bucket_id='company-assets');
drop policy if exists "admin manage company assets" on storage.objects;
create policy "admin manage company assets" on storage.objects for all to authenticated
using(bucket_id='company-assets' and ((select auth.jwt())->'app_metadata'->>'role')='admin')
with check(bucket_id='company-assets' and ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "admin manage invoice pdfs" on storage.objects;
create policy "admin manage invoice pdfs" on storage.objects for all to authenticated
using(bucket_id='invoice-pdfs' and ((select auth.jwt())->'app_metadata'->>'role')='admin')
with check(bucket_id='invoice-pdfs' and ((select auth.jwt())->'app_metadata'->>'role')='admin');
