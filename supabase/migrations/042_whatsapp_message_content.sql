alter table public.gyms add column whatsapp_messages jsonb not null default '{}'::jsonb
  check (jsonb_typeof(whatsapp_messages) = 'object' and octet_length(whatsapp_messages::text) <= 16000);

do $migration$
declare definition text;
begin
  definition := pg_get_functiondef('public.gym_action(text,jsonb,uuid)'::regprocedure);
  if strpos(definition, 'payment_payee=') = 0 then raise exception 'QR settings migration required'; end if;
  definition := replace(definition, $match$payment_payee=coalesce(payload->>'paymentPayee',payment_payee) where id=g;$match$,
    $replacement$payment_payee=coalesce(payload->>'paymentPayee',payment_payee),whatsapp_messages=coalesce(payload->'whatsappMessages',whatsapp_messages) where id=g;$replacement$);
  execute definition;
  definition := pg_get_functiondef('public.get_gym_sections(text[])'::regprocedure);
  execute replace(definition, $match$'paymentPayee',payment_payee)$match$, $replacement$'paymentPayee',payment_payee,'whatsappMessages',whatsapp_messages)$replacement$);
end;
$migration$;
