create type public.app_role as enum ('admin','feirante');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;

create table public.feira_config (
 id int primary key default 1 check (id=1),
 proxima_edicao text not null default '',
 horario text not null default '9h às 18h',
 dias_semana text not null default 'Sábados e domingos',
 status text not null default 'aguardando' check (status in ('confirmada','cancelada','aguardando')),
 aviso text not null default '',
 atualizado_por text not null default '',
 endereco text not null default '',
 instagram text not null default '',
 whatsapp_grupo text not null default '',
 updated_at timestamptz not null default now());
create table public.edicoes (id uuid primary key default gen_random_uuid(), data_inicio date not null, data_fim date, titulo text not null, horario text not null default '9h às 18h', status text not null default 'a confirmar', created_at timestamptz default now());
create table public.eventos (id uuid primary key default gen_random_uuid(), data date not null, hora text not null default '', titulo text not null, descricao text not null default '', created_at timestamptz default now());
create table public.feirantes (id uuid primary key default gen_random_uuid(), nome text not null, categoria text not null, barraca text not null default '', descricao text not null default '', instagram text not null default '', whatsapp text not null default '', vem_proxima boolean not null default true, ordem int not null default 0, created_at timestamptz default now());

do $$ declare t text; begin foreach t in array array['feira_config','edicoes','eventos','feirantes'] loop
 execute format('grant select on public.%I to anon, authenticated', t);
 execute format('grant insert, update, delete on public.%I to authenticated', t);
 execute format('grant all on public.%I to service_role', t);
 execute format('alter table public.%I enable row level security', t);
 execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
 execute format('create policy "admin write" on public.%I for all to authenticated using (public.has_role(auth.uid(),''admin'')) with check (public.has_role(auth.uid(),''admin''))', t);
end loop; end $$;

insert into public.feira_config (proxima_edicao, status, aviso, atualizado_por, endereco, instagram) values ('Sábado 5 e domingo 6 de dezembro','confirmada','A feira vai acontecer. Esperamos você!','Feirante responsável da semana','Rod. Admar Gonzaga, 742 · Itacorubi · Florianópolis','feira.jardimbotanico');
insert into public.edicoes (data_inicio,data_fim,titulo,status) values
('2026-12-05','2026-12-06','Edição de Natal: presentes locais','confirmada'),
('2026-12-19','2026-12-20','Edição gastronômica de fim de ano','a confirmar'),
('2027-01-02','2027-01-03','Primeira edição de 2027','a confirmar'),
('2027-01-16','2027-01-17','Edição de verão','a confirmar');
insert into public.eventos (data,hora,titulo,descricao) values
('2026-12-05','10h','Oficina de crochê para crianças','Com o Fio da Ilha, na tenda central.'),
('2026-12-06','15h','Música ao vivo no gramado','Chorinho e MPB acústico.'),
('2026-12-19','11h','Degustação de pães de fermentação natural','Com o Pão da Vó Lurdes.');
insert into public.feirantes (nome,categoria,barraca,descricao,instagram,vem_proxima,ordem) values
('Ateliê Barro Vivo','Artesanato','01','Cerâmica utilitária, vasos e xícaras feitas à mão','atelie.barrovivo',true,1),
('Fio da Ilha','Artesanato','02','Macramê, crochê e peças de decoração em fio natural','fiodailha',true,2),
('Erva Doce Sabonetes','Artesanato','03','Sabonetes artesanais e velas aromáticas','ervadoce.sab',false,3),
('Madeira de Lei','Artesanato','04','Tábuas, colheres e utensílios em madeira de reaproveitamento','madeiradelei.floripa',true,4),
('Pão da Vó Lurdes','Gastronomia seca','05','Pães de fermentação natural, cucas e biscoitos caseiros','paodavolurdes',true,5),
('Geleias do Sítio','Gastronomia seca','06','Geleias, conservas e mel de produtores da região','geleiasdositio',false,6),
('Café Bromélia','Gastronomia de preparo','07','Café coado, chás gelados e bolos do dia','cafebromelia',true,7),
('Pastel da Praça','Gastronomia de preparo','08','Pastéis fritos na hora e caldo de cana','pasteldapraca',true,8),
('Tempero Açoriano','Gastronomia de preparo','09','Sequência de camarão em porção e bolinho de peixe','temperoacoriano',true,9);

create or replace function public.grant_first_admin() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.user_roles(user_id, role) values (new.id,'admin') on conflict do nothing; return new; end $$;
create trigger on_auth_user_admin after insert on auth.users for each row execute function public.grant_first_admin();