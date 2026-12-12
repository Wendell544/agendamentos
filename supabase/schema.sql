-- =====================================================================
--  SITE-MODELO CATÁLOGO + AGENDAMENTO — BANCO DE DADOS COMPLETO
-- =====================================================================
--  Como usar:
--    Supabase → SQL Editor → New query → cole TUDO este arquivo → Run.
--
--  Pode rodar de novo quantas vezes quiser: o script não apaga nem
--  duplica dados (os dados de exemplo só entram na primeira vez).
--
--  Conteúdo:
--    0. Extensões e esquemas
--    1. Funções auxiliares
--    2. Tabelas
--    3. Gatilhos (triggers)
--    4. Funções de permissão (is_admin / is_owner)
--    5. Agendamento: horários livres, criar, consultar e cancelar
--    6. Funções do painel
--    7. Segurança: RLS e permissões
--    8. Storage (fotos)
--    9. Dados de exemplo
--   10. Como tornar seu usuário DONO (leia no final)
-- =====================================================================


-- =====================================================================
-- 0. EXTENSÕES E ESQUEMAS
-- =====================================================================

-- btree_gist: permite a trava que impede dois agendamentos no mesmo horário
create extension if not exists btree_gist with schema extensions;

-- Esquema "private": funções internas que NÃO ficam expostas na API
create schema if not exists private;
revoke all on schema private from public;


-- =====================================================================
-- 1. FUNÇÕES AUXILIARES
-- =====================================================================

-- Atualiza a coluna updated_at a cada alteração
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Deixa só os números do telefone e coloca o 55 (Brasil) quando faltar
create or replace function private.normalize_phone(p_phone text)
returns text
language sql
immutable
set search_path = ''
as $$
  -- Só os números, sem os zeros do começo (0 da operadora ou 00 internacional;
  -- nenhum DDD começa com 0). DDD + número sem o 55 ganha o 55.
  select case
    when length(d) in (10, 11) then '55' || d
    else d
  end
  from (select ltrim(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), '0') as d) as x;
$$;

-- Código curto e legível do agendamento (ex.: K7QM2X).
-- Sem letras/números que confundem (0/O, 1/I).
create or replace function private.new_appointment_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code text;
  i int;
begin
  loop
    v_bytes := uuid_send(gen_random_uuid());
    v_code := '';
    for i in 0..5 loop
      v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, i) % 32) + 1, 1);
    end loop;
    exit when not exists (
      select 1 from public.appointments a where a.code = v_code
    );
  end loop;
  return v_code;
end;
$$;


-- =====================================================================
-- 2. TABELAS
-- Todas têm id (uuid), created_at e updated_at.
-- =====================================================================

-- Biblioteca de fotos ------------------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,            -- caminho no Storage (bucket "media")
  url text not null,                    -- endereço público da foto
  name text not null default '',        -- nome original do arquivo
  alt text not null default '',         -- texto alternativo (acessibilidade e Google)
  width integer,
  height integer,
  size integer,                         -- tamanho em bytes
  mime_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Configurações da empresa (linha única) -----------------------------
create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton),

  -- Empresa
  business_name text not null default 'Minha Empresa',
  business_type text not null default 'both'
    check (business_type in ('services', 'products', 'both')),
  tagline text not null default '',
  description text not null default '',

  -- Contato
  whatsapp text not null default '',
  phone text not null default '',
  email text not null default '',
  address_line text not null default '',
  city text not null default '',
  state text not null default '',
  postal_code text not null default '',
  map_url text not null default '',
  social jsonb not null default '{}'::jsonb,  -- instagram, facebook, tiktok, youtube, linkedin, x
  whatsapp_message text not null
    default 'Olá! Vim pelo site e gostaria de mais informações.',
  show_whatsapp_button boolean not null default true,

  -- Fuso horário e SEO
  timezone text not null default 'America/Sao_Paulo',
  seo_title text not null default '',
  seo_description text not null default '',
  seo_image_id uuid references public.media (id) on delete set null,

  -- Regras de agendamento
  booking_enabled boolean not null default true,
  use_professionals boolean not null default true,
  booking_auto_confirm boolean not null default false,
  booking_buffer_minutes integer not null default 0
    check (booking_buffer_minutes between 0 and 240),
  booking_min_notice_minutes integer not null default 60
    check (booking_min_notice_minutes between 0 and 43200),
  booking_max_days_ahead integer not null default 30
    check (booking_max_days_ahead between 1 and 365),
  booking_slot_interval integer not null default 30
    check (booking_slot_interval in (10, 15, 20, 30, 45, 60)),
  booking_cancel_notice_minutes integer not null default 120
    check (booking_cancel_notice_minutes between 0 and 10080),

  -- Textos editáveis das páginas e do rodapé
  page_texts jsonb not null default '{}'::jsonb,
  footer jsonb not null default '{}'::jsonb,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tema / aparência (linha única) -------------------------------------
create table if not exists public.theme (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton),
  preset text not null default 'elegante',
  -- cores: primary, secondary, highlight, background, foreground,
  --        header, footer, button (todas em #rrggbb)
  colors jsonb not null default '{}'::jsonb check (jsonb_typeof(colors) = 'object'),
  font_heading text not null default 'playfair-display',
  font_body text not null default 'inter',
  radius text not null default 'none' check (radius in ('none', 'soft', 'round')),
  button_style text not null default 'solid' check (button_style in ('solid', 'outline')),
  mode text not null default 'light' check (mode in ('light', 'dark')),
  logo_light_id uuid references public.media (id) on delete set null,  -- logo para fundo claro
  logo_dark_id uuid references public.media (id) on delete set null,   -- logo para fundo escuro
  favicon_id uuid references public.media (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Temas prontos (1 clique) -------------------------------------------
create table if not exists public.theme_presets (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  description text not null default '',
  colors jsonb not null check (jsonb_typeof(colors) = 'object'),
  font_heading text not null,
  font_body text not null,
  radius text not null check (radius in ('none', 'soft', 'round')),
  button_style text not null check (button_style in ('solid', 'outline')),
  mode text not null check (mode in ('light', 'dark')),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Cópias anteriores do tema (para "Desfazer") ------------------------
create table if not exists public.theme_history (
  id uuid primary key default gen_random_uuid(),
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists theme_history_created_at_idx
  on public.theme_history (created_at desc);

-- Seções das páginas -------------------------------------------------
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  page text not null default 'home',
  type text not null,
  position integer not null default 0,
  is_active boolean not null default true,
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  style jsonb not null default '{}'::jsonb check (jsonb_typeof(style) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sections_page_position_idx
  on public.sections (page, position);

-- Menu do cabeçalho e links do rodapé --------------------------------
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  href text not null,
  location text not null default 'header' check (location in ('header', 'footer')),
  position integer not null default 0,
  is_active boolean not null default true,
  open_in_new_tab boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists menu_items_location_position_idx
  on public.menu_items (location, position);

-- Categorias do catálogo ---------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  image_id uuid references public.media (id) on delete set null,
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Itens do catálogo (serviços e produtos) ----------------------------
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'service' check (type in ('service', 'product')),
  category_id uuid references public.categories (id) on delete set null,
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  price numeric(10, 2) check (price >= 0),
  promo_price numeric(10, 2) check (promo_price >= 0),
  price_on_request boolean not null default false,  -- "preço sob consulta"
  price_from boolean not null default false,        -- "a partir de"
  duration_minutes integer check (duration_minutes between 5 and 1440),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint items_service_has_duration
    check (type <> 'service' or duration_minutes is not null),
  constraint items_promo_lower_than_price
    check (promo_price is null or price is null or promo_price < price)
);
create index if not exists items_category_idx on public.items (category_id);
create index if not exists items_position_idx on public.items (position);

-- Fotos de cada item (em ordem) --------------------------------------
create table if not exists public.item_images (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items (id) on delete cascade,
  media_id uuid not null references public.media (id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (item_id, media_id)
);

-- Equipe / profissionais ---------------------------------------------
create table if not exists public.professionals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  bio text not null default '',
  photo_id uuid references public.media (id) on delete set null,
  is_active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Quais serviços cada profissional faz.
-- Profissional SEM nenhum serviço marcado = faz todos os serviços.
create table if not exists public.professional_items (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professionals (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (professional_id, item_id)
);

-- Horário de funcionamento --------------------------------------------
-- weekday: 0 = domingo ... 6 = sábado
-- professional_id nulo = horário geral da empresa.
-- Se o profissional tiver linha própria para o dia, ela vale no lugar da geral.
create table if not exists public.business_hours (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  open_time time,
  close_time time,
  break_start time,
  break_end time,
  is_closed boolean not null default false,
  professional_id uuid references public.professionals (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_hours_one_per_day unique nulls not distinct (weekday, professional_id),
  constraint business_hours_open_before_close check (
    is_closed or (open_time is not null and close_time is not null and open_time < close_time)
  ),
  constraint business_hours_valid_break check (
    (break_start is null and break_end is null)
    or (break_start is not null and break_end is not null and break_start < break_end)
  )
);

-- Folgas, feriados e bloqueios ----------------------------------------
-- professional_id nulo = vale para a empresa toda.
create table if not exists public.blocked_periods (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  all_day boolean not null default false,
  reason text not null default '',
  professional_id uuid references public.professionals (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blocked_periods_valid_range check (ends_at > starts_at)
);
create index if not exists blocked_periods_range_idx
  on public.blocked_periods using gist (tstzrange(starts_at, ends_at, '[)'));

-- Agendamentos ---------------------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,                          -- gerado automaticamente
  item_id uuid references public.items (id) on delete set null,
  professional_id uuid references public.professionals (id) on delete set null,
  item_name text not null default '',                 -- cópia do nome do serviço
  price numeric(10, 2),                               -- cópia do preço na hora
  customer_name text not null,
  customer_phone text not null,                       -- só números, com 55
  customer_email text,
  notes text not null default '',                     -- observação do cliente
  admin_notes text not null default '',               -- anotação interna
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  -- fim + intervalo entre atendimentos (preenchido automaticamente)
  blocked_until timestamptz not null,
  -- "agenda" ocupada: o profissional (ou a empresa, sem profissionais)
  schedule_key uuid not null,
  status text not null default 'pendente'
    check (status in ('pendente', 'confirmado', 'concluido', 'cancelado', 'nao_compareceu')),
  created_by text not null default 'site' check (created_by in ('site', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_valid_range check (ends_at > starts_at),
  constraint appointments_valid_block check (blocked_until >= ends_at),
  -- TRAVA: impede dois agendamentos sobrepostos na mesma agenda,
  -- mesmo que duas pessoas cliquem ao mesmo tempo.
  constraint appointments_no_overlap exclude using gist (
    schedule_key with =,
    tstzrange(starts_at, blocked_until, '[)') with &&
  ) where (status <> 'cancelado')
);
create index if not exists appointments_starts_at_idx on public.appointments (starts_at);
create index if not exists appointments_phone_idx on public.appointments (customer_phone);
create index if not exists appointments_professional_idx on public.appointments (professional_id);

-- Depoimentos ----------------------------------------------------------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subtitle text not null default '',
  text text not null,
  rating smallint not null default 5 check (rating between 1 and 5),
  photo_id uuid references public.media (id) on delete set null,
  is_active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Perguntas frequentes ------------------------------------------------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  is_active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Quem pode entrar no painel ------------------------------------------
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  email text not null default '',   -- preenchido automaticamente
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Clientes (gerado a partir dos agendamentos) ------------------------
-- security_invoker: só quem pode ver os agendamentos (admins) vê os clientes.
create or replace view public.customers
with (security_invoker = true)
as
select
  a.customer_phone as phone,
  (array_agg(a.customer_name order by a.created_at desc))[1] as name,
  (array_agg(a.customer_email order by a.created_at desc)
     filter (where a.customer_email is not null and a.customer_email <> ''))[1] as email,
  count(*) filter (
    where a.status = 'concluido' or (a.status = 'confirmado' and a.starts_at < now())
  )::int as visits,
  count(*)::int as total_appointments,
  max(a.starts_at) filter (
    where a.status = 'concluido' or (a.status = 'confirmado' and a.starts_at < now())
  ) as last_visit,
  min(a.starts_at) filter (
    where a.status in ('pendente', 'confirmado') and a.starts_at >= now()
  ) as next_appointment
from public.appointments a
group by a.customer_phone;


-- =====================================================================
-- 3. GATILHOS (TRIGGERS)
-- =====================================================================

-- updated_at em todas as tabelas
do $$
declare
  t text;
begin
  foreach t in array array[
    'media', 'settings', 'theme', 'theme_presets', 'theme_history', 'sections',
    'menu_items', 'categories', 'items', 'item_images', 'professionals',
    'professional_items', 'business_hours', 'blocked_periods', 'appointments',
    'testimonials', 'faqs', 'admins'
  ]
  loop
    execute format(
      'create or replace trigger set_updated_at before update on public.%I
         for each row execute function private.set_updated_at()', t
    );
  end loop;
end;
$$;

-- Agendamentos: código, agenda ocupada, intervalo e cópia do serviço
create or replace function private.appointments_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_buffer integer;
begin
  if new.code is null or new.code = '' then
    new.code := private.new_appointment_code();
  end if;
  new.code := upper(new.code);
  new.customer_phone := private.normalize_phone(new.customer_phone);

  -- Agenda ocupada: o profissional; sem profissional, a agenda única da empresa.
  -- Se o profissional for excluído, o agendamento continua na agenda antiga.
  if new.professional_id is not null then
    new.schedule_key := new.professional_id;
  elsif tg_op = 'INSERT' or old.professional_id is null or new.schedule_key is null then
    new.schedule_key := '00000000-0000-0000-0000-000000000000'::uuid;
  end if;

  -- Fim + intervalo entre atendimentos
  if tg_op = 'INSERT'
     or new.starts_at is distinct from old.starts_at
     or new.ends_at is distinct from old.ends_at
     or new.blocked_until is null then
    select s.booking_buffer_minutes into v_buffer from public.settings s limit 1;
    new.blocked_until := new.ends_at + make_interval(mins => coalesce(v_buffer, 0));
  end if;

  -- Cópia do nome e do preço do serviço (o histórico não muda se o item mudar)
  if new.item_id is not null and (new.item_name is null or new.item_name = '') then
    select i.name, coalesce(i.promo_price, i.price)
      into new.item_name, new.price
    from public.items i
    where i.id = new.item_id;
  end if;
  new.item_name := coalesce(new.item_name, '');

  return new;
end;
$$;

create or replace trigger appointments_before_write
before insert or update on public.appointments
for each row execute function private.appointments_before_write();

-- Configurações: só o DONO muda tipo de negócio, fuso e regras estruturais
create or replace function private.settings_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' and not public.is_owner() then
    if new.business_type is distinct from old.business_type
       or new.timezone is distinct from old.timezone
       or new.booking_enabled is distinct from old.booking_enabled
       or new.use_professionals is distinct from old.use_professionals then
      raise exception 'Somente o dono pode alterar o tipo de negócio, o fuso horário e as opções de agendamento online.'
        using errcode = '42501';
    end if;
  end if;

  if new.timezone is distinct from old.timezone
     and not exists (select 1 from pg_catalog.pg_timezone_names z where z.name = new.timezone) then
    raise exception 'Fuso horário inválido: %', new.timezone;
  end if;

  return new;
end;
$$;

create or replace trigger settings_guard
before update on public.settings
for each row execute function private.settings_guard();

-- Tema: guarda a versão anterior a cada alteração (para "Desfazer")
create or replace function private.theme_keep_history()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(current_setting('app.skip_theme_history', true), '') = 'on' then
    return new;
  end if;

  if (to_jsonb(old) - 'updated_at' - 'created_at')
     is distinct from (to_jsonb(new) - 'updated_at' - 'created_at') then
    insert into public.theme_history (snapshot, created_at)
    values (to_jsonb(old) - 'id' - 'singleton' - 'created_at' - 'updated_at', clock_timestamp());

    -- guarda só as 30 últimas versões
    delete from public.theme_history
    where id in (
      select h.id from public.theme_history h
      order by h.created_at desc
      offset 30
    );
  end if;

  return new;
end;
$$;

create or replace trigger theme_keep_history
before update on public.theme
for each row execute function private.theme_keep_history();

-- Admins: preenche o e-mail e impede ficar sem nenhum dono
create or replace function private.admins_fill_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or new.email = '' or tg_op = 'INSERT' then
    select coalesce(u.email, '') into new.email from auth.users u where u.id = new.user_id;
    new.email := coalesce(new.email, '');
  end if;
  return new;
end;
$$;

create or replace trigger admins_fill_email
before insert or update on public.admins
for each row execute function private.admins_fill_email();

create or replace function private.admins_keep_one_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'owner'
     and (tg_op = 'DELETE' or new.role <> 'owner')
     and not exists (
       select 1 from public.admins a where a.role = 'owner' and a.id <> old.id
     )
     -- se o usuário foi apagado do Supabase, deixa remover
     and exists (select 1 from auth.users u where u.id = old.user_id) then
    raise exception 'O site precisa ter pelo menos um dono. Promova outra pessoa a dono antes.';
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create or replace trigger admins_keep_one_owner
before update or delete on public.admins
for each row execute function private.admins_keep_one_owner();

-- Profissionais: não exclui quem tem agendamentos futuros
create or replace function private.professionals_before_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.appointments a
    where a.professional_id = old.id
      and a.status in ('pendente', 'confirmado')
      and a.starts_at > now()
  ) then
    raise exception 'Este profissional tem agendamentos futuros. Cancele ou transfira esses agendamentos antes, ou apenas desative o profissional.';
  end if;
  return old;
end;
$$;

create or replace trigger professionals_before_delete
before delete on public.professionals
for each row execute function private.professionals_before_delete();


-- =====================================================================
-- 4. FUNÇÕES DE PERMISSÃO
-- =====================================================================

-- A pessoa logada está na tabela admins? (dono ou editor)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  );
$$;

-- A pessoa logada é DONO?
create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = auth.uid() and a.role = 'owner'
  );
$$;


-- =====================================================================
-- 5. AGENDAMENTO
-- =====================================================================

-- Núcleo do cálculo: todos os pares (horário livre, profissional).
-- Considera: duração do serviço, intervalo entre atendimentos, horário de
-- funcionamento, pausas, folgas/bloqueios, agendamentos existentes,
-- antecedência mínima e "até X dias à frente".
-- p_admin = true ignora antecedência e limite de dias (uso no painel).
create or replace function private.available_slots(
  p_item_id uuid,
  p_professional_id uuid,
  p_date date,
  p_admin boolean default false,
  p_ignore_appointment_id uuid default null
)
returns table (slot_start timestamptz, slot_end timestamptz, professional_id uuid)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.settings%rowtype;
  v_item public.items%rowtype;
  v_today date;
  v_duration integer;
  v_min_start timestamptz;
begin
  select * into s from public.settings limit 1;
  if not found or p_date is null then
    return;
  end if;

  if not p_admin and (not s.booking_enabled or s.business_type = 'products') then
    return;
  end if;

  select * into v_item from public.items i
  where i.id = p_item_id and i.type = 'service' and (i.is_active or p_admin);
  if not found then
    return;
  end if;

  v_today := (now() at time zone s.timezone)::date;
  v_duration := coalesce(v_item.duration_minutes, 30);

  if p_admin then
    v_min_start := '-infinity'::timestamptz;
  else
    if p_date < v_today or p_date > v_today + s.booking_max_days_ahead then
      return;
    end if;
    v_min_start := now() + make_interval(mins => s.booking_min_notice_minutes);
  end if;

  return query
  with pros as (
    -- Profissionais que fazem o serviço (ou "a empresa", sem profissionais)
    select p.id as pro_id
    from public.professionals p
    where s.use_professionals
      and p.is_active
      and (p_professional_id is null or p.id = p_professional_id)
      and (
        exists (
          select 1 from public.professional_items pi
          where pi.professional_id = p.id and pi.item_id = p_item_id
        )
        or not exists (
          select 1 from public.professional_items pi
          where pi.professional_id = p.id
        )
      )
    union all
    select null::uuid where not s.use_professionals
  ),
  hours as (
    -- Horário do dia: o do profissional, se existir; senão o geral
    select pr.pro_id, h.open_time, h.close_time, h.break_start, h.break_end
    from pros pr
    cross join lateral (
      select bh.open_time, bh.close_time, bh.break_start, bh.break_end, bh.is_closed
      from public.business_hours bh
      where bh.weekday = extract(dow from p_date)::int
        and (bh.professional_id is null or bh.professional_id = pr.pro_id)
      order by (bh.professional_id is null)
      limit 1
    ) h
    where not h.is_closed
  ),
  windows as (
    -- Períodos de trabalho (separados pela pausa, se houver)
    select hr.pro_id,
           hr.open_time as w_start,
           case when hr.break_start is not null and hr.break_start > hr.open_time
                then least(hr.break_start, hr.close_time)
                else hr.close_time end as w_end
    from hours hr
    where hr.break_start is null or hr.break_start > hr.open_time
    union all
    select hr.pro_id,
           greatest(hr.break_end, hr.open_time),
           hr.close_time
    from hours hr
    where hr.break_start is not null and hr.break_end < hr.close_time
  ),
  candidates as (
    select w.pro_id,
           (gs at time zone s.timezone) as c_start
    from windows w
    cross join lateral generate_series(
      p_date + w.w_start,
      p_date + w.w_end - make_interval(mins => v_duration),
      make_interval(mins => s.booking_slot_interval)
    ) as gs
    where w.w_end > w.w_start
  )
  select c.c_start,
         c.c_start + make_interval(mins => v_duration),
         c.pro_id
  from candidates c
  where c.c_start >= v_min_start
    -- não bate com outro agendamento (+ intervalo entre atendimentos;
    -- o intervalo atual também vale para agendamentos já existentes)
    and not exists (
      select 1 from public.appointments a
      where a.status <> 'cancelado'
        and (p_ignore_appointment_id is null or a.id <> p_ignore_appointment_id)
        and (not s.use_professionals or a.schedule_key = c.pro_id)
        and tstzrange(a.starts_at,
                      greatest(a.blocked_until,
                               a.ends_at + make_interval(mins => s.booking_buffer_minutes)),
                      '[)')
            && tstzrange(c.c_start,
                         c.c_start + make_interval(mins => v_duration + s.booking_buffer_minutes),
                         '[)')
    )
    -- não cai em folga, feriado ou bloqueio
    and not exists (
      select 1 from public.blocked_periods b
      where (b.professional_id is null or b.professional_id = c.pro_id)
        and tstzrange(b.starts_at, b.ends_at, '[)')
            && tstzrange(c.c_start, c.c_start + make_interval(mins => v_duration), '[)')
    )
  order by 1, 3;
end;
$$;

revoke all on function private.available_slots(uuid, uuid, date, boolean, uuid) from public;

-- Horários livres de um dia (usado pelo site)
-- p_professional_id nulo = "qualquer profissional disponível"
create or replace function public.get_available_slots(
  p_item_id uuid,
  p_professional_id uuid default null,
  p_date date default null
)
returns table (slot_start timestamptz, slot_end timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct a.slot_start, a.slot_end
  from private.available_slots(
    p_item_id,
    p_professional_id,
    coalesce(
      p_date,
      (now() at time zone coalesce((select s.timezone from public.settings s limit 1), 'America/Sao_Paulo'))::date
    )
  ) as a
  order by 1;
$$;

-- Dias que têm pelo menos um horário livre (para o calendário)
create or replace function public.get_available_dates(
  p_item_id uuid,
  p_professional_id uuid default null,
  p_from date default null,
  p_to date default null
)
returns table (day date)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tz text;
  v_max integer;
  v_today date;
  v_from date;
  v_to date;
  d date;
begin
  select s.timezone, s.booking_max_days_ahead into v_tz, v_max
  from public.settings s limit 1;
  if not found then
    return;
  end if;

  v_today := (now() at time zone v_tz)::date;
  v_from := greatest(coalesce(p_from, v_today), v_today);
  v_to := least(coalesce(p_to, v_today + v_max), v_today + v_max, v_from + 62);

  d := v_from;
  while d <= v_to loop
    if exists (select 1 from private.available_slots(p_item_id, p_professional_id, d)) then
      day := d;
      return next;
    end if;
    d := d + 1;
  end loop;
end;
$$;

-- Cria o agendamento: valida TUDO de novo e devolve o código
create or replace function public.create_appointment(
  p_item_id uuid,
  p_professional_id uuid,
  p_starts_at timestamptz,
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text default null,
  p_notes text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  s public.settings%rowtype;
  v_item public.items%rowtype;
  v_name text := btrim(coalesce(p_customer_name, ''));
  v_phone text := private.normalize_phone(p_customer_phone);
  v_email text := nullif(lower(btrim(coalesce(p_customer_email, ''))), '');
  v_notes text := btrim(coalesce(p_notes, ''));
  v_date date;
  v_pro record;
  v_tried boolean := false;
  v_appt public.appointments%rowtype;
begin
  select * into s from public.settings limit 1;
  if not found or not s.booking_enabled or s.business_type = 'products' then
    raise exception 'O agendamento online está desativado no momento.';
  end if;

  select * into v_item from public.items i
  where i.id = p_item_id and i.is_active and i.type = 'service';
  if not found then
    raise exception 'Serviço não encontrado. Atualize a página e tente de novo.';
  end if;

  if length(v_name) < 2 or length(v_name) > 100 then
    raise exception 'Informe seu nome (de 2 a 100 letras).';
  end if;
  if length(v_phone) < 10 or length(v_phone) > 15 then
    raise exception 'Informe um WhatsApp válido, com DDD.';
  end if;
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'E-mail inválido.';
  end if;
  if length(v_notes) > 500 then
    raise exception 'A observação pode ter no máximo 500 caracteres.';
  end if;

  -- Um pedido por vez para o mesmo telefone: sem isso, vários cliques ao mesmo
  -- tempo passariam juntos pela conferência abaixo e furariam o limite.
  perform pg_advisory_xact_lock(hashtext('agendamentos.telefone'), hashtext(v_phone));

  -- Proteção contra abuso: no máximo 3 agendamentos futuros em aberto por telefone
  if (
    select count(*) from public.appointments a
    where a.customer_phone = v_phone
      and a.status in ('pendente', 'confirmado')
      and a.starts_at > now()
  ) >= 3 then
    raise exception 'Você já tem agendamentos em aberto. Para marcar outro, fale com a gente pelo WhatsApp.';
  end if;

  v_date := (p_starts_at at time zone s.timezone)::date;

  -- Tenta cada profissional livre nesse horário (o menos ocupado primeiro).
  -- Se outra pessoa reservar no mesmo instante, a trava do banco recusa e
  -- tentamos o próximo.
  for v_pro in
    select sl.professional_id as pro_id
    from private.available_slots(p_item_id, p_professional_id, v_date) as sl
    where sl.slot_start = p_starts_at
    order by (
      select count(*) from public.appointments a2
      where a2.professional_id = sl.professional_id
        and a2.status in ('pendente', 'confirmado')
        and (a2.starts_at at time zone s.timezone)::date = v_date
    ), random()
  loop
    v_tried := true;
    begin
      -- Um pedido por vez em cada agenda: pedidos simultâneos esperam a vez em
      -- vez de travarem um ao outro (deadlock). Se este falhar, a trava é
      -- liberada e tentamos o próximo profissional.
      perform pg_advisory_xact_lock(
        hashtext('agendamentos.agenda'),
        hashtext(coalesce(v_pro.pro_id::text, 'empresa'))
      );
      insert into public.appointments (
        item_id, professional_id, item_name, price,
        customer_name, customer_phone, customer_email, notes,
        starts_at, ends_at, status, created_by
      ) values (
        v_item.id, v_pro.pro_id, v_item.name, coalesce(v_item.promo_price, v_item.price),
        v_name, v_phone, v_email, v_notes,
        p_starts_at, p_starts_at + make_interval(mins => v_item.duration_minutes),
        case when s.booking_auto_confirm then 'confirmado' else 'pendente' end,
        'site'
      )
      returning * into v_appt;
      exit;
    exception
      when exclusion_violation or deadlock_detected then
        v_appt := null;
    end;
  end loop;

  -- O site reconhece estas duas frases (lib/booking/errors.ts) e leva o
  -- cliente de volta à lista de horários: ao mudar o texto, mude lá também.
  if v_appt.id is null then
    if v_tried then
      raise exception 'Esse horário acabou de ser reservado por outra pessoa. Por favor, escolha outro.';
    end if;
    raise exception 'Esse horário não está mais disponível. Por favor, escolha outro.';
  end if;

  return jsonb_build_object(
    'code', v_appt.code,
    'status', v_appt.status,
    'starts_at', v_appt.starts_at,
    'ends_at', v_appt.ends_at,
    'item_name', v_appt.item_name,
    'price', v_appt.price,
    'professional_name', (select p.name from public.professionals p where p.id = v_appt.professional_id),
    'customer_name', v_appt.customer_name
  );
end;
$$;

-- Consulta um agendamento pelo código + telefone (só aquele agendamento)
create or replace function public.get_appointment_by_code(p_code text, p_phone text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_notice integer;
  r record;
begin
  select s.booking_cancel_notice_minutes into v_notice from public.settings s limit 1;

  select a.*, p.name as professional_name
    into r
  from public.appointments a
  left join public.professionals p on p.id = a.professional_id
  where a.code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
    and a.customer_phone = private.normalize_phone(p_phone);

  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'code', r.code,
    'status', r.status,
    'starts_at', r.starts_at,
    'ends_at', r.ends_at,
    'item_name', r.item_name,
    'price', r.price,
    'professional_name', r.professional_name,
    'customer_name', r.customer_name,
    'notes', r.notes,
    'can_cancel', r.status in ('pendente', 'confirmado')
                  and r.starts_at > now() + make_interval(mins => coalesce(v_notice, 0))
  );
end;
$$;

-- Cancela pelo código + telefone
create or replace function public.cancel_appointment_by_code(p_code text, p_phone text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_info jsonb;
begin
  v_info := public.get_appointment_by_code(p_code, p_phone);

  if v_info is null then
    raise exception 'Agendamento não encontrado. Confira o código e o telefone.';
  end if;
  if not coalesce((v_info ->> 'can_cancel')::boolean, false) then
    raise exception 'Este agendamento não pode mais ser cancelado pelo site. Fale com a gente pelo WhatsApp.';
  end if;

  update public.appointments a
     set status = 'cancelado',
         admin_notes = btrim(a.admin_notes || E'\nCancelado pelo cliente pelo site.')
   where a.code = v_info ->> 'code';

  return v_info || jsonb_build_object('status', 'cancelado', 'can_cancel', false);
end;
$$;


-- =====================================================================
-- 6. FUNÇÕES DO PAINEL
-- =====================================================================

-- Horários livres para o painel (remarcar / agendamento manual).
-- Ignora antecedência mínima e o limite de dias.
create or replace function public.admin_get_available_slots(
  p_item_id uuid,
  p_professional_id uuid default null,
  p_date date default null,
  p_ignore_appointment_id uuid default null
)
returns table (slot_start timestamptz, slot_end timestamptz, professional_id uuid)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;

  return query
  select a.slot_start, a.slot_end, a.professional_id
  from private.available_slots(p_item_id, p_professional_id, p_date, true, p_ignore_appointment_id) as a;
end;
$$;

-- Desfaz a última alteração da aparência
create or replace function public.undo_theme_change()
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  h public.theme_history%rowtype;
begin
  if not public.is_owner() then
    raise exception 'Somente o dono pode alterar a aparência.' using errcode = '42501';
  end if;

  select * into h from public.theme_history order by created_at desc limit 1;
  if not found then
    return false;
  end if;

  perform set_config('app.skip_theme_history', 'on', true);

  update public.theme t set
    preset       = coalesce(h.snapshot ->> 'preset', t.preset),
    colors       = coalesce(h.snapshot -> 'colors', t.colors),
    font_heading = coalesce(h.snapshot ->> 'font_heading', t.font_heading),
    font_body    = coalesce(h.snapshot ->> 'font_body', t.font_body),
    radius       = coalesce(h.snapshot ->> 'radius', t.radius),
    button_style = coalesce(h.snapshot ->> 'button_style', t.button_style),
    mode         = coalesce(h.snapshot ->> 'mode', t.mode),
    logo_light_id = (select m.id from public.media m where m.id = (h.snapshot ->> 'logo_light_id')::uuid),
    logo_dark_id  = (select m.id from public.media m where m.id = (h.snapshot ->> 'logo_dark_id')::uuid),
    favicon_id    = (select m.id from public.media m where m.id = (h.snapshot ->> 'favicon_id')::uuid)
  where t.singleton;

  perform set_config('app.skip_theme_history', 'off', true);

  delete from public.theme_history where id = h.id;
  return true;
end;
$$;

-- Salva a nova ordem de uma lista (arrastar e soltar)
create or replace function public.reorder_rows(p_table text, p_ids uuid[])
returns void
language plpgsql
volatile
security invoker
set search_path = ''
as $$
begin
  if p_table not in (
    'sections', 'menu_items', 'categories', 'items', 'item_images',
    'professionals', 'testimonials', 'faqs', 'theme_presets'
  ) then
    raise exception 'Lista inválida: %', p_table;
  end if;

  execute format(
    'update public.%I as t set position = o.ord - 1
       from unnest($1) with ordinality as o(id, ord)
      where t.id = o.id and t.position is distinct from o.ord - 1',
    p_table
  ) using p_ids;
end;
$$;

-- Onde cada foto está sendo usada (para "Excluir fotos sem uso")
create or replace function public.get_media_usage()
returns table (media_id uuid, places text[])
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;

  return query
  select m.id,
         array_remove(array[
           case when exists (select 1 from public.settings s where s.seo_image_id = m.id)
                then 'Configurações (SEO)' end,
           case when exists (select 1 from public.theme t
                             where m.id in (t.logo_light_id, t.logo_dark_id, t.favicon_id))
                then 'Aparência' end,
           case when exists (select 1 from public.categories c where c.image_id = m.id)
                then 'Categorias' end,
           case when exists (select 1 from public.item_images ii where ii.media_id = m.id)
                then 'Catálogo' end,
           case when exists (select 1 from public.professionals p where p.photo_id = m.id)
                then 'Equipe' end,
           case when exists (select 1 from public.testimonials t where t.photo_id = m.id)
                then 'Depoimentos' end,
           case when exists (select 1 from public.sections se
                             where se.content::text like '%' || m.id::text || '%'
                                or se.style::text like '%' || m.id::text || '%')
                then 'Páginas e seções' end
         ], null)
  from public.media m;
end;
$$;


-- =====================================================================
-- 7. SEGURANÇA: RLS E PERMISSÕES
-- =====================================================================

-- Liga o RLS em TODAS as tabelas
alter table public.media              enable row level security;
alter table public.settings           enable row level security;
alter table public.theme              enable row level security;
alter table public.theme_presets      enable row level security;
alter table public.theme_history      enable row level security;
alter table public.sections           enable row level security;
alter table public.menu_items         enable row level security;
alter table public.categories         enable row level security;
alter table public.items              enable row level security;
alter table public.item_images        enable row level security;
alter table public.professionals      enable row level security;
alter table public.professional_items enable row level security;
alter table public.business_hours     enable row level security;
alter table public.blocked_periods    enable row level security;
alter table public.appointments       enable row level security;
alter table public.testimonials       enable row level security;
alter table public.faqs               enable row level security;
alter table public.admins             enable row level security;

-- Visitantes: só leitura do conteúdo ativo -----------------------------
do $$
declare
  t text;
begin
  -- tabelas com "is_active": público vê só o que está ativo
  foreach t in array array[
    'sections', 'menu_items', 'categories', 'items', 'professionals', 'testimonials', 'faqs'
  ]
  loop
    execute format('drop policy if exists "publico_le_ativos" on public.%I', t);
    execute format(
      'create policy "publico_le_ativos" on public.%I for select to anon, authenticated
         using (is_active or (select public.is_admin()))', t
    );
  end loop;

  -- tabelas de leitura livre
  foreach t in array array[
    'settings', 'theme', 'theme_presets', 'media', 'item_images',
    'professional_items', 'business_hours'
  ]
  loop
    execute format('drop policy if exists "publico_le" on public.%I', t);
    execute format(
      'create policy "publico_le" on public.%I for select to anon, authenticated using (true)', t
    );
  end loop;

  -- Admins (dono e editor) gerenciam conteúdo e agenda
  foreach t in array array[
    'sections', 'menu_items', 'categories', 'items', 'professionals', 'testimonials',
    'faqs', 'media', 'item_images', 'professional_items', 'business_hours',
    'blocked_periods', 'appointments'
  ]
  loop
    execute format('drop policy if exists "admins_gerenciam" on public.%I', t);
    execute format(
      'create policy "admins_gerenciam" on public.%I for all to authenticated
         using ((select public.is_admin())) with check ((select public.is_admin()))', t
    );
  end loop;

  -- Só o DONO: aparência, temas prontos e histórico
  foreach t in array array['theme_presets', 'theme_history']
  loop
    execute format('drop policy if exists "dono_gerencia" on public.%I', t);
    execute format(
      'create policy "dono_gerencia" on public.%I for all to authenticated
         using ((select public.is_owner())) with check ((select public.is_owner()))', t
    );
  end loop;
end;
$$;

-- Configurações: admins alteram (o gatilho protege os campos do dono)
drop policy if exists "admins_alteram_configuracoes" on public.settings;
create policy "admins_alteram_configuracoes" on public.settings
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Tema: só o dono altera
drop policy if exists "dono_altera_tema" on public.theme;
create policy "dono_altera_tema" on public.theme
  for update to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

-- Admins: cada um vê o próprio registro; o dono vê e gerencia todos
drop policy if exists "admin_ve_proprio_registro" on public.admins;
create policy "admin_ve_proprio_registro" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_owner()));

drop policy if exists "dono_gerencia_admins" on public.admins;
create policy "dono_gerencia_admins" on public.admins
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

-- Permissões das tabelas (o RLS acima decide QUAIS linhas) --------------
grant usage on schema public to anon, authenticated, service_role;

revoke all on all tables in schema public from anon;
grant select on
  public.settings, public.theme, public.theme_presets, public.sections,
  public.menu_items, public.media, public.categories, public.items,
  public.item_images, public.professionals, public.professional_items,
  public.business_hours, public.testimonials, public.faqs
to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;

-- Permissões das funções -------------------------------------------------
revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function
  public.is_admin(),
  public.is_owner(),
  public.get_available_slots(uuid, uuid, date),
  public.get_available_dates(uuid, uuid, date, date),
  public.create_appointment(uuid, uuid, timestamptz, text, text, text, text),
  public.get_appointment_by_code(text, text),
  public.cancel_appointment_by_code(text, text)
to anon, authenticated;

grant execute on function
  public.admin_get_available_slots(uuid, uuid, date, uuid),
  public.undo_theme_change(),
  public.reorder_rows(text, uuid[]),
  public.get_media_usage()
to authenticated;

grant execute on all functions in schema public to service_role;


-- =====================================================================
-- 8. STORAGE (FOTOS)
-- Bucket "media": público para leitura; enviar/alterar/excluir só admin;
-- só imagens (jpg, png, webp, svg, gif) de até 5 MB.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media_admin_le" on storage.objects;
create policy "media_admin_le" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media_admin_envia" on storage.objects;
create policy "media_admin_envia" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media_admin_altera" on storage.objects;
create policy "media_admin_altera" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media_admin_exclui" on storage.objects;
create policy "media_admin_exclui" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));


-- =====================================================================
-- 9. DADOS DE EXEMPLO (entram só na primeira vez)
-- =====================================================================

-- Temas prontos ----------------------------------------------------------
insert into public.theme_presets
  (key, name, description, colors, font_heading, font_body, radius, button_style, mode, position)
values
  ('elegante', 'Elegante', 'Tons neutros, títulos com serifa e acabamento sofisticado.',
   '{"primary":"#1f1a14","secondary":"#efe7da","highlight":"#a8834a","background":"#fbf8f3","foreground":"#1f1a14","header":"#fbf8f3","footer":"#1f1a14","button":"#1f1a14"}',
   'playfair-display', 'inter', 'none', 'outline', 'light', 0),
  ('moderno', 'Moderno', 'Visual limpo, azul confiável e fontes geométricas.',
   '{"primary":"#2563eb","secondary":"#e8eefc","highlight":"#f59e0b","background":"#ffffff","foreground":"#0f172a","header":"#ffffff","footer":"#0f172a","button":"#2563eb"}',
   'montserrat', 'inter', 'soft', 'solid', 'light', 1),
  ('vibrante', 'Vibrante', 'Fundo escuro com roxo e rosa: chama atenção.',
   '{"primary":"#a855f7","secondary":"#2a1a4a","highlight":"#f472b6","background":"#120b24","foreground":"#f6f2ff","header":"#120b24","footer":"#0b0617","button":"#ec4899"}',
   'poppins', 'poppins', 'round', 'solid', 'dark', 2),
  ('natural', 'Natural', 'Verdes e terrosos, cantos arredondados e clima acolhedor.',
   '{"primary":"#3d6b4f","secondary":"#e3e9d9","highlight":"#c2763a","background":"#f6f4ec","foreground":"#26302a","header":"#f6f4ec","footer":"#26302a","button":"#3d6b4f"}',
   'lora', 'nunito', 'round', 'solid', 'light', 3)
on conflict (key) do nothing;

-- Tema atual (começa com o "Elegante") ----------------------------------
insert into public.theme
  (singleton, preset, colors, font_heading, font_body, radius, button_style, mode)
select true, p.key, p.colors, p.font_heading, p.font_body, p.radius, p.button_style, p.mode
from public.theme_presets p
where p.key = 'elegante'
on conflict (singleton) do nothing;

-- Empresa genérica ------------------------------------------------------
insert into public.settings (
  singleton, business_name, business_type, tagline, description,
  whatsapp, phone, email, address_line, city, state, postal_code, map_url, social,
  whatsapp_message, seo_title, seo_description, page_texts, footer
) values (
  true,
  'Studio Exemplo',
  'both',
  'Cuidado, qualidade e atenção em cada detalhe',
  'Somos um espaço dedicado a oferecer o melhor atendimento, com profissionais experientes e um ambiente acolhedor.',
  '5511999999999',
  '(11) 3333-4444',
  'contato@exemplo.com.br',
  'Rua Exemplo, 123 - Centro',
  'São Paulo',
  'SP',
  '01000-000',
  '',
  '{"instagram":"https://instagram.com/","facebook":"https://facebook.com/","tiktok":"","youtube":"","linkedin":"","x":""}',
  'Olá! Vim pelo site e gostaria de mais informações.',
  'Studio Exemplo | Agende seu horário online',
  'Conheça nossos serviços e produtos e agende seu horário online em poucos cliques.',
  '{
    "header_cta": "Agendar horário",
    "catalog_title": "Catálogo",
    "catalog_subtitle": "Conheça nossos serviços e produtos.",
    "booking_title": "Agende seu horário",
    "booking_subtitle": "Escolha o serviço, o profissional e o melhor horário para você.",
    "booking_success_title": "Agendamento recebido!",
    "booking_success_pending": "Recebemos seu pedido. Vamos confirmar o horário com você em breve.",
    "booking_success_confirmed": "Tudo certo! Seu horário está confirmado.",
    "booking_whatsapp_message": "Olá! Acabei de agendar pelo site.\n\nServiço: {servico}\nProfissional: {profissional}\nData: {data} às {hora}\nNome: {nome}\nCódigo: {codigo}",
    "my_booking_title": "Meu agendamento",
    "my_booking_subtitle": "Digite o código que você recebeu e o seu WhatsApp para ver ou cancelar o agendamento.",
    "product_whatsapp_message": "Olá! Tenho interesse em: {produto} ({preco}).\n{link}",
    "not_found_title": "Página não encontrada",
    "not_found_message": "O endereço que você procurou não existe ou foi removido.",
    "customer_contact_message": "Olá, {nome}! Tudo bem? Estamos falando sobre o seu agendamento de {servico} no dia {data} às {hora}."
  }',
  '{
    "about": "Atendimento de qualidade, com hora marcada e sem complicação.",
    "show_contact": true,
    "show_social": true,
    "show_hours": true,
    "copyright": "© {ano} {empresa}. Todos os direitos reservados.",
    "links_title": "Links",
    "contact_title": "Contato",
    "hours_title": "Horários"
  }'
)
on conflict (singleton) do nothing;

-- Conteúdo de exemplo -----------------------------------------------------
do $$
declare
  v_cat_atend uuid;
  v_cat_trat uuid;
  v_cat_prod uuid;
  v_ana uuid;
  v_bruno uuid;
begin
  -- Categorias e itens
  if not exists (select 1 from public.categories) and not exists (select 1 from public.items) then
    insert into public.categories (name, slug, description, position) values
      ('Atendimentos', 'atendimentos', 'Nossos atendimentos principais, com hora marcada.', 0)
      returning id into v_cat_atend;
    insert into public.categories (name, slug, description, position) values
      ('Tratamentos', 'tratamentos', 'Cuidados especiais e pacotes completos.', 1)
      returning id into v_cat_trat;
    insert into public.categories (name, slug, description, position) values
      ('Produtos', 'produtos', 'Produtos selecionados para você levar para casa.', 2)
      returning id into v_cat_prod;

    insert into public.items
      (type, category_id, name, slug, description, price, promo_price, price_on_request,
       price_from, duration_minutes, is_featured, position)
    values
      ('service', v_cat_atend, 'Atendimento completo', 'atendimento-completo',
       'Nosso atendimento mais pedido, feito com calma e atenção a cada detalhe. Ideal para quem quer o resultado completo.',
       120.00, null, false, false, 60, true, 0),
      ('service', v_cat_atend, 'Atendimento rápido', 'atendimento-rapido',
       'Perfeito para o dia a dia: prático, rápido e com a mesma qualidade de sempre.',
       60.00, null, false, false, 30, true, 1),
      ('service', v_cat_trat, 'Avaliação personalizada', 'avaliacao-personalizada',
       'Conversa inicial para entender sua necessidade e indicar o melhor caminho. O valor depende do que for combinado.',
       null, null, true, false, 45, false, 2),
      ('service', v_cat_trat, 'Pacote especial', 'pacote-especial',
       'Uma experiência completa que combina nossos melhores cuidados em uma única sessão.',
       200.00, 170.00, false, false, 90, true, 3),
      ('product', v_cat_prod, 'Kit de cuidados', 'kit-de-cuidados',
       'Kit com produtos selecionados para manter o resultado em casa por mais tempo.',
       89.90, null, false, false, null, true, 4),
      ('product', v_cat_prod, 'Produto essencial', 'produto-essencial',
       'Item indispensável da nossa linha, com ótimo custo-benefício.',
       49.90, 39.90, false, false, null, false, 5);
  end if;

  -- Profissionais
  if not exists (select 1 from public.professionals) then
    insert into public.professionals (name, role, bio, position) values
      ('Ana Souza', 'Especialista', 'Mais de 10 anos de experiência, apaixonada por cuidar de cada cliente com atenção total.', 0)
      returning id into v_ana;
    insert into public.professionals (name, role, bio, position) values
      ('Bruno Lima', 'Profissional', 'Atendimento ágil e caprichado, sempre atualizado com as novidades da área.', 1)
      returning id into v_bruno;

    -- Ana faz todos os serviços; Bruno faz só os atendimentos
    insert into public.professional_items (professional_id, item_id)
    select v_ana, i.id from public.items i where i.type = 'service';
    insert into public.professional_items (professional_id, item_id)
    select v_bruno, i.id from public.items i
    where i.slug in ('atendimento-completo', 'atendimento-rapido');
  end if;

  -- Horário geral: seg a sex 9h-18h (almoço 12h-13h), sábado 9h-13h, domingo fechado
  if not exists (select 1 from public.business_hours) then
    insert into public.business_hours (weekday, open_time, close_time, break_start, break_end, is_closed) values
      (0, null, null, null, null, true),
      (1, '09:00', '18:00', '12:00', '13:00', false),
      (2, '09:00', '18:00', '12:00', '13:00', false),
      (3, '09:00', '18:00', '12:00', '13:00', false),
      (4, '09:00', '18:00', '12:00', '13:00', false),
      (5, '09:00', '18:00', '12:00', '13:00', false),
      (6, '09:00', '13:00', null, null, false);
  end if;

  -- Depoimentos
  if not exists (select 1 from public.testimonials) then
    insert into public.testimonials (name, subtitle, text, rating, position) values
      ('Mariana Costa', 'Cliente', 'Atendimento impecável! Fui muito bem recebida e o resultado superou minhas expectativas.', 5, 0),
      ('Rafael Oliveira', 'Cliente', 'Agendar pelo site foi super prático. Pontualidade e qualidade nota 10.', 5, 1),
      ('Juliana Martins', 'Cliente', 'Ambiente acolhedor e profissionais muito atenciosos. Já virei cliente fiel!', 5, 2);
  end if;

  -- Perguntas frequentes
  if not exists (select 1 from public.faqs) then
    insert into public.faqs (question, answer, position) values
      ('Como faço para agendar?', 'Clique em "Agendar horário", escolha o serviço, o profissional e o melhor horário. Você recebe um código de confirmação na hora.', 0),
      ('Posso cancelar ou remarcar?', 'Sim. Acesse "Meu agendamento" com o seu código e o seu WhatsApp, ou fale com a gente pelo WhatsApp.', 1),
      ('Quais formas de pagamento vocês aceitam?', 'Aceitamos Pix, cartões de débito e crédito e dinheiro.', 2),
      ('Preciso chegar com antecedência?', 'Recomendamos chegar 10 minutos antes do horário marcado.', 3);
  end if;

  -- Menu e rodapé
  if not exists (select 1 from public.menu_items) then
    insert into public.menu_items (label, href, location, position) values
      ('Início', '/', 'header', 0),
      ('Catálogo', '/catalogo', 'header', 1),
      ('Equipe', '/#equipe', 'header', 2),
      ('Contato', '/#contato', 'header', 3),
      ('Catálogo', '/catalogo', 'footer', 0),
      ('Agendar horário', '/agendar', 'footer', 1),
      ('Meu agendamento', '/meu-agendamento', 'footer', 2),
      ('Perguntas frequentes', '/#perguntas', 'footer', 3);
  end if;

  -- Seções da página inicial
  if not exists (select 1 from public.sections) then
    insert into public.sections (page, type, position, is_active, content, style) values
      ('home', 'hero', 0, true,
       '{"eyebrow":"Bem-vindo(a) ao Studio Exemplo","title":"Cuidado e qualidade em cada detalhe","subtitle":"Agende seu horário online em poucos cliques e conheça nossos serviços e produtos.","images":[],"primaryButton":{"label":"Agendar horário","href":"/agendar"},"secondaryButton":{"label":"Ver catálogo","href":"/catalogo"},"height":"large","align":"center","overlay":50}',
       '{"background":"default","spacing":"normal","anchor":"inicio"}'),
      ('home', 'stats', 1, true,
       '{"title":"","subtitle":"","items":[{"value":"10+","label":"Anos de experiência"},{"value":"5.000+","label":"Clientes atendidos"},{"value":"4,9","label":"Nota média de avaliação"},{"value":"100%","label":"Hora marcada, sem espera"}]}',
       '{"background":"secondary","spacing":"compact","anchor":"numeros"}'),
      ('home', 'about', 2, true,
       '{"eyebrow":"Sobre nós","title":"Um espaço pensado para você","text":"Nascemos com um propósito simples: oferecer um atendimento de excelência, com pontualidade e carinho.\n\nNossa equipe está sempre se atualizando para trazer o que há de melhor, em um ambiente confortável e acolhedor.","image":null,"imagePosition":"right","button":{"label":"Fale com a gente","href":"whatsapp"}}',
       '{"background":"default","spacing":"normal","anchor":"sobre"}'),
      ('home', 'categories', 3, true,
       '{"eyebrow":"","title":"O que oferecemos","subtitle":"Escolha uma categoria e veja todos os detalhes.","limit":6}',
       '{"background":"muted","spacing":"normal","anchor":"categorias"}'),
      ('home', 'featured', 4, true,
       '{"eyebrow":"","title":"Mais procurados","subtitle":"Os favoritos dos nossos clientes.","limit":6,"button":{"label":"Ver catálogo completo","href":"/catalogo"}}',
       '{"background":"default","spacing":"normal","anchor":"destaques"}'),
      ('home', 'team', 5, true,
       '{"title":"Nossa equipe","subtitle":"Profissionais experientes e apaixonados pelo que fazem.","showBookingButton":true}',
       '{"background":"muted","spacing":"normal","anchor":"equipe"}'),
      ('home', 'testimonials', 6, true,
       '{"title":"O que dizem nossos clientes","subtitle":"A opinião de quem já passou por aqui."}',
       '{"background":"default","spacing":"normal","anchor":"depoimentos"}'),
      ('home', 'gallery', 7, false,
       '{"title":"Galeria","subtitle":"Um pouco do nosso espaço e do nosso trabalho.","images":[]}',
       '{"background":"default","spacing":"normal","anchor":"galeria"}'),
      ('home', 'faq', 8, true,
       '{"title":"Perguntas frequentes","subtitle":"Tire suas dúvidas antes de agendar."}',
       '{"background":"muted","spacing":"normal","anchor":"perguntas"}'),
      ('home', 'cta', 9, true,
       '{"title":"Pronto para agendar?","text":"Escolha o melhor horário para você. É rápido, fácil e sem complicação.","primaryButton":{"label":"Agendar agora","href":"/agendar"},"secondaryButton":{"label":"Chamar no WhatsApp","href":"whatsapp"}}',
       '{"background":"primary","spacing":"normal","anchor":"agendar"}'),
      ('home', 'location', 10, true,
       '{"title":"Onde estamos","subtitle":"Venha nos visitar.","showMap":true,"showHours":true,"showAddress":true}',
       '{"background":"default","spacing":"normal","anchor":"localizacao"}'),
      ('home', 'contact', 11, true,
       '{"title":"Fale com a gente","subtitle":"Estamos prontos para atender você.","showWhatsapp":true,"showPhone":true,"showEmail":true,"showSocial":true,"showAddress":false}',
       '{"background":"muted","spacing":"normal","anchor":"contato"}');
  end if;
end;
$$;


-- =====================================================================
-- 10. COMO TORNAR SEU USUÁRIO DONO (faça uma vez para cada cliente)
-- =====================================================================
--
-- 1. No Supabase, vá em Authentication → Users → "Add user" →
--    "Create new user". Preencha o e-mail e a senha do dono e marque
--    "Auto Confirm User".
-- 2. Copie o "User UID" do usuário criado (clique no usuário na lista).
-- 3. Rode o comando abaixo aqui no SQL Editor, trocando o texto entre
--    aspas pelo UID copiado:
--
--    insert into admins (user_id, role) values ('<id do usuário>', 'owner');
--
-- Atalho (sem copiar o UID): troque pelo e-mail do dono e rode:
--
--    insert into admins (user_id, role)
--    select id, 'owner' from auth.users where email = 'dono@empresa.com.br';
--
-- Pronto! Agora é só entrar em https://SEU-SITE/admin com esse e-mail e senha.
-- =====================================================================
