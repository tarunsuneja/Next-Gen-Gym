-- New memberships end on the same calendar day in the target month.
-- PostgreSQL clamps month-end dates; existing periods are not rewritten.
do $migration$
declare
  definition text := pg_get_functiondef('public.gym_action(text,jsonb,uuid)'::regprocedure);
  anchor text := 'end_value:=(start_value+make_interval(months=>plan_row.months))::date-1;';
begin
  if strpos(definition, anchor) = 0 then raise exception 'Membership expiry anchor missing'; end if;
  execute replace(definition, anchor, 'end_value:=(start_value+make_interval(months=>plan_row.months))::date;');
end;
$migration$;
