begin;
-- Fix recursive assignments/profiles RLS while retaining role authorization.
create or replace function private.valid_assignment_pair(p_member uuid,p_trainer uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null
    and (select private.my_role()) = 'admin'
    and p_member <> p_trainer
    and exists(select 1 from public.profiles p where p.id=p_member and p.role='member')
    and exists(select 1 from public.profiles p where p.id=p_trainer and p.role='trainer')
$$;
revoke all on function private.valid_assignment_pair(uuid,uuid) from public,anon,authenticated;
grant execute on function private.valid_assignment_pair(uuid,uuid) to authenticated;
alter policy assignments_admin on public.assignments
  using ((select private.my_role())='admin')
  with check (private.valid_assignment_pair(member_id,trainer_id));

commit;
