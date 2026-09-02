-- =========================================================
-- Cadastro de Paroquianos — Paróquia Santíssima Trindade
-- Migration inicial: schema + RLS
-- =========================================================

-- -----------------------------------------------------
-- 0. Extensões
-- -----------------------------------------------------
create extension if not exists "pgcrypto";

-- -----------------------------------------------------
-- 1. Papéis administrativos
-- Tabela simples de admins (em vez de restringir dados
-- sensíveis a um papel separado "pastoral_social", todo
-- admin listado aqui enxerga todos os dados).
-- -----------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  criado_em timestamptz not null default now()
);

alter table public.admins enable row level security;

-- só um admin pode ver a lista de admins
create policy "admins podem ver admins"
  on public.admins for select
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- função helper: usuário atual é admin?
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- -----------------------------------------------------
-- 2. Paroquianos (perfil base + progresso)
-- 1 linha por pessoa, criada no cadastro inicial (login).
-- -----------------------------------------------------
create table public.paroquianos (
  id uuid primary key references auth.users(id) on delete cascade,
  nome_completo text not null,
  data_nascimento date,
  email text,
  telefone_whatsapp text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

alter table public.paroquianos enable row level security;

create policy "paroquiano ve seu proprio registro"
  on public.paroquianos for select
  using (id = auth.uid() or public.is_admin());

create policy "paroquiano atualiza seu proprio registro"
  on public.paroquianos for update
  using (id = auth.uid() or public.is_admin());

create policy "paroquiano cria seu proprio registro"
  on public.paroquianos for insert
  with check (id = auth.uid());

-- -----------------------------------------------------
-- 3. Cadastro Básico (obrigatório — 1ª etapa)
-- -----------------------------------------------------
create table public.cadastro_basico (
  paroquiano_id uuid primary key references public.paroquianos(id) on delete cascade,
  cor_raca text,
  sexo_biologico text check (sexo_biologico in ('masculino','feminino')),
  orientacao_sexual text,
  escolaridade text,
  estado_civil text,
  endereco text,
  latitude double precision,
  longitude double precision,
  qtd_pessoas_residencia int,
  instagram text,
  religiao text,
  praticou_outras_religioes text,
  concluido boolean not null default false,
  atualizado_em timestamptz not null default now()
);

-- -----------------------------------------------------
-- 4. Cadastro de Saúde
-- -----------------------------------------------------
create table public.cadastro_saude (
  paroquiano_id uuid primary key references public.paroquianos(id) on delete cascade,
  criancas_idosos_cuidados_especiais text,
  doenca_cronica_familia text,
  condicao_pastoral_inclusao text,
  pcd_tipo text,
  doencas_cronicas_detalhe text,
  saude_mental_apoio text,
  acesso_medicamentos text,
  plano_saude_ou_sus text,
  concluido boolean not null default false,
  atualizado_em timestamptz not null default now()
);

-- -----------------------------------------------------
-- 5. Cadastro Social
-- -----------------------------------------------------
create table public.cadastro_social (
  paroquiano_id uuid primary key references public.paroquianos(id) on delete cascade,
  situacao_moradia text,
  tipo_moradia text,
  saneamento_basico text,
  dificuldade_urgente text,
  avaliacao_infraestrutura text,
  avaliacao_seguranca text,
  risco_alagamento text,
  restricao_acesso_bandidos_milicia text,
  falta_servicos_basicos text,
  cursos_capacitacao_interesse text,
  voluntario_feira_saude boolean,
  situacao_ocupacional text,
  renda_familiar_faixa text,
  vulnerabilidade_nivel int check (vulnerabilidade_nivel between 1 and 5),
  seguranca_alimentar text,
  escolaridade_atual text,
  idiomas text,
  interesse_idioma_oficina boolean,
  inclusao_digital text,
  rede_apoio_emergencia text,
  concluido boolean not null default false,
  atualizado_em timestamptz not null default now()
);

-- -----------------------------------------------------
-- 6. Cadastro Funcional
-- -----------------------------------------------------
create table public.cadastro_funcional (
  paroquiano_id uuid primary key references public.paroquianos(id) on delete cascade,
  profissao text,
  outra_habilidade text,
  trabalhando_atualmente boolean,
  possui_comercio boolean,
  presta_servico_autonomo boolean,
  autoriza_divulgacao_servico boolean,
  interesse_cursos_capacitacao boolean,
  disponibilidade_ajudar_paroquia boolean,
  participaria_mutirao boolean,
  participacao_atual text,
  area_interesse_ajudar text,
  disponibilidade_2h_semana boolean,
  aptidoes text,
  servicos_gostaria_aprender text,
  concluido boolean not null default false,
  atualizado_em timestamptz not null default now()
);

-- -----------------------------------------------------
-- 7. Cadastro de Lazer
-- -----------------------------------------------------
create table public.cadastro_lazer (
  paroquiano_id uuid primary key references public.paroquianos(id) on delete cascade,
  horas_deslocamento_dia numeric,
  tempo_livre_semana numeric,
  tempo_tela_dia numeric,
  pratica_esporte text,
  interesses_lazer text[],
  concluido boolean not null default false,
  atualizado_em timestamptz not null default now()
);

-- -----------------------------------------------------
-- 8. Cadastro Devocional
-- -----------------------------------------------------
create table public.cadastro_devocional (
  paroquiano_id uuid primary key references public.paroquianos(id) on delete cascade,
  participa_comunidade_pastoral text,
  deseja_visita_padre boolean,
  deseja_visita_missionarios boolean,
  deseja_sacramento text,
  regularizar_uniao_estavel boolean,
  local_missa_habitual text,
  frequencia_missa text,
  sacramentos_recebidos text[],
  dificuldade_participar text,
  reconhece_dizimo_ato_fe boolean,
  colabora_dizimo boolean,
  aceita_partilha_biblica_casa boolean,
  habitos_oracao text[],
  frequencia_confissao text,
  trajetoria_movimentos jsonb,
  colaborador_eventos text,
  praticas_fe_diarias text[],
  necessita_libertacao_habito boolean,
  quem_e_jesus_para_voce text,
  concluido boolean not null default false,
  atualizado_em timestamptz not null default now()
);

-- -----------------------------------------------------
-- 9. Cadastro Discípulo Missionário
-- -----------------------------------------------------
create table public.cadastro_discipulo (
  paroquiano_id uuid primary key references public.paroquianos(id) on delete cascade,
  experiencia_lideranca text,
  disposto_missionario_vizinhanca boolean,
  sugestao_atrair_familias text,
  fala_publico_coordena boolean,
  cursos_formacao text[],
  sente_preparado_ministrar boolean,
  interesse_formador_area text,
  ja_foi_professor_palestrante boolean,
  temas_dominio text[],
  cargos_lideranca_anterior text,
  concluido boolean not null default false,
  atualizado_em timestamptz not null default now()
);

-- -----------------------------------------------------
-- 10. Convites (link único e expirável por seção)
-- -----------------------------------------------------
create table public.convites (
  id uuid primary key default gen_random_uuid(),
  paroquiano_id uuid not null references public.paroquianos(id) on delete cascade,
  secao text not null,
  token uuid not null default gen_random_uuid(),
  expira_em timestamptz not null default (now() + interval '14 days'),
  usado boolean not null default false,
  criado_em timestamptz not null default now()
);

alter table public.convites enable row level security;

create policy "paroquiano ve seus convites"
  on public.convites for select
  using (paroquiano_id = auth.uid() or public.is_admin());

create policy "admin cria convites"
  on public.convites for insert
  with check (public.is_admin());

-- -----------------------------------------------------
-- 11. RLS — política padrão para TODAS as tabelas de seção
-- Cada paroquiano só acessa a própria linha; admin acessa
-- tudo (nenhuma seção é restrita a um sub-papel especial).
-- -----------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'cadastro_basico','cadastro_saude','cadastro_social',
    'cadastro_funcional','cadastro_lazer','cadastro_devocional',
    'cadastro_discipulo'
  ]
  loop
    execute format('alter table public.%I enable row level security;', t);

    execute format($f$
      create policy "select_proprio_ou_admin" on public.%I
      for select using (paroquiano_id = auth.uid() or public.is_admin());
    $f$, t);

    execute format($f$
      create policy "insert_proprio" on public.%I
      for insert with check (paroquiano_id = auth.uid());
    $f$, t);

    execute format($f$
      create policy "update_proprio_ou_admin" on public.%I
      for update using (paroquiano_id = auth.uid() or public.is_admin());
    $f$, t);
  end loop;
end $$;

-- -----------------------------------------------------
-- 12. View de progresso (% preenchido por seção)
-- Ajuste a lista de colunas "obrigatórias por seção" se
-- quiser um cálculo mais fino que "concluido".
-- -----------------------------------------------------
create or replace view public.vw_progresso as
select
  p.id as paroquiano_id,
  p.nome_completo,
  coalesce(b.concluido, false) as basico_ok,
  coalesce(s.concluido, false) as saude_ok,
  coalesce(so.concluido, false) as social_ok,
  coalesce(f.concluido, false) as funcional_ok,
  coalesce(l.concluido, false) as lazer_ok,
  coalesce(d.concluido, false) as devocional_ok,
  coalesce(dm.concluido, false) as discipulo_ok,
  round(
    (
      (case when coalesce(b.concluido,false) then 1 else 0 end) +
      (case when coalesce(s.concluido,false) then 1 else 0 end) +
      (case when coalesce(so.concluido,false) then 1 else 0 end) +
      (case when coalesce(f.concluido,false) then 1 else 0 end) +
      (case when coalesce(l.concluido,false) then 1 else 0 end) +
      (case when coalesce(d.concluido,false) then 1 else 0 end) +
      (case when coalesce(dm.concluido,false) then 1 else 0 end)
    ) * 100.0 / 7, 1
  ) as percentual_total
from public.paroquianos p
left join public.cadastro_basico b on b.paroquiano_id = p.id
left join public.cadastro_saude s on s.paroquiano_id = p.id
left join public.cadastro_social so on so.paroquiano_id = p.id
left join public.cadastro_funcional f on f.paroquiano_id = p.id
left join public.cadastro_lazer l on l.paroquiano_id = p.id
left join public.cadastro_devocional d on d.paroquiano_id = p.id
left join public.cadastro_discipulo dm on dm.paroquiano_id = p.id;

alter view public.vw_progresso set (security_invoker = true);
