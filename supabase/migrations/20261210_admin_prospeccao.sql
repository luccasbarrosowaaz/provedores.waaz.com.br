create schema if not exists pvd_admin;
revoke all on schema pvd_admin from public, anon, authenticated;
create table pvd_admin.login(email text primary key, password_hash text, setup_hash text, setup_expires timestamptz, epoch integer not null default 0);
create table pvd_admin.sessions(hash text primary key, email text not null references pvd_admin.login, epoch int not null, expires timestamptz not null);
create table pvd_admin.attempts(bucket bigint primary key,n int not null);
create table pvd_admin.pipeline(cnpj text primary key, company text not null, city text not null, uf text not null, email text not null default '', phone text not null default '', stage text not null default 'Novo', notes text not null default '', campaign text, remote_id text, updated_at timestamptz not null default now());
alter table pvd_admin.login enable row level security;
alter table pvd_admin.sessions enable row level security;
alter table pvd_admin.attempts enable row level security;
alter table pvd_admin.pipeline enable row level security;
revoke all on all tables in schema pvd_admin from public,anon,authenticated;
create function public.pvd_admin_login(addr text,pass text,activation text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare a pvd_admin.login; token text;counter int;b bigint:=floor(extract(epoch from now())/300);
begin
 if lower(trim(addr))<>'luccas@waaz.com.br' or length(pass)>128 or length(pass)<10 then return jsonb_build_object('error','Credenciais inválidas.');end if;
 select * into a from pvd_admin.login where email=lower(trim(addr)) for update;
 if not found then return jsonb_build_object('error','Acesso ainda não provisionado.');end if;
 if activation is not null then
  if a.password_hash is not null or a.setup_expires<=now() or a.setup_hash is null or a.setup_hash<>encode(sha256(convert_to(activation,'UTF8')),'hex') then return jsonb_build_object('error','Código de primeiro acesso inválido ou expirado.');end if;
  update pvd_admin.login set password_hash=extensions.crypt(pass,extensions.gen_salt('bf',11)),setup_hash=null,setup_expires=null where email=a.email;
 else
  insert into pvd_admin.attempts values(b,1) on conflict(bucket) do update set n=pvd_admin.attempts.n+1 returning n into counter;
  if counter>40 then return jsonb_build_object('error','Aguarde cinco minutos antes de tentar novamente.');end if;
  if a.password_hash is null or a.password_hash<>extensions.crypt(pass,a.password_hash) then return jsonb_build_object('error','E-mail ou senha incorretos.');end if;
 end if;
 delete from pvd_admin.sessions where expires<=now();delete from pvd_admin.attempts where bucket<b-1;
 token=encode(extensions.gen_random_bytes(32),'hex');
 insert into pvd_admin.sessions values(encode(sha256(convert_to(token,'UTF8')),'hex'),a.email,a.epoch,now()+interval '12 hours');
 return jsonb_build_object('session',token);
end $$;
create function public.pvd_admin_op(ticket text,op text,item jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare digest text:=encode(sha256(convert_to(ticket,'UTF8')),'hex'); record_data pvd_admin.pipeline;
begin
 if not exists(select 1 from pvd_admin.sessions s join pvd_admin.login a using(email) where s.hash=digest and s.expires>now() and s.epoch=a.epoch) then raise insufficient_privilege using message='Sessão expirada';end if;
 if op='session' then return '{"ok":true}'; elsif op='logout' then delete from pvd_admin.sessions where hash=digest; return '{}';
 elsif op='list' then return coalesce((select jsonb_agg(to_jsonb(p) order by updated_at desc) from pvd_admin.pipeline p),'[]');
 elsif op='get' then select * into record_data from pvd_admin.pipeline where cnpj=item->>'cnpj';return to_jsonb(record_data);
 elsif op='save' then
 if coalesce(item->>'cnpj','')!~'^[0-9]{14}$' or coalesce(item->>'stage','') not in ('Novo','Em contato','Proposta','Cliente','Descartado') or length(coalesce(item->>'company',''))=0 then raise exception 'Ficha inválida';end if;
 insert into pvd_admin.pipeline(cnpj,company,city,uf,email,phone,stage,notes) values(item->>'cnpj',left(item->>'company',240),left(item->>'city',150),left(item->>'uf',2),left(coalesce(item->>'email',''),254),left(coalesce(item->>'phone',''),50),item->>'stage',left(coalesce(item->>'notes',''),4000))
 on conflict(cnpj) do update set email=excluded.email,phone=excluded.phone,stage=excluded.stage,notes=excluded.notes,updated_at=now();return '{}';
 elsif op='synced' then update pvd_admin.pipeline set campaign=item->>'campaign',remote_id=item->>'remote_id',updated_at=now() where cnpj=item->>'cnpj';return '{}';end if;
 raise exception 'Operação desconhecida';
end $$;
revoke all on function public.pvd_admin_login(text,text,text),public.pvd_admin_op(text,text,jsonb) from public;
grant execute on function public.pvd_admin_login(text,text,text),public.pvd_admin_op(text,text,jsonb) to anon;
