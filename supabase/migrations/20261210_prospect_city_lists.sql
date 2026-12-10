create table pvd_admin.city_lists (
 id bigint generated always as identity primary key,
 city text not null, uf text not null,
 unique (uf, city)
);
create unique index city_lists_folded on pvd_admin.city_lists (uf,lower(translate(city,'ÁÀÂÃÉÊÍÓÔÕÚÜÇáàâãéêíóôõúüç','AAAAEEIOOOUUCaaaaeeiooouuc')));
create table pvd_admin.city_members (
 list_id bigint references pvd_admin.city_lists on delete cascade,
 cnpj text references pvd_admin.pipeline on delete cascade,
 primary key(list_id, cnpj)
);
alter table pvd_admin.city_lists enable row level security;
alter table pvd_admin.city_members enable row level security;
revoke all on pvd_admin.city_lists,pvd_admin.city_members from public,anon,authenticated;
insert into pvd_admin.city_lists(city,uf) select distinct city,uf from pvd_admin.pipeline on conflict do nothing;
insert into pvd_admin.city_members select l.id,p.cnpj from pvd_admin.pipeline p join pvd_admin.city_lists l using(city,uf);
create function public.pvd_admin_lists(ticket text, action text, item jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare lid bigint; town text:=trim(item->>'city'); state text:=item->>'uf';
begin
 perform public.pvd_admin_op(ticket,'session','{}');
 if action='lists' then
  return coalesce((select jsonb_agg(to_jsonb(q) order by q.uf,q.city) from
   (select l.*,array(select m.cnpj from pvd_admin.city_members m where m.list_id=l.id) as members from pvd_admin.city_lists l) q),'[]');
 elsif action='remove' then
  delete from pvd_admin.pipeline where cnpj=item->>'cnpj';
 elsif action in ('createList','save') then
  if coalesce(length(town),0) not between 2 and 150 or coalesce(state,'') !~ '^[A-Z]{2}$' then raise exception 'Município inválido'; end if;
  insert into pvd_admin.city_lists(city,uf) values(town,state) on conflict(uf,(lower(translate(city,'ÁÀÂÃÉÊÍÓÔÕÚÜÇáàâãéêíóôõúüç','AAAAEEIOOOUUCaaaaeeiooouuc')))) do update set uf=excluded.uf returning id into lid;
  if action='save' then
   perform public.pvd_admin_op(ticket,'save',item);
   insert into pvd_admin.city_members values(lid,item->>'cnpj') on conflict do nothing;
  end if;
 else raise exception 'Operação inválida';
 end if;
 return jsonb_build_object('listId',lid);
end $$;
revoke all on function public.pvd_admin_lists(text,text,jsonb) from public;
grant execute on function public.pvd_admin_lists(text,text,jsonb) to anon;
