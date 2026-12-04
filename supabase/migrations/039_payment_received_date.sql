-- paid_at represents receipt of funds; recorded_at preserves entry time.
alter table public.payments add column recorded_at timestamptz;
update public.payments set recorded_at = paid_at;
alter table public.payments alter column recorded_at set default now();
alter table public.payments alter column recorded_at set not null;

do $migration$
declare
  definition text := pg_get_functiondef('public.gym_action(text,jsonb,uuid)'::regprocedure);
  anchor text := $match$ elsif action_type='payment' then$match$;
  insert_anchor text := 'insert into payments(gym_id,membership_id,member_id,amount,method,reference,receipt,request_id,gym_name,gym_phone,gym_address,member_name)';
  select_anchor text := 'select g,membership_row.id,membership_row.member_id,(payload->>''amount'')::bigint';
begin
  if strpos(definition,anchor)=0 or strpos(definition,insert_anchor)=0 or strpos(definition,select_anchor)=0 then
    raise exception 'Expected payment command structure was not found.';
  end if;
  definition := replace(definition, anchor, anchor || $guard$
   if payload ? 'paymentDate' and (nullif(payload->>'paymentDate','') is null or (payload->>'paymentDate')::date>day_value) then
     raise exception 'Choose a payment date on or before today.';
   end if;
$guard$);
  definition := replace(definition,insert_anchor,replace(insert_anchor,'member_name)','member_name,paid_at)'));
  definition := replace(definition, 'gy.address,m.name from gyms gy join members m on m.id=membership_row.member_id where gy.id=g;',
    $sql$gy.address,m.name,case when coalesce(nullif(payload->>'paymentDate','')::date,day_value)=day_value then now() else (nullif(payload->>'paymentDate','')::date + time '12:00') at time zone 'Asia/Kolkata' end from gyms gy join members m on m.id=membership_row.member_id where gy.id=g;$sql$);
  if strpos(definition, 'member_name,paid_at)')=0 or strpos(definition, 'time ''12:00''')=0 then
    raise exception 'Payment date insertion could not be installed.';
  end if;
  execute definition;
end;
$migration$;
