-- SQL integration test; run only in a dedicated test/development project.
-- Creates two synthetic auth rows, simulates PostgREST role and JWT claims,
-- and rolls back all changes. Does not test live email/password authentication.
begin;
do $test$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  row_a uuid;
  row_b uuid;
  n integer;
begin
  insert into auth.users(id,aud,role,email) values
    (a,'authenticated','authenticated',a::text || '@example.invalid'),
    (b,'authenticated','authenticated',b::text || '@example.invalid');
  perform set_config('request.jwt.claim.sub', a::text, true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'role','authenticated','is_anonymous',false)::text,true);
  execute 'set local role authenticated';
  insert into public.journal_entries(taxonomy_version,emotion_path) values('test-v1',array['synthetic-a']) returning id into row_a;
  update public.journal_entries set identification_confidence=3 where id=row_a;
  get diagnostics n=row_count;
  if n<>1 then raise exception 'Owner update failed'; end if;
  perform set_config('request.jwt.claim.sub',b::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'role','authenticated','is_anonymous',false)::text,true);
  insert into public.journal_entries(taxonomy_version,emotion_path) values('test-v1',array['synthetic-b']) returning id into row_b;
  select count(*) into n from public.journal_entries where id in(row_a,row_b);
  if n<>1 then raise exception 'Cross-account read failed'; end if;
  update public.journal_entries set identification_confidence=4 where id=row_a;
  get diagnostics n=row_count;
  if n<>0 then raise exception 'Cross-account update succeeded'; end if;
  delete from public.journal_entries where id=row_a;
  get diagnostics n=row_count;
  if n<>0 then raise exception 'Cross-account delete succeeded'; end if;
  begin
    insert into public.journal_entries(user_id,taxonomy_version) values(a,'test-v1');
    raise exception 'Spoofed insert succeeded';
  exception when insufficient_privilege then null; end;
  begin
    update public.journal_entries set user_id=a where id=row_b;
    raise exception 'Owner reassignment succeeded';
  exception when insufficient_privilege then null; end;
  delete from public.journal_entries where id=row_b;
  get diagnostics n=row_count;
  if n<>1 then raise exception 'Owner delete failed'; end if;
  perform set_config('request.jwt.claim.sub',a::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'role','authenticated','is_anonymous',true)::text,true);
  select count(*) into n from public.journal_entries where id=row_a;
  if n<>0 then raise exception 'Anonymous-auth read succeeded'; end if;
  begin
    insert into public.journal_entries(taxonomy_version) values('test-v1');
    raise exception 'Anonymous-auth insert succeeded';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  execute 'set local role anon';
  begin
    perform 1 from public.journal_entries;
    raise exception 'Unauthenticated read succeeded';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.journal_entries(user_id,taxonomy_version) values(a,'test-v1');
    raise exception 'Unauthenticated insert succeeded';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  delete from auth.users where id=a;
  if exists(select 1 from public.journal_entries where id=row_a) then raise exception 'Cascade failed'; end if;
end $test$;
select 'PASS: owner CRUD, cross-user isolation, anonymous blocking, account cascade; synthetic transaction rolled back' as result;
rollback;
