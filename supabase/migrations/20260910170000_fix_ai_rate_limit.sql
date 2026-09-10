drop function if exists public.consume_ai_rate_limit(text, integer);

create function public.consume_ai_rate_limit(
  p_identifier_hash text,
  p_maximum_requests integer default 100
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_window timestamptz := date_trunc('hour', now());
  updated_count integer;
begin
  insert into public.ai_request_limits (
    identifier_hash, window_started_at, request_count
  ) values (
    p_identifier_hash, current_window, 1
  )
  on conflict on constraint ai_request_limits_pkey
  do update set request_count = ai_request_limits.request_count + 1
  returning request_count into updated_count;

  delete from public.ai_request_limits
  where window_started_at < now() - interval '2 days';

  return updated_count <= greatest(1, least(p_maximum_requests, 100));
end;
$$;

revoke all on function public.consume_ai_rate_limit(text, integer)
from public, anon, authenticated;
grant execute on function public.consume_ai_rate_limit(text, integer)
to service_role;
