-- =====================================================
-- FisioFlow — Seed de dados demo
-- ATENÇÃO: Execute DEPOIS do schema.sql
-- ATENÇÃO: Crie um usuário em Supabase > Auth > Users > Add user
--          Email: admin@fisioflow.com  Senha: Admin@1234
--          Depois execute este script.
-- =====================================================

DO $$
DECLARE
  v_admin_id     uuid;
  v_prof1_id     uuid;
  v_prof2_id     uuid;
  v_clinica_id   uuid;
  v_sala1_id     uuid;
  v_sala2_id     uuid;
  v_ap1_id       uuid;
  v_ap2_id       uuid;
  v_ap3_id       uuid;
  v_ap4_id       uuid;
  v_ap5_id       uuid;
  v_pac1_id      uuid;
  v_pac2_id      uuid;
  v_pac3_id      uuid;
  v_pac4_id      uuid;
  v_pac5_id      uuid;
  v_plano1_id    uuid;
  v_plano2_id    uuid;
  v_now          timestamptz := now();
  v_today        date := CURRENT_DATE;
BEGIN

  -- Busca o auth user admin@fisioflow.com
  SELECT id INTO v_admin_id FROM auth.users WHERE email = 'admin@fisioflow.com' LIMIT 1;

  IF v_admin_id IS NULL THEN
    RAISE EXCEPTION 'Usuário admin@fisioflow.com não encontrado. Crie-o em Supabase > Auth > Users > Add user primeiro.';
  END IF;

  -- ================================================
  -- CLÍNICA
  -- ================================================
  INSERT INTO clinicas (id, nome, slug, cnpj, telefone, email, endereco, plano, ativo)
  VALUES (
    gen_random_uuid(),
    'ClinilifeAgend',
    'clinilife-agend',
    '12.345.678/0001-90',
    '(11) 99999-0000',
    'contato@clinilife.com',
    'Av. Paulista, 1000 - Bela Vista, São Paulo - SP',
    'profissional',
    true
  )
  RETURNING id INTO v_clinica_id;

  -- ================================================
  -- USUÁRIOS
  -- ================================================

  -- Admin
  INSERT INTO usuarios (id, clinica_id, nome, email, perfil, ativo)
  VALUES (v_admin_id, v_clinica_id, 'Admin FisioFlow', 'admin@fisioflow.com', 'administrador', true);

  -- Professoras (IDs fictícios — apenas para dados relacionais)
  v_prof1_id := gen_random_uuid();
  v_prof2_id := gen_random_uuid();

  -- Nota: professores fictícios não têm auth.users, então usamos insert direto
  -- Em produção, cada professor deve criar conta via convite
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data, aud, role)
  VALUES
    (v_prof1_id, 'ana@fisioflow.com', crypt('Prof@1234', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', 'authenticated', 'authenticated'),
    (v_prof2_id, 'carlos@fisioflow.com', crypt('Prof@1234', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', 'authenticated', 'authenticated')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO usuarios (id, clinica_id, nome, email, perfil, ativo)
  VALUES
    (v_prof1_id, v_clinica_id, 'Ana Beatriz Santos', 'ana@fisioflow.com', 'professor', true),
    (v_prof2_id, v_clinica_id, 'Carlos Eduardo Lima', 'carlos@fisioflow.com', 'professor', true);

  -- ================================================
  -- PLANOS
  -- ================================================
  INSERT INTO planos (id, clinica_id, nome, valor_mensal, sessoes_mes, ativo)
  VALUES
    (gen_random_uuid(), v_clinica_id, 'Mensal 2x por semana', 480.00, 8, true),
    (gen_random_uuid(), v_clinica_id, 'Mensal 3x por semana', 680.00, 12, true),
    (gen_random_uuid(), v_clinica_id, 'Sessão Avulsa', 120.00, 1, true);

  SELECT id INTO v_plano1_id FROM planos WHERE clinica_id = v_clinica_id ORDER BY valor_mensal ASC LIMIT 1;
  SELECT id INTO v_plano2_id FROM planos WHERE clinica_id = v_clinica_id ORDER BY valor_mensal DESC LIMIT 1;

  -- ================================================
  -- SALAS
  -- ================================================
  INSERT INTO salas (id, clinica_id, nome, descricao, ativa)
  VALUES
    (gen_random_uuid(), v_clinica_id, 'Sala Principal', 'Sala grande com 3 reformers e equipamentos', true),
    (gen_random_uuid(), v_clinica_id, 'Sala VIP', 'Sala individual para atendimento personalizado', true)
  ;
  SELECT id INTO v_sala1_id FROM salas WHERE clinica_id = v_clinica_id AND nome = 'Sala Principal';
  SELECT id INTO v_sala2_id FROM salas WHERE clinica_id = v_clinica_id AND nome = 'Sala VIP';

  -- ================================================
  -- APARELHOS
  -- ================================================
  INSERT INTO aparelhos (id, clinica_id, sala_id, nome, tipo, ativo, em_manutencao)
  VALUES
    (gen_random_uuid(), v_clinica_id, v_sala1_id, 'Reformer 1', 'reformer', true, false),
    (gen_random_uuid(), v_clinica_id, v_sala1_id, 'Reformer 2', 'reformer', true, false),
    (gen_random_uuid(), v_clinica_id, v_sala1_id, 'Barrel Classic', 'barrel', true, false),
    (gen_random_uuid(), v_clinica_id, v_sala2_id, 'Cadillac VIP', 'cadillac', true, false),
    (gen_random_uuid(), v_clinica_id, v_sala2_id, 'Chair Studio', 'chair', true, false)
  ;
  SELECT id INTO v_ap1_id FROM aparelhos WHERE clinica_id = v_clinica_id AND nome = 'Reformer 1';
  SELECT id INTO v_ap2_id FROM aparelhos WHERE clinica_id = v_clinica_id AND nome = 'Reformer 2';
  SELECT id INTO v_ap3_id FROM aparelhos WHERE clinica_id = v_clinica_id AND nome = 'Barrel Classic';
  SELECT id INTO v_ap4_id FROM aparelhos WHERE clinica_id = v_clinica_id AND nome = 'Cadillac VIP';
  SELECT id INTO v_ap5_id FROM aparelhos WHERE clinica_id = v_clinica_id AND nome = 'Chair Studio';

  -- ================================================
  -- PACIENTES
  -- ================================================
  INSERT INTO pacientes (id, clinica_id, nome, email, celular, sexo, data_nascimento, status, profissao, cidade, uf)
  VALUES
    (gen_random_uuid(), v_clinica_id, 'Mariana Costa Silva', 'mariana@email.com', '(11) 98888-1111', 'feminino', '1985-03-15', 'ativo', 'Designer', 'São Paulo', 'SP'),
    (gen_random_uuid(), v_clinica_id, 'Roberto Alves Pereira', 'roberto@email.com', '(11) 98888-2222', 'masculino', '1972-07-22', 'ativo', 'Engenheiro', 'São Paulo', 'SP'),
    (gen_random_uuid(), v_clinica_id, 'Fernanda Lima Souza', 'fernanda@email.com', '(11) 98888-3333', 'feminino', '1990-11-08', 'ativo', 'Advogada', 'São Paulo', 'SP'),
    (gen_random_uuid(), v_clinica_id, 'Paulo Henrique Matos', 'paulo@email.com', '(11) 98888-4444', 'masculino', '1968-04-30', 'ativo', 'Médico', 'São Paulo', 'SP'),
    (gen_random_uuid(), v_clinica_id, 'Juliana Ramos Torres', 'juliana@email.com', '(11) 98888-5555', 'feminino', '1995-09-12', 'aguardando', 'Professora', 'São Paulo', 'SP')
  ;
  SELECT id INTO v_pac1_id FROM pacientes WHERE clinica_id = v_clinica_id AND nome = 'Mariana Costa Silva';
  SELECT id INTO v_pac2_id FROM pacientes WHERE clinica_id = v_clinica_id AND nome = 'Roberto Alves Pereira';
  SELECT id INTO v_pac3_id FROM pacientes WHERE clinica_id = v_clinica_id AND nome = 'Fernanda Lima Souza';
  SELECT id INTO v_pac4_id FROM pacientes WHERE clinica_id = v_clinica_id AND nome = 'Paulo Henrique Matos';
  SELECT id INTO v_pac5_id FROM pacientes WHERE clinica_id = v_clinica_id AND nome = 'Juliana Ramos Torres';

  -- Histórico clínico
  INSERT INTO historico_clinico (paciente_id, clinica_id, diagnostico, dores, intensidade_dor, hernia, hipertensao)
  VALUES
    (v_pac1_id, v_clinica_id, 'Lombalgia crônica + tensão cervical', 'Dor lombar e cervical', 6, true, false),
    (v_pac2_id, v_clinica_id, 'Pós-operatório joelho (menisco)', 'Dor no joelho direito', 4, false, true),
    (v_pac3_id, v_clinica_id, 'Fibromialgia + ansiedade', 'Dores difusas', 7, false, false),
    (v_pac4_id, v_clinica_id, 'Hérnia de disco L4-L5', 'Dor irradiada para perna esquerda', 8, true, true)
  ;

  -- Perfil pilates
  INSERT INTO perfil_pilates (paciente_id, clinica_id, nivel, frequencia_semanal, professor_id, data_inicio, objetivo_pilates)
  VALUES
    (v_pac1_id, v_clinica_id, 'intermediario', 3, v_prof1_id, v_today - 90, 'Alívio da dor e fortalecimento do core'),
    (v_pac2_id, v_clinica_id, 'iniciante', 2, v_prof2_id, v_today - 30, 'Reabilitação pós-cirurgia'),
    (v_pac3_id, v_clinica_id, 'iniciante', 2, v_prof1_id, v_today - 60, 'Controle da dor e bem-estar'),
    (v_pac4_id, v_clinica_id, 'iniciante', 3, v_prof2_id, v_today - 14, 'Tratamento da hérnia de disco')
  ;

  -- Financeiro pacientes
  INSERT INTO financeiro_paciente (paciente_id, clinica_id, plano_id, forma_pagamento, valor_mensal, sessoes_disponiveis, sessoes_realizadas)
  VALUES
    (v_pac1_id, v_clinica_id, v_plano2_id, 'pix', 680.00, 6, 6),
    (v_pac2_id, v_clinica_id, v_plano1_id, 'cartao_credito', 480.00, 4, 4),
    (v_pac3_id, v_clinica_id, v_plano1_id, 'pix', 480.00, 2, 6),
    (v_pac4_id, v_clinica_id, v_plano2_id, 'boleto', 680.00, 8, 4)
  ;

  -- ================================================
  -- AGENDAMENTOS (semana atual)
  -- ================================================

  -- Segunda-feira
  INSERT INTO agendamentos (clinica_id, paciente_id, professor_id, aparelho_id, sala_id, data_hora_inicio, data_hora_fim, tipo_sessao, status)
  VALUES
    (v_clinica_id, v_pac1_id, v_prof1_id, v_ap1_id, v_sala1_id,
     date_trunc('week', v_now) + interval '8 hours',
     date_trunc('week', v_now) + interval '8 hours 50 minutes',
     'Pilates aparelhos', 'confirmado'),
    (v_clinica_id, v_pac2_id, v_prof2_id, v_ap4_id, v_sala2_id,
     date_trunc('week', v_now) + interval '9 hours',
     date_trunc('week', v_now) + interval '9 hours 50 minutes',
     'Fisioterapia', 'agendado'),
    (v_clinica_id, v_pac3_id, v_prof1_id, v_ap2_id, v_sala1_id,
     date_trunc('week', v_now) + interval '10 hours',
     date_trunc('week', v_now) + interval '10 hours 50 minutes',
     'Pilates aparelhos', 'presente'),
    (v_clinica_id, v_pac4_id, v_prof2_id, v_ap5_id, v_sala2_id,
     date_trunc('week', v_now) + interval '11 hours',
     date_trunc('week', v_now) + interval '11 hours 50 minutes',
     'Fisioterapia', 'agendado')
  ;

  -- Terça-feira
  INSERT INTO agendamentos (clinica_id, paciente_id, professor_id, aparelho_id, sala_id, data_hora_inicio, data_hora_fim, tipo_sessao, status)
  VALUES
    (v_clinica_id, v_pac1_id, v_prof1_id, v_ap1_id, v_sala1_id,
     date_trunc('week', v_now) + interval '1 day 8 hours',
     date_trunc('week', v_now) + interval '1 day 8 hours 50 minutes',
     'Pilates aparelhos', 'agendado'),
    (v_clinica_id, v_pac3_id, v_prof1_id, v_ap3_id, v_sala1_id,
     date_trunc('week', v_now) + interval '1 day 9 hours',
     date_trunc('week', v_now) + interval '1 day 9 hours 50 minutes',
     'Pilates solo', 'confirmado')
  ;

  -- Quarta-feira
  INSERT INTO agendamentos (clinica_id, paciente_id, professor_id, aparelho_id, sala_id, data_hora_inicio, data_hora_fim, tipo_sessao, status)
  VALUES
    (v_clinica_id, v_pac2_id, v_prof2_id, v_ap4_id, v_sala2_id,
     date_trunc('week', v_now) + interval '2 days 9 hours',
     date_trunc('week', v_now) + interval '2 days 9 hours 50 minutes',
     'Fisioterapia', 'agendado'),
    (v_clinica_id, v_pac4_id, v_prof2_id, v_ap5_id, v_sala2_id,
     date_trunc('week', v_now) + interval '2 days 10 hours',
     date_trunc('week', v_now) + interval '2 days 10 hours 50 minutes',
     'Fisioterapia', 'confirmado'),
    (v_clinica_id, v_pac1_id, v_prof1_id, v_ap2_id, v_sala1_id,
     date_trunc('week', v_now) + interval '2 days 14 hours',
     date_trunc('week', v_now) + interval '2 days 14 hours 50 minutes',
     'Pilates aparelhos', 'agendado')
  ;

  -- Quinta-feira
  INSERT INTO agendamentos (clinica_id, paciente_id, professor_id, aparelho_id, sala_id, data_hora_inicio, data_hora_fim, tipo_sessao, status)
  VALUES
    (v_clinica_id, v_pac3_id, v_prof1_id, v_ap1_id, v_sala1_id,
     date_trunc('week', v_now) + interval '3 days 8 hours',
     date_trunc('week', v_now) + interval '3 days 8 hours 50 minutes',
     'Pilates aparelhos', 'agendado'),
    (v_clinica_id, v_pac5_id, v_prof2_id, v_ap4_id, v_sala2_id,
     date_trunc('week', v_now) + interval '3 days 10 hours',
     date_trunc('week', v_now) + interval '3 days 10 hours 50 minutes',
     'Avaliação', 'agendado')
  ;

  -- Semana passada (histórico)
  INSERT INTO agendamentos (clinica_id, paciente_id, professor_id, aparelho_id, sala_id, data_hora_inicio, data_hora_fim, tipo_sessao, status)
  VALUES
    (v_clinica_id, v_pac1_id, v_prof1_id, v_ap1_id, v_sala1_id,
     date_trunc('week', v_now) - interval '7 days' + interval '8 hours',
     date_trunc('week', v_now) - interval '7 days' + interval '8 hours 50 minutes',
     'Pilates aparelhos', 'presente'),
    (v_clinica_id, v_pac2_id, v_prof2_id, v_ap4_id, v_sala2_id,
     date_trunc('week', v_now) - interval '7 days' + interval '9 hours',
     date_trunc('week', v_now) - interval '7 days' + interval '9 hours 50 minutes',
     'Fisioterapia', 'presente'),
    (v_clinica_id, v_pac3_id, v_prof1_id, v_ap2_id, v_sala1_id,
     date_trunc('week', v_now) - interval '6 days' + interval '10 hours',
     date_trunc('week', v_now) - interval '6 days' + interval '10 hours 50 minutes',
     'Pilates aparelhos', 'falta'),
    (v_clinica_id, v_pac4_id, v_prof2_id, v_ap5_id, v_sala2_id,
     date_trunc('week', v_now) - interval '5 days' + interval '11 hours',
     date_trunc('week', v_now) - interval '5 days' + interval '11 hours 50 minutes',
     'Fisioterapia', 'presente')
  ;

  -- ================================================
  -- EVOLUÇÕES (histórico)
  -- ================================================
  INSERT INTO evolucoes (clinica_id, paciente_id, professor_id, usuario_id, dor_antes, dor_depois, intensidade, exercicios, observacoes, ia_resumo, data_sessao)
  VALUES
    (v_clinica_id, v_pac1_id, v_prof1_id, v_admin_id, 7, 3, 'moderada',
     ARRAY['Footwork','Hundred','Roll up','Spine stretch','Leg circles'],
     'Paciente com boa evolução. Reduziu a tensão cervical. Relatou melhora significativa.',
     'Sessão de intensidade moderada com excelente resposta terapêutica. Redução de 4 pontos na EVA (7→3). Paciente demonstrou progressão no controle motor e flexibilidade.',
     v_today - 7),
    (v_clinica_id, v_pac2_id, v_prof2_id, v_admin_id, 5, 4, 'leve',
     ARRAY['Footwork','Single leg stretch','Side kick'],
     'Exercícios adaptados para pós-operatório. Cuidado com amplitude no joelho.',
     'Sessão leve focada em reabilitação pós-artroscopia. EVA de 5→4. Progressão cautelosa respeitando limitações articulares.',
     v_today - 5),
    (v_clinica_id, v_pac4_id, v_prof2_id, v_admin_id, 8, 5, 'leve',
     ARRAY['Footwork','Pelvic tilt','Cat stretch'],
     'Hérnia L4-L5. Evitar flexão excessiva. Foco em fortalecimento de core com coluna neutra.',
     'Sessão leve com protocolo para hérnia de disco. Redução de 3 pontos na EVA (8→5). Ênfase em estabilização lombar e controle respiratório.',
     v_today - 3)
  ;

  -- ================================================
  -- FINANCEIRO
  -- ================================================
  INSERT INTO lancamentos_financeiros (clinica_id, paciente_id, tipo, descricao, valor, status, data_vencimento, data_pagamento, categoria)
  VALUES
    -- Receitas pagas
    (v_clinica_id, v_pac1_id, 'receita', 'Mensalidade Maio – Mariana Costa', 680.00, 'pago', v_today - 15, v_today - 14, 'Mensalidade'),
    (v_clinica_id, v_pac2_id, 'receita', 'Mensalidade Maio – Roberto Alves', 480.00, 'pago', v_today - 10, v_today - 10, 'Mensalidade'),
    (v_clinica_id, v_pac3_id, 'receita', 'Mensalidade Maio – Fernanda Lima', 480.00, 'pago', v_today - 8, v_today - 7, 'Mensalidade'),
    (v_clinica_id, v_pac4_id, 'receita', 'Mensalidade Maio – Paulo Henrique', 680.00, 'pendente', v_today + 5, null, 'Mensalidade'),
    -- Despesas
    (v_clinica_id, null, 'despesa', 'Aluguel Maio', 2800.00, 'pago', v_today - 5, v_today - 5, 'Aluguel'),
    (v_clinica_id, null, 'despesa', 'Energia elétrica', 320.00, 'pago', v_today - 3, v_today - 2, 'Outros'),
    (v_clinica_id, null, 'despesa', 'Material de higiene', 180.00, 'pendente', v_today + 3, null, 'Material'),
    -- Mês anterior
    (v_clinica_id, v_pac1_id, 'receita', 'Mensalidade Abril – Mariana Costa', 680.00, 'pago', v_today - 45, v_today - 44, 'Mensalidade'),
    (v_clinica_id, v_pac2_id, 'receita', 'Mensalidade Abril – Roberto Alves', 480.00, 'pago', v_today - 40, v_today - 40, 'Mensalidade'),
    (v_clinica_id, null, 'despesa', 'Aluguel Abril', 2800.00, 'pago', v_today - 35, v_today - 35, 'Aluguel'),
    (v_clinica_id, null, 'despesa', 'Manutenção Reformer 1', 450.00, 'pago', v_today - 30, v_today - 29, 'Equipamentos'),
    -- Inadimplente
    (v_clinica_id, v_pac3_id, 'receita', 'Mensalidade Abril – Fernanda Lima', 480.00, 'atrasado', v_today - 20, null, 'Mensalidade')
  ;

  RAISE NOTICE '✅ Seed concluído com sucesso!';
  RAISE NOTICE '   Clínica ID: %', v_clinica_id;
  RAISE NOTICE '   Admin: admin@fisioflow.com / Admin@1234';
  RAISE NOTICE '   Professora Ana: ana@fisioflow.com / Prof@1234';
  RAISE NOTICE '   Professor Carlos: carlos@fisioflow.com / Prof@1234';
  RAISE NOTICE '   Pacientes: 5 cadastrados';
  RAISE NOTICE '   Agendamentos: semana atual + histórico';
  RAISE NOTICE '   Lançamentos financeiros: 12 registros';

END $$;
