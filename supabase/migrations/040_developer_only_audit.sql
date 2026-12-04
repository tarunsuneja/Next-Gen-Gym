-- Audit reads are available only to allowlisted developers in their current gym.
do $migration$
declare
  definition text := pg_get_functiondef('public.get_history_page(text,integer,timestamptz,uuid,text,date,date,boolean)'::regprocedure);
  anchor text := $match$if p_kind='audit' then
  if r<>'owner' then raise exception 'Admin permission required.'; end if;$match$;
begin
  if strpos(definition,anchor)=0 then raise exception 'Expected audit permission guard not found.'; end if;
  execute replace(definition,anchor,$replacement$if p_kind='audit' then
  if not public.is_developer() then raise exception 'Developer access required.'; end if;$replacement$);
end;
$migration$;
