-- Admin cleanup for accidental registrations. Keep complete financial tombstones
-- in the restricted audit log before removing only fully cancelled records.
do $migration$
declare
  definition text := pg_get_functiondef('public.gym_action(text,jsonb,uuid)'::regprocedure);
  anchor text := $match$if exists(select 1 from payments where member_id=member_row.id) then raise exception 'This member has payment records. Archive the member instead of deleting.'; end if;$match$;
begin
  if strpos(definition, anchor)=0 then raise exception 'Member deletion guard missing'; end if;
  execute replace(definition, anchor, $replacement$
   if exists(select 1 from payments where member_id=member_row.id and not voided) then
     raise exception 'This member has payment records that are not cancelled. Cancel every payment before deleting an accidental member, or archive the member.';
   end if;
   if exists(select 1 from payments where member_id=member_row.id) then
     if exists(select 1 from memberships where member_id=member_row.id and not cancelled) then
       raise exception 'Cancel every membership before deleting this accidental member.';
     end if;
     if length(trim(coalesce(payload->>'reason',''))) not between 10 and 1000 then
       raise exception 'Explain the accidental registration in 10 to 1000 characters.';
     end if;
   end if;
   audit_extra:=audit_extra || jsonb_build_object(
     'deletedMember',to_jsonb(member_row),
     'deletedMemberships',coalesce((select jsonb_agg(to_jsonb(s) order by s.id) from memberships s where s.member_id=member_row.id and s.gym_id=g),'[]'::jsonb),
     'cancelledPaymentRecords',coalesce((select jsonb_agg(to_jsonb(p) order by p.id) from payments p where p.member_id=member_row.id and p.gym_id=g),'[]'::jsonb));
   delete from payments where member_id=member_row.id and gym_id=g and voided;
  $replacement$);
end;
$migration$;
