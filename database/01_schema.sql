-- =====================================================================
-- VIGIA — estrutura do banco (Supabase / PostgreSQL)
-- Rode este arquivo primeiro, no SQL Editor do Supabase.
--
-- Princípios:
--   * Só existem dados FICTÍCIOS de demonstração.
--   * Nenhuma tabela guarda mensagens, URLs digitadas, relatos ou arquivos.
--   * Ninguém cria conta: só os e-mails da tabela demo_accounts podem existir.
--   * Toda regra de acesso é aplicada AQUI (RLS + funções), não só na tela.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
do $$ begin
  create type public.app_role as enum ('cidadao', 'investigador', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.risk_level as enum ('baixo', 'medio', 'alto');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.incident_status as enum ('registrada', 'em_analise', 'relatorio_gerado', 'encerrada');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Contas de demonstração permitidas (lista fechada)
-- ---------------------------------------------------------------------
create table if not exists public.demo_accounts (
  email        text primary key check (email = lower(email)),
  role         public.app_role not null,
  display_name text not null
);

insert into public.demo_accounts (email, role, display_name) values
  ('cidadao@vigia.demo',      'cidadao',      'Cidadã Demo'),
  ('investigador@vigia.demo', 'investigador', 'Investigador Demo'),
  ('admin@vigia.demo',        'admin',        'Administração Demo')
on conflict (email) do update set role = excluded.role, display_name = excluded.display_name;

-- ---------------------------------------------------------------------
-- Perfis (1 por usuário do Supabase Auth)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text not null unique,
  display_name text not null,
  role         public.app_role not null default 'cidadao',
  created_at   timestamptz not null default now()
);

-- Ao criar um usuário no Auth: só aceita e-mails da lista fechada.
-- Qualquer outro cadastro é recusado pelo próprio banco.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  conta public.demo_accounts;
begin
  select * into conta from public.demo_accounts where email = lower(new.email);
  if not found then
    raise exception 'Cadastro desativado: o VIGIA só aceita os perfis de demonstração.';
  end if;

  insert into public.profiles (id, email, display_name, role)
  values (new.id, conta.email, conta.display_name, conta.role)
  on conflict (id) do update
    set role = excluded.role, display_name = excluded.display_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Papel de quem está chamando. security definer evita recursão nas políticas.
create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_app_role() in ('investigador', 'admin'), false);
$$;

-- ---------------------------------------------------------------------
-- Ocorrências fictícias
-- ---------------------------------------------------------------------
create table if not exists public.incidents (
  id          bigint generated always as identity primary key,
  code        text not null unique check (code ~ '^OC-[0-9]{4}$'),
  title       text not null check (char_length(title) <= 120),
  category    text not null check (category in
                ('fraude_financeira', 'pix', 'link_falso', 'phishing', 'conta_invadida',
                 'falsa_identidade', 'extorsao', 'outros')),
  status      public.incident_status not null default 'registrada',
  risk        public.risk_level not null,
  occurred_on date not null,
  -- Resumo FICTÍCIO escrito pela equipe para a demonstração. Não é relato real.
  summary     text not null check (char_length(summary) <= 600),
  owner_id    uuid references public.profiles (id) on delete set null,
  is_demo     boolean not null default true check (is_demo),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists incidents_owner_idx on public.incidents (owner_id);

-- Histórico de mudanças de situação
create table if not exists public.incident_events (
  id          bigint generated always as identity primary key,
  incident_id bigint not null references public.incidents (id) on delete cascade,
  status      public.incident_status not null,
  note        text not null check (char_length(note) <= 200),
  actor_role  public.app_role,
  created_at  timestamptz not null default now()
);

create index if not exists incident_events_incident_idx on public.incident_events (incident_id);

-- Indicadores fictícios de cada ocorrência (domínio, padrão de mensagem...).
-- As "possíveis relações" são calculadas a partir de indicadores em comum.
create table if not exists public.incident_indicators (
  id          bigint generated always as identity primary key,
  incident_id bigint not null references public.incidents (id) on delete cascade,
  kind        text not null check (kind in ('dominio', 'padrao_mensagem', 'abordagem')),
  value       text not null check (char_length(value) <= 80),
  label       text not null check (char_length(label) <= 80),
  unique (incident_id, kind, value)
);

create index if not exists incident_indicators_value_idx on public.incident_indicators (kind, value);

-- ---------------------------------------------------------------------
-- Análises: só o RESULTADO (tipo, risco e códigos de sinais). Nunca o conteúdo.
-- ---------------------------------------------------------------------
create table if not exists public.analyses (
  id         bigint generated always as identity primary key,
  code       text not null unique check (code ~ '^ANL-[0-9]{4,}$'),
  kind       text not null check (kind in ('link', 'mensagem', 'arquivo')),
  risk       public.risk_level not null,
  signals    text[] not null default '{}',
  owner_id   uuid references public.profiles (id) on delete set null,
  is_demo    boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists analyses_owner_idx on public.analyses (owner_id, created_at desc);
create sequence if not exists public.analysis_code_seq start 1;

-- Lista fechada de códigos de sinais aceitos (impede gravar texto livre).
create or replace function public.valid_signal_codes()
returns text[]
language sql
immutable
as $$
  select array[
    -- links
    'formato_invalido', 'sem_https', 'ip_no_endereco', 'encurtador', 'imitacao_marca',
    'caracteres_incomuns', 'dominio_suspeito', 'palavras_isca', 'porta_incomum',
    'estrutura_inconsistente', 'dominio_conhecido',
    -- mensagens
    'urgencia', 'ameaca_bloqueio', 'pedido_pix', 'transferencia', 'pedido_senha',
    'pedido_codigo', 'dados_pessoais', 'falsa_identidade', 'link_na_mensagem',
    'link_suspeito', 'extorsao', 'premio',
    -- arquivos
    'tipo_divergente', 'executavel', 'arquivo_grande', 'arquivo_vazio'
  ];
$$;

-- ---------------------------------------------------------------------
-- Evidências: só METADADOS (nome mascarado, tipo, tamanho, SHA-256).
-- O arquivo nunca sai do navegador.
-- ---------------------------------------------------------------------
create table if not exists public.evidence_metadata (
  id           bigint generated always as identity primary key,
  incident_id  bigint not null references public.incidents (id) on delete cascade,
  file_name    text not null check (char_length(file_name) between 1 and 120),
  file_type    text not null check (file_type in ('imagem', 'documento', 'texto', 'outro')),
  size_bytes   bigint not null check (size_bytes >= 0 and size_bytes <= 104857600),
  sha256       text check (sha256 ~ '^[0-9a-f]{64}$'),
  note         text check (char_length(note) <= 80),
  created_by   uuid references public.profiles (id) on delete set null,
  is_demo      boolean not null default false,
  processed_at timestamptz not null default now()
);

create index if not exists evidence_incident_idx on public.evidence_metadata (incident_id);

-- ---------------------------------------------------------------------
-- Relatórios (índice; o PDF é montado no navegador a partir dos dados)
-- ---------------------------------------------------------------------
create table if not exists public.reports (
  id          bigint generated always as identity primary key,
  code        text not null unique check (code ~ '^REL-[0-9]{4}$'),
  title       text not null check (char_length(title) <= 120),
  kind        text not null check (kind in ('registro', 'analise', 'atividades')),
  incident_id bigint references public.incidents (id) on delete cascade,
  analysis_id bigint references public.analyses (id) on delete cascade,
  owner_id    uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Auditoria: quem (papel), o quê, em qual registro e se foi permitido.
-- Sem conteúdo, sem dados pessoais.
-- ---------------------------------------------------------------------
create table if not exists public.audit_logs (
  id         bigint generated always as identity primary key,
  actor_id   uuid references public.profiles (id) on delete set null,
  actor_role public.app_role,
  action     text not null check (char_length(action) <= 60),
  target     text check (char_length(target) <= 40),
  outcome    text not null check (outcome in ('permitido', 'bloqueado')),
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);

create or replace function public.write_audit(p_action text, p_target text, p_outcome text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.audit_logs (actor_id, actor_role, action, target, outcome)
  values (auth.uid(), public.current_app_role(), p_action, p_target, p_outcome);
$$;

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table public.demo_accounts       enable row level security;
alter table public.profiles            enable row level security;
alter table public.incidents           enable row level security;
alter table public.incident_events     enable row level security;
alter table public.incident_indicators enable row level security;
alter table public.analyses            enable row level security;
alter table public.evidence_metadata   enable row level security;
alter table public.reports             enable row level security;
alter table public.audit_logs          enable row level security;

-- demo_accounts: ninguém lê pela API (sem políticas = bloqueado).

-- profiles: cada um vê o próprio; administração vê todos.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.current_app_role() = 'admin');

-- incidents: cidadão vê só os seus; investigador e admin veem todos.
drop policy if exists incidents_select on public.incidents;
create policy incidents_select on public.incidents
  for select to authenticated
  using (owner_id = auth.uid() or public.is_staff());

-- Tabelas filhas seguem a visibilidade da ocorrência.
drop policy if exists incident_events_select on public.incident_events;
create policy incident_events_select on public.incident_events
  for select to authenticated
  using (exists (select 1 from public.incidents i where i.id = incident_id));

drop policy if exists incident_indicators_select on public.incident_indicators;
create policy incident_indicators_select on public.incident_indicators
  for select to authenticated
  using (exists (select 1 from public.incidents i where i.id = incident_id));

drop policy if exists evidence_select on public.evidence_metadata;
create policy evidence_select on public.evidence_metadata
  for select to authenticated
  using (exists (select 1 from public.incidents i where i.id = incident_id));

-- analyses: cidadão vê as suas; equipe vê todas.
drop policy if exists analyses_select on public.analyses;
create policy analyses_select on public.analyses
  for select to authenticated
  using (owner_id = auth.uid() or public.is_staff());

drop policy if exists reports_select on public.reports;
create policy reports_select on public.reports
  for select to authenticated
  using (owner_id = auth.uid() or public.is_staff());

-- audit_logs: só administração lê. Escrita só pelas funções abaixo.
drop policy if exists audit_select on public.audit_logs;
create policy audit_select on public.audit_logs
  for select to authenticated
  using (public.current_app_role() = 'admin');

-- Nenhuma tabela tem política de INSERT/UPDATE/DELETE: toda escrita passa
-- pelas funções abaixo, que validam papel e conteúdo.

-- =====================================================================
-- FUNÇÕES (RPC) — as únicas portas de escrita
-- =====================================================================

-- Registra o RESULTADO de uma análise local (sem conteúdo).
create or replace function public.record_analysis(p_kind text, p_risk public.risk_level, p_signals text[])
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  novo_codigo text;
begin
  if auth.uid() is null then
    raise exception 'Sessão expirada. Entre novamente.';
  end if;
  if p_kind not in ('link', 'mensagem', 'arquivo') then
    raise exception 'Tipo de análise inválido.';
  end if;
  if coalesce(array_length(p_signals, 1), 0) > 20
     or not (coalesce(p_signals, '{}') <@ public.valid_signal_codes()) then
    raise exception 'Sinais inválidos: só códigos conhecidos são aceitos.';
  end if;

  novo_codigo := 'ANL-' || lpad(nextval('public.analysis_code_seq')::text, 4, '0');
  insert into public.analyses (code, kind, risk, signals, owner_id)
  values (novo_codigo, p_kind, p_risk, coalesce(p_signals, '{}'), auth.uid());
  return novo_codigo;
end;
$$;

-- Guarda metadados de um arquivo processado no navegador.
create or replace function public.add_evidence(
  p_incident_code text, p_file_name text, p_file_type text, p_size bigint, p_sha256 text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  alvo  public.incidents;
  nome  text;
  novo_id bigint;
begin
  if auth.uid() is null then
    raise exception 'Sessão expirada. Entre novamente.';
  end if;

  select * into alvo from public.incidents where code = p_incident_code;
  if not found then
    raise exception 'Registro não encontrado.';
  end if;

  -- Só quem pode ver o registro pode anexar a ele.
  if alvo.owner_id is distinct from auth.uid() and not public.is_staff() then
    perform public.write_audit('anexar_evidencia', p_incident_code, 'bloqueado');
    return null;
  end if;

  -- Defesa extra: oculta sequências longas de números (CPF, telefone) no nome.
  nome := regexp_replace(left(coalesce(p_file_name, ''), 120), '[0-9][0-9 .\-]{6,}[0-9]', '•••', 'g');
  if char_length(nome) = 0 then
    raise exception 'Nome de arquivo vazio.';
  end if;

  insert into public.evidence_metadata (incident_id, file_name, file_type, size_bytes, sha256, created_by)
  values (alvo.id, nome, p_file_type, p_size, lower(p_sha256), auth.uid())
  returning id into novo_id;

  perform public.write_audit('anexar_evidencia', p_incident_code, 'permitido');
  return novo_id;
end;
$$;

-- Atualiza a situação de uma ocorrência. Só investigador e administração.
-- Para o cidadão a função recusa e registra a tentativa (não basta esconder o botão).
create or replace function public.update_incident_status(p_incident_code text, p_status public.incident_status)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  alvo public.incidents;
begin
  if auth.uid() is null then
    raise exception 'Sessão expirada. Entre novamente.';
  end if;

  if not public.is_staff() then
    perform public.write_audit('alterar_situacao', p_incident_code, 'bloqueado');
    return jsonb_build_object('allowed', false,
      'message', 'Seu perfil não tem permissão para alterar a situação de um registro.');
  end if;

  select * into alvo from public.incidents where code = p_incident_code;
  if not found then
    raise exception 'Registro não encontrado.';
  end if;

  update public.incidents set status = p_status, updated_at = now() where id = alvo.id;
  insert into public.incident_events (incident_id, status, note, actor_role)
  values (alvo.id, p_status, 'Situação atualizada pela equipe (demonstração).', public.current_app_role());
  perform public.write_audit('alterar_situacao', p_incident_code, 'permitido');

  return jsonb_build_object('allowed', true, 'message', 'Situação atualizada.');
end;
$$;

-- Consulta da auditoria. Recusa e registra a tentativa de quem não é admin.
create or replace function public.read_audit_logs(p_limit int default 50)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  linhas jsonb;
begin
  if auth.uid() is null then
    raise exception 'Sessão expirada. Entre novamente.';
  end if;

  if public.current_app_role() is distinct from 'admin' then
    perform public.write_audit('consultar_auditoria', null, 'bloqueado');
    return jsonb_build_object('allowed', false,
      'message', 'Acesso negado: apenas a administração consulta a auditoria.');
  end if;

  perform public.write_audit('consultar_auditoria', null, 'permitido');

  select coalesce(jsonb_agg(to_jsonb(l) order by l.created_at desc), '[]'::jsonb)
    into linhas
  from (
    select a.id, a.actor_role, a.action, a.target, a.outcome, a.created_at
    from public.audit_logs a
    order by a.created_at desc
    limit least(greatest(p_limit, 1), 200)
  ) l;

  return jsonb_build_object('allowed', true, 'logs', linhas);
end;
$$;

-- Registra eventos simples de uso (entrada, PDF gerado...). Lista fechada de ações.
create or replace function public.log_event(p_action text, p_target text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return;
  end if;
  if p_action not in ('entrar', 'sair', 'gerar_pdf', 'abrir_canal_oficial') then
    raise exception 'Ação não reconhecida.';
  end if;
  if p_target is not null and p_target !~ '^[A-Za-z0-9_\-]{1,40}$' then
    raise exception 'Identificador inválido.';
  end if;
  perform public.write_audit(p_action, p_target, 'permitido');
end;
$$;

-- =====================================================================
-- PERMISSÕES
-- Visitante sem login (anon) não lê nem executa nada.
-- =====================================================================
revoke all on all tables in schema public from anon;
revoke all on all functions in schema public from anon, public;

grant select on public.profiles, public.incidents, public.incident_events,
  public.incident_indicators, public.analyses, public.evidence_metadata,
  public.reports, public.audit_logs to authenticated;
revoke insert, update, delete on all tables in schema public from authenticated;

grant execute on function public.record_analysis(text, public.risk_level, text[]) to authenticated;
grant execute on function public.add_evidence(text, text, text, bigint, text) to authenticated;
grant execute on function public.update_incident_status(text, public.incident_status) to authenticated;
grant execute on function public.read_audit_logs(int) to authenticated;
grant execute on function public.log_event(text, text) to authenticated;
-- Usadas dentro das políticas RLS.
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.is_staff() to authenticated;
-- O Auth precisa executar o gatilho de novos usuários.
grant execute on function public.handle_new_user() to supabase_auth_admin;
