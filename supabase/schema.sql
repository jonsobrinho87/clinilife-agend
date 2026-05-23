-- =====================================================
-- FisioFlow — Schema completo (versão corrigida)
-- Execute no Supabase SQL Editor
-- =====================================================

-- MULTITENANCY
CREATE TABLE IF NOT EXISTS clinicas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  slug text UNIQUE NOT NULL,
  cnpj text,
  telefone text,
  email text,
  logo_url text,
  endereco text,
  plano text DEFAULT 'basico',
  ativo boolean DEFAULT true,
  criado_em timestamptz DEFAULT now(),
  atualizado_em timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS usuarios (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  clinica_id uuid REFERENCES clinicas(id) ON DELETE CASCADE,
  nome text NOT NULL,
  email text NOT NULL,
  perfil text NOT NULL CHECK (perfil IN ('administrador','professor','recepcionista','paciente')),
  ativo boolean DEFAULT true,
  avatar_url text,
  ultimo_acesso timestamptz,
  criado_em timestamptz DEFAULT now(),
  atualizado_em timestamptz DEFAULT now()
);

-- PACIENTES
CREATE TABLE IF NOT EXISTS pacientes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  usuario_id uuid REFERENCES usuarios(id),
  nome text NOT NULL,
  nome_social text,
  foto_url text,
  cpf text,
  rg text,
  sexo text,
  estado_civil text,
  data_nascimento date,
  celular text,
  telefone text,
  email text,
  cep text,
  endereco text,
  numero text,
  complemento text,
  bairro text,
  cidade text,
  uf text,
  profissao text,
  indicado_por text,
  contato_emergencia text,
  responsavel_legal text,
  cpf_responsavel text,
  autorizacao_lgpd boolean DEFAULT false,
  autorizacao_imagem boolean DEFAULT false,
  status text DEFAULT 'ativo' CHECK (status IN ('ativo','inativo','pausado','alta','aguardando')),
  convenio_id uuid,
  numero_carteirinha text,
  criado_em timestamptz DEFAULT now(),
  atualizado_em timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS historico_clinico (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paciente_id uuid UNIQUE NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
  clinica_id uuid NOT NULL REFERENCES clinicas(id),
  diagnostico text,
  cid text,
  historico text,
  cirurgias text,
  dores text,
  intensidade_dor smallint,
  restricoes text,
  limitacoes text,
  hernia boolean DEFAULT false,
  protese boolean DEFAULT false,
  hipertensao boolean DEFAULT false,
  diabetes boolean DEFAULT false,
  osteoporose boolean DEFAULT false,
  fibromialgia boolean DEFAULT false,
  medicamentos text,
  alergias text,
  criado_em timestamptz DEFAULT now(),
  atualizado_em timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS perfil_pilates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paciente_id uuid UNIQUE NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
  clinica_id uuid NOT NULL REFERENCES clinicas(id),
  modalidade text,
  nivel text CHECK (nivel IN ('iniciante','intermediario','avancado')),
  preferencia_aparelhos text[],
  restricoes_aparelhos text[],
  exercicios_favoritos text[],
  frequencia_semanal smallint,
  professor_id uuid REFERENCES usuarios(id),
  horario_preferencial time,
  dias_preferenciais text[],
  aula_experimental boolean DEFAULT false,
  data_inicio date,
  objetivo_pilates text,
  criado_em timestamptz DEFAULT now(),
  atualizado_em timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS financeiro_paciente (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paciente_id uuid UNIQUE NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
  clinica_id uuid NOT NULL REFERENCES clinicas(id),
  plano_id uuid,
  forma_pagamento text,
  vencimento_dia smallint,
  valor_mensal numeric,
  sessoes_disponiveis smallint DEFAULT 0,
  sessoes_realizadas smallint DEFAULT 0,
  inadimplente boolean DEFAULT false,
  convenio_id uuid,
  autorizacao_convenio text,
  validade_autorizacao date,
  sessoes_autorizadas smallint,
  criado_em timestamptz DEFAULT now(),
  atualizado_em timestamptz DEFAULT now()
);

-- CONVÊNIOS E PLANOS
CREATE TABLE IF NOT EXISTS convenios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  nome text NOT NULL,
  codigo text,
  ativo boolean DEFAULT true,
  criado_em timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS planos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  nome text NOT NULL,
  descricao text,
  valor_mensal numeric DEFAULT 0,
  sessoes_mes smallint,
  ativo boolean DEFAULT true,
  criado_em timestamptz DEFAULT now()
);

-- SALAS E APARELHOS
CREATE TABLE IF NOT EXISTS salas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  nome text NOT NULL,
  descricao text,
  ativa boolean DEFAULT true,
  criado_em timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aparelhos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  sala_id uuid NOT NULL REFERENCES salas(id) ON DELETE CASCADE,
  nome text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('reformer','barrel','chair','cadillac','columpio','outro')),
  capacidade_max smallint DEFAULT 1,
  em_manutencao boolean DEFAULT false,
  observacoes text,
  ativo boolean DEFAULT true,
  criado_em timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bloqueios_aparelho (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aparelho_id uuid NOT NULL REFERENCES aparelhos(id) ON DELETE CASCADE,
  clinica_id uuid NOT NULL REFERENCES clinicas(id),
  inicio timestamptz NOT NULL,
  fim timestamptz NOT NULL,
  motivo text,
  criado_por uuid REFERENCES usuarios(id),
  criado_em timestamptz DEFAULT now()
);

-- AGENDA
CREATE TABLE IF NOT EXISTS agendamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  paciente_id uuid NOT NULL REFERENCES pacientes(id),
  professor_id uuid NOT NULL REFERENCES usuarios(id),
  sala_id uuid REFERENCES salas(id),
  aparelho_id uuid REFERENCES aparelhos(id),
  data_hora_inicio timestamptz NOT NULL,
  data_hora_fim timestamptz NOT NULL,
  duracao_minutos smallint DEFAULT 50,
  tipo_sessao text,
  status text DEFAULT 'agendado' CHECK (status IN ('agendado','confirmado','presente','falta','cancelado','remarcado')),
  recorrente boolean DEFAULT false,
  observacoes text,
  confirmacao_enviada boolean DEFAULT false,
  criado_por uuid REFERENCES usuarios(id),
  criado_em timestamptz DEFAULT now(),
  atualizado_em timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agendamentos_clinica_data ON agendamentos(clinica_id, data_hora_inicio);
CREATE INDEX IF NOT EXISTS idx_agendamentos_paciente ON agendamentos(paciente_id);
CREATE INDEX IF NOT EXISTS idx_agendamentos_professor ON agendamentos(professor_id);
CREATE INDEX IF NOT EXISTS idx_agendamentos_aparelho ON agendamentos(aparelho_id);

-- LISTA DE ESPERA
CREATE TABLE IF NOT EXISTS lista_espera (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  paciente_id uuid NOT NULL REFERENCES pacientes(id),
  professor_id uuid REFERENCES usuarios(id),
  dia_semana smallint,
  horario_preferencial time,
  data_entrada timestamptz DEFAULT now(),
  status text DEFAULT 'aguardando' CHECK (status IN ('aguardando','notificado','agendado','cancelado')),
  criado_em timestamptz DEFAULT now()
);

-- EVOLUÇÃO
CREATE TABLE IF NOT EXISTS evolucoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  paciente_id uuid NOT NULL REFERENCES pacientes(id),
  agendamento_id uuid REFERENCES agendamentos(id),
  professor_id uuid NOT NULL REFERENCES usuarios(id),
  usuario_id uuid REFERENCES usuarios(id),
  data_sessao date NOT NULL DEFAULT CURRENT_DATE,
  dor_antes smallint,
  dor_depois smallint,
  dor_melhorou boolean GENERATED ALWAYS AS (
    CASE WHEN dor_antes IS NOT NULL AND dor_depois IS NOT NULL THEN dor_depois < dor_antes ELSE NULL END
  ) STORED,
  intensidade text CHECK (intensidade IN ('leve','moderada','intensa')),
  exercicios text[],
  observacoes text,
  ia_resumo text,
  audio_url text,
  criado_em timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS anexos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  paciente_id uuid NOT NULL REFERENCES pacientes(id),
  evolucao_id uuid REFERENCES evolucoes(id),
  tipo text NOT NULL CHECK (tipo IN ('exame','laudo','receita','foto','outro')),
  nome text NOT NULL,
  url text NOT NULL,
  tamanho_bytes bigint,
  mime_type text,
  criado_por uuid REFERENCES usuarios(id),
  criado_em timestamptz DEFAULT now()
);

-- FINANCEIRO
CREATE TABLE IF NOT EXISTS lancamentos_financeiros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  paciente_id uuid REFERENCES pacientes(id),
  tipo text NOT NULL CHECK (tipo IN ('receita','despesa')),
  descricao text NOT NULL,
  valor numeric NOT NULL,
  forma_pagamento text,
  status text DEFAULT 'pendente' CHECK (status IN ('pendente','pago','atrasado','cancelado')),
  data_vencimento date NOT NULL,
  data_pagamento date,
  categoria text,
  observacoes text,
  criado_em timestamptz DEFAULT now(),
  atualizado_em timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lancamentos_clinica_vencimento ON lancamentos_financeiros(clinica_id, data_vencimento);

-- NOTIFICAÇÕES
CREATE TABLE IF NOT EXISTS notificacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  agendamento_id uuid REFERENCES agendamentos(id),
  paciente_id uuid REFERENCES pacientes(id),
  tipo text NOT NULL,
  canal text NOT NULL DEFAULT 'whatsapp',
  mensagem text,
  status text DEFAULT 'pendente' CHECK (status IN ('pendente','enviado','falha')),
  enviado_em timestamptz,
  criado_em timestamptz DEFAULT now()
);

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE clinicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE historico_clinico ENABLE ROW LEVEL SECURITY;
ALTER TABLE perfil_pilates ENABLE ROW LEVEL SECURITY;
ALTER TABLE financeiro_paciente ENABLE ROW LEVEL SECURITY;
ALTER TABLE convenios ENABLE ROW LEVEL SECURITY;
ALTER TABLE planos ENABLE ROW LEVEL SECURITY;
ALTER TABLE salas ENABLE ROW LEVEL SECURITY;
ALTER TABLE aparelhos ENABLE ROW LEVEL SECURITY;
ALTER TABLE bloqueios_aparelho ENABLE ROW LEVEL SECURITY;
ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE lista_espera ENABLE ROW LEVEL SECURITY;
ALTER TABLE evolucoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE anexos ENABLE ROW LEVEL SECURITY;
ALTER TABLE lancamentos_financeiros ENABLE ROW LEVEL SECURITY;
ALTER TABLE notificacoes ENABLE ROW LEVEL SECURITY;

-- Helper functions
CREATE OR REPLACE FUNCTION get_user_clinica_id()
RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT clinica_id FROM usuarios WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION get_user_perfil()
RETURNS text LANGUAGE sql STABLE AS $$
  SELECT perfil FROM usuarios WHERE id = auth.uid() LIMIT 1;
$$;

-- Policies: isolamento por clínica
DO $$
DECLARE
  tbl text;
  tables text[] := ARRAY[
    'pacientes','historico_clinico','perfil_pilates','financeiro_paciente',
    'convenios','planos','salas','aparelhos','bloqueios_aparelho',
    'agendamentos','lista_espera','evolucoes','anexos',
    'lancamentos_financeiros','notificacoes'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS "clinica_isolation_%s" ON %I; CREATE POLICY "clinica_isolation_%s" ON %I FOR ALL USING (clinica_id = get_user_clinica_id())',
      tbl, tbl, tbl, tbl
    );
  END LOOP;
END$$;

-- clinicas
DROP POLICY IF EXISTS "ver_propria_clinica" ON clinicas;
CREATE POLICY "ver_propria_clinica" ON clinicas
  FOR SELECT USING (id = get_user_clinica_id());

DROP POLICY IF EXISTS "admin_update_clinica" ON clinicas;
CREATE POLICY "admin_update_clinica" ON clinicas
  FOR UPDATE USING (id = get_user_clinica_id() AND get_user_perfil() = 'administrador');

-- usuarios
DROP POLICY IF EXISTS "clinica_isolation_usuarios" ON usuarios;
CREATE POLICY "clinica_isolation_usuarios" ON usuarios
  FOR ALL USING (clinica_id = get_user_clinica_id());

-- =====================================================
-- TRIGGERS updated_at
-- =====================================================

CREATE OR REPLACE FUNCTION update_atualizado_em()
RETURNS trigger AS $$
BEGIN NEW.atualizado_em = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  tbl text;
  tables text[] := ARRAY['pacientes','historico_clinico','perfil_pilates','financeiro_paciente','agendamentos','lancamentos_financeiros','clinicas','usuarios'];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_%s_updated_at ON %I; CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_atualizado_em()',
      tbl, tbl, tbl, tbl
    );
  END LOOP;
END$$;

-- =====================================================
-- REALTIME
-- =====================================================

ALTER PUBLICATION supabase_realtime ADD TABLE agendamentos;
ALTER PUBLICATION supabase_realtime ADD TABLE aparelhos;
ALTER PUBLICATION supabase_realtime ADD TABLE notificacoes;
