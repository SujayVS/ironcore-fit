begin;
-- Monthly renewal reward and private member goals.
-- Staff-recorded attendance is the source of truth; no client-supplied discounts.
alter table public.memberships
  add column demo_list_price integer check (demo_list_price between 0 and 100000),
  add column renewal_discount_pct integer not null default 0 check (renewal_discount_pct in (0,10)),
  add column reward_month date,
  add constraint membership_reward_fields check (
    (renewal_discount_pct=0 and reward_month is null)
    or (renewal_discount_pct=10 and reward_month is not null and demo_list_price is not null)
  ),
  add constraint membership_reward_price check (
    demo_list_price is null or
    (demo_amount is not null and demo_amount=round(demo_list_price*(100-renewal_discount_pct)/100.0)::integer)
  );

-- One discounted renewal per earned month; declining releases the reservation.
create unique index membership_one_reward_per_month on public.memberships(member_id,reward_month)
where reward_month is not null and status <> 'Declined';

create or replace function public.renewal_reward()
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
  uid uuid := auth.uid();
  month_start date := date_trunc('month',current_date::timestamp)::date;
  prior_start date := (month_start-interval '1 month')::date;
  visits integer;
  prior_visits integer;
  has_approved boolean;
  used_current boolean;
  used_prior boolean;
  earned date := null;
begin
  if uid is null or (select private.my_role()) is distinct from 'member' then
    raise exception 'Member access required' using errcode='42501';
  end if;
  select count(*)::integer into visits from public.attendance
    where member_id=uid and visit_on>=month_start and visit_on<=current_date;
  select count(*)::integer into prior_visits from public.attendance
    where member_id=uid and visit_on>=prior_start and visit_on<month_start;
  select exists(select 1 from public.memberships
    where member_id=uid and status='Approved') into has_approved;
  select exists(select 1 from public.memberships
    where member_id=uid and reward_month=month_start and status<>'Declined') into used_current;
  select exists(select 1 from public.memberships
    where member_id=uid and reward_month=prior_start and status<>'Declined') into used_prior;
  if has_approved then
    if prior_visits>=12 and not used_prior then earned:=prior_start;
    elsif visits>=12 and not used_current then earned:=month_start;
    end if;
  end if;
  return jsonb_build_object(
    'visits',visits,'prior_visits',prior_visits,'month_start',month_start,
    'prior_month',prior_start,'has_approved',has_approved,
    'current_used',used_current,'prior_used',used_prior,'reward_month',earned,
    'discount_pct',case when earned is null then 0 else 10 end,
    'threshold',12);
end; $$;
revoke all on function public.renewal_reward() from public,anon,authenticated;
grant execute on function public.renewal_reward() to authenticated;

create or replace function private.record_demo_checkout() returns trigger
language plpgsql security invoker set search_path='' as $$
declare reward jsonb;
begin
  select p.price into new.demo_list_price from public.plans p where p.id=new.plan_id and p.active;
  if not found then raise exception 'Membership plan is not available'; end if;
  -- Owner-created historical fixtures or maintenance rows do not earn a reward.
  if auth.uid() is not null then
    if new.member_id is distinct from auth.uid() then
      raise exception 'Member access required' using errcode='42501';
    end if;
    reward:=public.renewal_reward();
    new.renewal_discount_pct:=(reward->>'discount_pct')::integer;
    new.reward_month:=(reward->>'reward_month')::date;
  else
    new.renewal_discount_pct:=0;
    new.reward_month:=null;
  end if;
  new.demo_amount:=round(new.demo_list_price*(100-new.renewal_discount_pct)/100.0)::integer;
  new.demo_payment_ref:=gen_random_uuid();
  return new;
end; $$;
revoke all on function private.record_demo_checkout() from public,anon,authenticated;

create table public.member_goals (
  id bigint generated always as identity primary key,
  member_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check(char_length(trim(title)) between 1 and 160),
  note text not null default '' check(char_length(note)<=500),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.member_goals enable row level security;
create index member_goals_member_idx on public.member_goals(member_id);
revoke all on public.member_goals from anon,authenticated;
grant select,insert(member_id,title,note),update(completed),delete on public.member_goals to authenticated;
create policy goals_read on public.member_goals for select to authenticated
  using(member_id=(select auth.uid()) and (select private.my_role())='member');
create policy goals_add on public.member_goals for insert to authenticated
  with check(member_id=(select auth.uid()) and (select private.my_role())='member');
create policy goals_update on public.member_goals for update to authenticated
  using(member_id=(select auth.uid()) and (select private.my_role())='member')
  with check(member_id=(select auth.uid()) and (select private.my_role())='member');
create policy goals_delete on public.member_goals for delete to authenticated
  using(member_id=(select auth.uid()) and (select private.my_role())='member');
comment on column public.memberships.demo_amount is 'Final simulated renewal amount in INR; no funds transferred.';
comment on column public.memberships.demo_list_price is 'Original plan price at request creation; null for older records.';
comment on column public.memberships.reward_month is 'Calendar month whose attendance reward was used; null when undiscounted.';

commit;
