export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      clinicas: {
        Row: {
          id: string
          nome: string
          slug: string
          cnpj: string | null
          telefone: string | null
          email: string | null
          logo_url: string | null
          endereco: Json | null
          plano: string
          ativo: boolean
          criado_em: string
        }
        Insert: {
          id?: string
          nome: string
          slug: string
          cnpj?: string | null
          telefone?: string | null
          email?: string | null
          logo_url?: string | null
          endereco?: Json | null
          plano?: string
          ativo?: boolean
          criado_em?: string
        }
        Update: Partial<Database['public']['Tables']['clinicas']['Insert']>
      }
      usuarios: {
        Row: {
          id: string
          clinica_id: string
          nome: string
          email: string
          perfil: 'administrador' | 'funcionario' | 'paciente'
          ativo: boolean
          avatar_url: string | null
          ultimo_acesso: string | null
          criado_em: string
        }
        Insert: {
          id: string
          clinica_id: string
          nome: string
          email: string
          perfil: 'administrador' | 'funcionario' | 'paciente'
          ativo?: boolean
          avatar_url?: string | null
          ultimo_acesso?: string | null
          criado_em?: string
        }
        Update: Partial<Database['public']['Tables']['usuarios']['Insert']>
      }
      pacientes: {
        Row: {
          id: string
          clinica_id: string
          usuario_id: string | null
          nome: string
          nome_social: string | null
          foto_url: string | null
          cpf: string | null
          rg: string | null
          sexo: string | null
          estado_civil: string | null
          data_nascimento: string | null
          celular: string | null
          telefone: string | null
          email: string | null
          cep: string | null
          endereco: string | null
          numero: string | null
          complemento: string | null
          bairro: string | null
          cidade: string | null
          uf: string | null
          profissao: string | null
          indicado_por: string | null
          contato_emergencia: string | null
          responsavel_legal: string | null
          cpf_responsavel: string | null
          autorizacao_lgpd: boolean
          autorizacao_imagem: boolean
          status: 'ativo' | 'inativo' | 'pausado' | 'alta'
          convenio_id: string | null
          numero_carteirinha: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          usuario_id?: string | null
          nome: string
          nome_social?: string | null
          foto_url?: string | null
          cpf?: string | null
          rg?: string | null
          sexo?: string | null
          estado_civil?: string | null
          data_nascimento?: string | null
          celular?: string | null
          telefone?: string | null
          email?: string | null
          cep?: string | null
          endereco?: string | null
          numero?: string | null
          complemento?: string | null
          bairro?: string | null
          cidade?: string | null
          uf?: string | null
          profissao?: string | null
          indicado_por?: string | null
          contato_emergencia?: string | null
          responsavel_legal?: string | null
          cpf_responsavel?: string | null
          autorizacao_lgpd?: boolean
          autorizacao_imagem?: boolean
          status?: 'ativo' | 'inativo' | 'pausado' | 'alta'
          convenio_id?: string | null
          numero_carteirinha?: string | null
        }
        Update: Partial<Database['public']['Tables']['pacientes']['Insert']>
      }
      historico_clinico: {
        Row: {
          id: string
          paciente_id: string
          clinica_id: string
          diagnostico: string | null
          cid: string | null
          historico: string | null
          cirurgias: string | null
          dores: string | null
          intensidade_dor: number | null
          restricoes: string | null
          limitacoes: string | null
          hernia: boolean
          protese: boolean
          hipertensao: boolean
          diabetes: boolean
          osteoporose: boolean
          fibromialgia: boolean
          medicamentos: string | null
          alergias: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: {
          id?: string
          paciente_id: string
          clinica_id: string
          diagnostico?: string | null
          cid?: string | null
          historico?: string | null
          cirurgias?: string | null
          dores?: string | null
          intensidade_dor?: number | null
          restricoes?: string | null
          limitacoes?: string | null
          hernia?: boolean
          protese?: boolean
          hipertensao?: boolean
          diabetes?: boolean
          osteoporose?: boolean
          fibromialgia?: boolean
          medicamentos?: string | null
          alergias?: string | null
        }
        Update: Partial<Database['public']['Tables']['historico_clinico']['Insert']>
      }
      avaliacao_fisica: {
        Row: {
          id: string
          paciente_id: string
          clinica_id: string
          avaliador_id: string | null
          peso: number | null
          altura: number | null
          imc: number | null
          postura: string | null
          flexibilidade: string | null
          equilibrio: string | null
          forca_muscular: string | null
          objetivos: string | null
          fotos_urls: string[] | null
          data_avaliacao: string
          proxima_reavaliacao: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          paciente_id: string
          clinica_id: string
          avaliador_id?: string | null
          peso?: number | null
          altura?: number | null
          postura?: string | null
          flexibilidade?: string | null
          equilibrio?: string | null
          forca_muscular?: string | null
          objetivos?: string | null
          fotos_urls?: string[] | null
          data_avaliacao: string
          proxima_reavaliacao?: string | null
        }
        Update: Partial<Database['public']['Tables']['avaliacao_fisica']['Insert']>
      }
      perfil_pilates: {
        Row: {
          id: string
          paciente_id: string
          clinica_id: string
          modalidade: string | null
          nivel: 'iniciante' | 'intermediario' | 'avancado' | null
          preferencia_aparelhos: string[] | null
          restricoes_aparelhos: string[] | null
          exercicios_favoritos: string[] | null
          frequencia_semanal: number | null
          professor_id: string | null
          horario_preferencial: string | null
          dias_preferenciais: string[] | null
          aula_experimental: boolean
          data_inicio: string | null
          objetivo_pilates: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: {
          id?: string
          paciente_id: string
          clinica_id: string
          modalidade?: string | null
          nivel?: 'iniciante' | 'intermediario' | 'avancado' | null
          preferencia_aparelhos?: string[] | null
          restricoes_aparelhos?: string[] | null
          exercicios_favoritos?: string[] | null
          frequencia_semanal?: number | null
          professor_id?: string | null
          horario_preferencial?: string | null
          dias_preferenciais?: string[] | null
          aula_experimental?: boolean
          data_inicio?: string | null
          objetivo_pilates?: string | null
        }
        Update: Partial<Database['public']['Tables']['perfil_pilates']['Insert']>
      }
      convenios: {
        Row: {
          id: string
          clinica_id: string
          nome: string
          codigo: string | null
          ativo: boolean
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          nome: string
          codigo?: string | null
          ativo?: boolean
        }
        Update: Partial<Database['public']['Tables']['convenios']['Insert']>
      }
      planos: {
        Row: {
          id: string
          clinica_id: string
          nome: string
          descricao: string | null
          valor: number
          sessoes_mes: number | null
          ativo: boolean
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          nome: string
          descricao?: string | null
          valor: number
          sessoes_mes?: number | null
          ativo?: boolean
        }
        Update: Partial<Database['public']['Tables']['planos']['Insert']>
      }
      financeiro_paciente: {
        Row: {
          id: string
          paciente_id: string
          clinica_id: string
          plano_id: string | null
          forma_pagamento: string | null
          vencimento_dia: number | null
          valor_mensal: number | null
          sessoes_disponiveis: number | null
          sessoes_realizadas: number
          inadimplente: boolean
          convenio_id: string | null
          autorizacao_convenio: string | null
          validade_autorizacao: string | null
          sessoes_autorizadas: number | null
          criado_em: string
          atualizado_em: string
        }
        Insert: {
          id?: string
          paciente_id: string
          clinica_id: string
          plano_id?: string | null
          forma_pagamento?: string | null
          vencimento_dia?: number | null
          valor_mensal?: number | null
          sessoes_disponiveis?: number | null
          sessoes_realizadas?: number
          inadimplente?: boolean
          convenio_id?: string | null
          autorizacao_convenio?: string | null
          validade_autorizacao?: string | null
          sessoes_autorizadas?: number | null
        }
        Update: Partial<Database['public']['Tables']['financeiro_paciente']['Insert']>
      }
      salas: {
        Row: {
          id: string
          clinica_id: string
          nome: string
          descricao: string | null
          ativa: boolean
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          nome: string
          descricao?: string | null
          ativa?: boolean
        }
        Update: Partial<Database['public']['Tables']['salas']['Insert']>
      }
      aparelhos: {
        Row: {
          id: string
          clinica_id: string
          sala_id: string
          nome: string
          tipo: 'reformer' | 'barrel' | 'chair' | 'cadillac' | 'columpio' | 'outro'
          capacidade_max: number
          em_manutencao: boolean
          observacoes: string | null
          ativo: boolean
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          sala_id: string
          nome: string
          tipo: 'reformer' | 'barrel' | 'chair' | 'cadillac' | 'columpio' | 'outro'
          capacidade_max?: number
          em_manutencao?: boolean
          observacoes?: string | null
          ativo?: boolean
        }
        Update: Partial<Database['public']['Tables']['aparelhos']['Insert']>
      }
      bloqueios_aparelho: {
        Row: {
          id: string
          aparelho_id: string
          clinica_id: string
          inicio: string
          fim: string
          motivo: string | null
          criado_por: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          aparelho_id: string
          clinica_id: string
          inicio: string
          fim: string
          motivo?: string | null
          criado_por?: string | null
        }
        Update: Partial<Database['public']['Tables']['bloqueios_aparelho']['Insert']>
      }
      agendamentos: {
        Row: {
          id: string
          clinica_id: string
          paciente_id: string
          professor_id: string
          sala_id: string | null
          aparelho_id: string | null
          data_hora_inicio: string
          data_hora_fim: string
          duracao_minutos: number
          tipo: 'regular' | 'reposicao' | 'experimental' | 'avaliacao'
          status: 'agendado' | 'confirmado' | 'presente' | 'falta' | 'cancelado' | 'remarcado'
          recorrente: boolean
          recorrencia_id: string | null
          observacoes: string | null
          bloqueado_inadimplencia: boolean
          confirmacao_enviada: boolean
          criado_por: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          paciente_id: string
          professor_id: string
          sala_id?: string | null
          aparelho_id?: string | null
          data_hora_inicio: string
          data_hora_fim: string
          duracao_minutos?: number
          tipo?: 'regular' | 'reposicao' | 'experimental' | 'avaliacao'
          status?: 'agendado' | 'confirmado' | 'presente' | 'falta' | 'cancelado' | 'remarcado'
          recorrente?: boolean
          recorrencia_id?: string | null
          observacoes?: string | null
          bloqueado_inadimplencia?: boolean
          confirmacao_enviada?: boolean
          criado_por?: string | null
        }
        Update: Partial<Database['public']['Tables']['agendamentos']['Insert']>
      }
      lista_espera: {
        Row: {
          id: string
          clinica_id: string
          paciente_id: string
          professor_id: string | null
          dia_semana: number | null
          horario_preferencial: string | null
          data_entrada: string
          status: 'aguardando' | 'notificado' | 'agendado' | 'cancelado'
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          paciente_id: string
          professor_id?: string | null
          dia_semana?: number | null
          horario_preferencial?: string | null
          status?: 'aguardando' | 'notificado' | 'agendado' | 'cancelado'
        }
        Update: Partial<Database['public']['Tables']['lista_espera']['Insert']>
      }
      evolucoes: {
        Row: {
          id: string
          clinica_id: string
          paciente_id: string
          agendamento_id: string | null
          professor_id: string
          data_sessao: string
          dor_melhorou: boolean | null
          intensidade_dor_antes: number | null
          intensidade_dor_depois: number | null
          intensidade_exercicio: 'leve' | 'moderada' | 'intensa' | null
          exercicios_realizados: string[] | null
          observacoes: string | null
          intercorrencias: string | null
          resposta_tratamento: string | null
          metas_atingidas: boolean | null
          aparelhos_usados: string[] | null
          ia_sugestao: string | null
          ia_resumo: string | null
          audio_url: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          paciente_id: string
          agendamento_id?: string | null
          professor_id: string
          data_sessao: string
          dor_melhorou?: boolean | null
          intensidade_dor_antes?: number | null
          intensidade_dor_depois?: number | null
          intensidade_exercicio?: 'leve' | 'moderada' | 'intensa' | null
          exercicios_realizados?: string[] | null
          observacoes?: string | null
          intercorrencias?: string | null
          resposta_tratamento?: string | null
          metas_atingidas?: boolean | null
          aparelhos_usados?: string[] | null
          ia_sugestao?: string | null
          ia_resumo?: string | null
          audio_url?: string | null
        }
        Update: Partial<Database['public']['Tables']['evolucoes']['Insert']>
      }
      anexos: {
        Row: {
          id: string
          clinica_id: string
          paciente_id: string
          evolucao_id: string | null
          tipo: 'exame' | 'laudo' | 'receita' | 'foto' | 'outro'
          nome: string
          url: string
          tamanho_bytes: number | null
          mime_type: string | null
          criado_por: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          paciente_id: string
          evolucao_id?: string | null
          tipo: 'exame' | 'laudo' | 'receita' | 'foto' | 'outro'
          nome: string
          url: string
          tamanho_bytes?: number | null
          mime_type?: string | null
          criado_por?: string | null
        }
        Update: Partial<Database['public']['Tables']['anexos']['Insert']>
      }
      lancamentos: {
        Row: {
          id: string
          clinica_id: string
          paciente_id: string | null
          professor_id: string | null
          tipo: 'receita' | 'despesa' | 'comissao'
          descricao: string
          valor: number
          forma_pagamento: string | null
          status: 'pendente' | 'pago' | 'cancelado' | 'inadimplente'
          vencimento: string | null
          pago_em: string | null
          referencia_mes: string | null
          gateway_id: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          paciente_id?: string | null
          professor_id?: string | null
          tipo: 'receita' | 'despesa' | 'comissao'
          descricao: string
          valor: number
          forma_pagamento?: string | null
          status?: 'pendente' | 'pago' | 'cancelado' | 'inadimplente'
          vencimento?: string | null
          pago_em?: string | null
          referencia_mes?: string | null
          gateway_id?: string | null
        }
        Update: Partial<Database['public']['Tables']['lancamentos']['Insert']>
      }
      comissoes_professores: {
        Row: {
          id: string
          clinica_id: string
          professor_id: string
          lancamento_id: string | null
          percentual: number | null
          valor: number
          referencia_mes: string | null
          status: string
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          professor_id: string
          lancamento_id?: string | null
          percentual?: number | null
          valor: number
          referencia_mes?: string | null
          status?: string
        }
        Update: Partial<Database['public']['Tables']['comissoes_professores']['Insert']>
      }
      notificacoes: {
        Row: {
          id: string
          clinica_id: string
          paciente_id: string | null
          usuario_id: string | null
          tipo: 'whatsapp' | 'sms' | 'email' | 'push'
          canal: 'confirmacao' | 'lembrete' | 'cobranca' | 'reposicao' | 'evasao'
          mensagem: string
          status: 'pendente' | 'enviado' | 'falha'
          enviado_em: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id: string
          paciente_id?: string | null
          usuario_id?: string | null
          tipo: 'whatsapp' | 'sms' | 'email' | 'push'
          canal: 'confirmacao' | 'lembrete' | 'cobranca' | 'reposicao' | 'evasao'
          mensagem: string
          status?: 'pendente' | 'enviado' | 'falha'
          enviado_em?: string | null
        }
        Update: Partial<Database['public']['Tables']['notificacoes']['Insert']>
      }
      logs_auditoria: {
        Row: {
          id: string
          clinica_id: string | null
          usuario_id: string | null
          acao: string
          tabela_afetada: string | null
          registro_id: string | null
          detalhes: Json | null
          ip: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          clinica_id?: string | null
          usuario_id?: string | null
          acao: string
          tabela_afetada?: string | null
          registro_id?: string | null
          detalhes?: Json | null
          ip?: string | null
        }
        Update: Partial<Database['public']['Tables']['logs_auditoria']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

// Convenience row types
export type Clinica = Database['public']['Tables']['clinicas']['Row']
export type Usuario = Database['public']['Tables']['usuarios']['Row']
export type Paciente = Database['public']['Tables']['pacientes']['Row']
export type HistoricoClinico = Database['public']['Tables']['historico_clinico']['Row']
export type AvaliacaoFisica = Database['public']['Tables']['avaliacao_fisica']['Row']
export type PerfilPilates = Database['public']['Tables']['perfil_pilates']['Row']
export type Convenio = Database['public']['Tables']['convenios']['Row']
export type Plano = Database['public']['Tables']['planos']['Row']
export type FinanceiroPaciente = Database['public']['Tables']['financeiro_paciente']['Row']
export type Sala = Database['public']['Tables']['salas']['Row']
export type Aparelho = Database['public']['Tables']['aparelhos']['Row']
export type BloqueioAparelho = Database['public']['Tables']['bloqueios_aparelho']['Row']
export type Agendamento = Database['public']['Tables']['agendamentos']['Row']
export type ListaEspera = Database['public']['Tables']['lista_espera']['Row']
export type Evolucao = Database['public']['Tables']['evolucoes']['Row']
export type Anexo = Database['public']['Tables']['anexos']['Row']
export type Lancamento = Database['public']['Tables']['lancamentos']['Row']
export type ComissaoProfessor = Database['public']['Tables']['comissoes_professores']['Row']
export type Notificacao = Database['public']['Tables']['notificacoes']['Row']
export type LogAuditoria = Database['public']['Tables']['logs_auditoria']['Row']
