begin;
alter table public.memberships
  add column demo_payment_ref uuid unique,
  add column demo_amount integer check(demo_amount between 0 and 100000),
  add constraint membership_demo_fields check((demo_payment_ref is null and demo_amount is null) or (demo_payment_ref is not null and demo_amount is not null));
create function private.record_demo_checkout() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  select p.price into new.demo_amount from public.plans p where p.id=new.plan_id and p.active;
  if not found then raise exception 'Membership plan is not available'; end if;
  new.demo_payment_ref=gen_random_uuid();
  return new;
end; $$;
revoke all on function private.record_demo_checkout() from public,anon,authenticated;
create trigger ironcore_demo_checkout before insert on public.memberships
for each row execute function private.record_demo_checkout();
comment on column public.memberships.demo_payment_ref is 'Simulated checkout reference only; not evidence of a real payment.';
comment on column public.memberships.demo_amount is 'Plan price in INR at simulated checkout; no funds transferred.';
commit;