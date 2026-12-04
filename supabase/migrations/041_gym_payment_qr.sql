-- Static payment QR; no gateway or automatic confirmation.
alter table public.gyms add column payment_qr text not null default ''
  check (payment_qr = '' or (length(payment_qr) <= 600000 and payment_qr ~ '^data:image/png;base64,[A-Za-z0-9+/=]+$'));
alter table public.gyms add column payment_payee text not null default '' check (length(payment_payee) <= 100);

do $migration$
declare
  definition text;
  anchor text := $match$address=coalesce(payload->>'address','') where id=g;$match$;
begin
  definition := pg_get_functiondef('public.gym_action(text,jsonb,uuid)'::regprocedure);
  if strpos(definition, anchor) = 0 then raise exception 'Settings update anchor missing'; end if;
  execute replace(definition, anchor, $replacement$address=coalesce(payload->>'address',''),payment_qr=coalesce(payload->>'paymentQr',payment_qr),payment_payee=coalesce(payload->>'paymentPayee',payment_payee) where id=g;$replacement$);
  definition := pg_get_functiondef('public.get_gym_sections(text[])'::regprocedure);
  if strpos(definition, $match$'address',address) from gyms$match$) = 0 then raise exception 'Gym projection anchor missing'; end if;
  execute replace(definition, $match$'address',address) from gyms$match$, $replacement$'address',address,'paymentQr',payment_qr,'paymentPayee',payment_payee) from gyms$replacement$);
  definition := pg_get_functiondef('public.compact_audit_payload(jsonb)'::regprocedure);
  if strpos(definition, $match$k='photo'$match$) = 0 then raise exception 'Audit compaction anchor missing'; end if;
  execute replace(definition, $match$k='photo'$match$, $replacement$k in ('photo','paymentQr')$replacement$);
end;
$migration$;


