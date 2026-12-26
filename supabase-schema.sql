-- The 5,000 Challenge: minimal anonymous referral analytics.
-- Run this whole script in Supabase SQL Editor.
-- It stores random referral codes and visit events only, not names, emails or Facebook credentials.

create extension if not exists pgcrypto;

create table if not exists public.challenge_referrals (
  code text primary key,
  created_at timestamptz not null default now(),
  visit_count bigint not null default 0
);

create table if not exists public.challenge_visits (
  id bigint generated always as identity primary key,
  visited_at timestamptz not null default now(),
  ref_code text null references public.challenge_referrals(code)
);

alter table public.challenge_referrals enable row level security;
alter table public.challenge_visits enable row level security;

-- No direct table access for anonymous visitors. They use the limited RPC functions below.
revoke all on public.challenge_referrals from anon, authenticated;
revoke all on public.challenge_visits from anon, authenticated;

create or replace function public.get_or_create_referral_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  new_code text;
begin
  new_code := upper(substr(encode(gen_random_bytes(8), 'hex'), 1, 10));
  insert into public.challenge_referrals(code) values (new_code)
  on conflict do nothing;
  return new_code;
end;
$$;

create or replace function public.record_campaign_visit(p_ref_code text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_ref_code is not null and exists (
    select 1 from public.challenge_referrals where code = upper(p_ref_code)
  ) then
    insert into public.challenge_visits(ref_code) values (upper(p_ref_code));
    update public.challenge_referrals
      set visit_count = visit_count + 1
      where code = upper(p_ref_code);
  else
    insert into public.challenge_visits(ref_code) values (null);
  end if;
end;
$$;

create or replace function public.get_campaign_stats()
returns json
language sql
security definer
set search_path = public
as $$
  select json_build_object(
    'total_visits', (select count(*) from public.challenge_visits),
    'referral_visits', (select count(*) from public.challenge_visits where ref_code is not null)
  );
$$;

revoke all on function public.get_or_create_referral_code() from public;
revoke all on function public.record_campaign_visit(text) from public;
revoke all on function public.get_campaign_stats() from public;
grant execute on function public.get_or_create_referral_code() to anon, authenticated;
grant execute on function public.record_campaign_visit(text) to anon, authenticated;
grant execute on function public.get_campaign_stats() to anon, authenticated;
