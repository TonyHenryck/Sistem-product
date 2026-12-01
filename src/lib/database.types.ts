// Tipagem manual das tabelas usadas na Tarefa 1.
// Regerar com o projeto Supabase linkado:
//   supabase gen types typescript --project-id <ref> > src/lib/database.types.ts

export interface Database {
  public: {
    Tables: {
      usuario: {
        Row: {
          id: string
          nome: string
          email: string | null
          ativo: boolean
          criado_em: string
        }
        Insert: {
          id: string
          nome: string
          email?: string | null
          ativo?: boolean
          criado_em?: string
        }
        Update: {
          id?: string
          nome?: string
          email?: string | null
          ativo?: boolean
          criado_em?: string
        }
        Relationships: []
      }
      unidade: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          cidade: string | null
          uf: string | null
          ativo: boolean
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          cidade?: string | null
          uf?: string | null
          ativo?: boolean
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          nome?: string
          cidade?: string | null
          uf?: string | null
          ativo?: boolean
          criado_em?: string
        }
        Relationships: []
      }
      usuario_unidade: {
        Row: {
          usuario_id: string
          unidade_id: string
          papel: 'operador' | 'gestor' | 'admin' | 'leitura'
        }
        Insert: {
          usuario_id: string
          unidade_id: string
          papel?: 'operador' | 'gestor' | 'admin' | 'leitura'
        }
        Update: {
          usuario_id?: string
          unidade_id?: string
          papel?: 'operador' | 'gestor' | 'admin' | 'leitura'
        }
        Relationships: []
      }
      local_operacional: {
        Row: {
          id: string
          unidade_id: string
          nome: string
          ativo: boolean
        }
        Insert: {
          id?: string
          unidade_id: string
          nome: string
          ativo?: boolean
        }
        Update: {
          id?: string
          unidade_id?: string
          nome?: string
          ativo?: boolean
        }
        Relationships: []
      }
      cat_beneficio: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          ativo: boolean
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          ativo?: boolean
        }
        Update: {
          id?: string
          empresa_id?: string
          nome?: string
          ativo?: boolean
        }
        Relationships: []
      }
      cat_funcao: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          area: string | null
          ativo: boolean
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          area?: string | null
          ativo?: boolean
        }
        Update: {
          id?: string
          empresa_id?: string
          nome?: string
          area?: string | null
          ativo?: boolean
        }
        Relationships: []
      }
      cat_escala: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          cor: string | null
          trabalha_dia_par: boolean | null
          ativo: boolean
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          cor?: string | null
          trabalha_dia_par?: boolean | null
          ativo?: boolean
        }
        Update: {
          id?: string
          empresa_id?: string
          nome?: string
          cor?: string | null
          trabalha_dia_par?: boolean | null
          ativo?: boolean
        }
        Relationships: []
      }
      cat_jornada: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          carga_mensal: number | null
          carga_semanal: number | null
          ativo: boolean
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          carga_mensal?: number | null
          carga_semanal?: number | null
          ativo?: boolean
        }
        Update: {
          id?: string
          empresa_id?: string
          nome?: string
          carga_mensal?: number | null
          carga_semanal?: number | null
          ativo?: boolean
        }
        Relationships: []
      }
      cat_horario: {
        Row: {
          id: string
          empresa_id: string
          descricao: string
          hora_inicio: string
          hora_fim: string
          vira_o_dia: boolean
          turno: 'Diurno' | 'Noturno'
        }
        Insert: {
          id?: string
          empresa_id: string
          descricao: string
          hora_inicio: string
          hora_fim: string
          vira_o_dia?: boolean
          turno: 'Diurno' | 'Noturno'
        }
        Update: {
          id?: string
          empresa_id?: string
          descricao?: string
          hora_inicio?: string
          hora_fim?: string
          vira_o_dia?: boolean
          turno?: 'Diurno' | 'Noturno'
        }
        Relationships: []
      }
      cat_feriado: {
        Row: { id: string; empresa_id: string; data: string; nome: string }
        Insert: { id?: string; empresa_id: string; data: string; nome: string }
        Update: { id?: string; empresa_id?: string; data?: string; nome?: string }
        Relationships: []
      }
      colaborador: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          local_id: string | null
          atende_multiplos: boolean
          nome: string
          matricula: string | null
          funcao_id: string | null
          faixa: 'I' | 'II' | 'III' | 'Único' | null
          area: string | null
          registro_conselho: string | null
          escala_id: string | null
          jornada_id: string | null
          turno: 'Diurno' | 'Noturno' | null
          horario_id: string | null
          vinculo: 'CLT' | 'Prestador'
          nascimento: string | null
          parental: 'Mãe' | 'Pai' | 'Não informado' | null
          filhos: number | null
          admissao: string | null
          aval_35_em: string | null
          aval_35_res: 'Satisfatório' | 'Com ressalvas' | 'Insatisfatório' | null
          aval_80_em: string | null
          aval_80_res: 'Satisfatório' | 'Com ressalvas' | 'Insatisfatório' | null
          decisao_exp: 'Efetivado' | 'Desligado no prazo' | 'Prorrogado' | null
          aso_ultimo: string | null
          aso_arquivo: string | null
          fim_contrato: string | null
          beneficio_id: string | null
          termo_assinado: string | null
          salario_base: number | null
          dependentes: number | null
          insalubridade: '10%' | '20%' | '40%' | null
          telefone: string | null
          cep: string | null
          endereco: string | null
          bairro: string | null
          cidade: string | null
          uf: string | null
          foto_path: string | null
          meio_transporte: 'Moto' | 'Carro' | 'Aplicativo' | 'Transporte público' | null
          ativo: boolean
          desligamento: string | null
          motivo_saida: string | null
          aviso_previo: 'Cumprido' | 'Indenizado' | 'Dispensado' | null
          rescisao_em: string | null
          criado_em: string
          atualizado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          local_id?: string | null
          atende_multiplos?: boolean
          nome: string
          matricula?: string | null
          funcao_id?: string | null
          faixa?: 'I' | 'II' | 'III' | 'Único' | null
          area?: string | null
          registro_conselho?: string | null
          escala_id?: string | null
          jornada_id?: string | null
          turno?: 'Diurno' | 'Noturno' | null
          horario_id?: string | null
          vinculo?: 'CLT' | 'Prestador'
          nascimento?: string | null
          parental?: 'Mãe' | 'Pai' | 'Não informado' | null
          filhos?: number | null
          admissao?: string | null
          aval_35_em?: string | null
          aval_35_res?: 'Satisfatório' | 'Com ressalvas' | 'Insatisfatório' | null
          aval_80_em?: string | null
          aval_80_res?: 'Satisfatório' | 'Com ressalvas' | 'Insatisfatório' | null
          decisao_exp?: 'Efetivado' | 'Desligado no prazo' | 'Prorrogado' | null
          aso_ultimo?: string | null
          aso_arquivo?: string | null
          fim_contrato?: string | null
          beneficio_id?: string | null
          termo_assinado?: string | null
          salario_base?: number | null
          dependentes?: number | null
          insalubridade?: '10%' | '20%' | '40%' | null
          telefone?: string | null
          cep?: string | null
          endereco?: string | null
          bairro?: string | null
          cidade?: string | null
          uf?: string | null
          foto_path?: string | null
          meio_transporte?: 'Moto' | 'Carro' | 'Aplicativo' | 'Transporte público' | null
          ativo?: boolean
          desligamento?: string | null
          motivo_saida?: string | null
          aviso_previo?: 'Cumprido' | 'Indenizado' | 'Dispensado' | null
          rescisao_em?: string | null
          criado_em?: string
          atualizado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          local_id?: string | null
          atende_multiplos?: boolean
          nome?: string
          matricula?: string | null
          funcao_id?: string | null
          faixa?: 'I' | 'II' | 'III' | 'Único' | null
          area?: string | null
          registro_conselho?: string | null
          escala_id?: string | null
          jornada_id?: string | null
          turno?: 'Diurno' | 'Noturno' | null
          horario_id?: string | null
          vinculo?: 'CLT' | 'Prestador'
          nascimento?: string | null
          parental?: 'Mãe' | 'Pai' | 'Não informado' | null
          filhos?: number | null
          admissao?: string | null
          aval_35_em?: string | null
          aval_35_res?: 'Satisfatório' | 'Com ressalvas' | 'Insatisfatório' | null
          aval_80_em?: string | null
          aval_80_res?: 'Satisfatório' | 'Com ressalvas' | 'Insatisfatório' | null
          decisao_exp?: 'Efetivado' | 'Desligado no prazo' | 'Prorrogado' | null
          aso_ultimo?: string | null
          aso_arquivo?: string | null
          fim_contrato?: string | null
          beneficio_id?: string | null
          termo_assinado?: string | null
          salario_base?: number | null
          dependentes?: number | null
          insalubridade?: '10%' | '20%' | '40%' | null
          telefone?: string | null
          cep?: string | null
          endereco?: string | null
          bairro?: string | null
          cidade?: string | null
          uf?: string | null
          foto_path?: string | null
          meio_transporte?: 'Moto' | 'Carro' | 'Aplicativo' | 'Transporte público' | null
          ativo?: boolean
          desligamento?: string | null
          motivo_saida?: string | null
          aviso_previo?: 'Cumprido' | 'Indenizado' | 'Dispensado' | null
          rescisao_em?: string | null
          criado_em?: string
          atualizado_em?: string
        }
        Relationships: []
      }
      colaborador_dado_sensivel: {
        Row: {
          colaborador_id: string
          empresa_id: string
          cpf: string | null
          tipo_chave_pix: 'CPF' | 'Celular' | 'E-mail' | 'Aleatória' | null
          chave_pix: string | null
          banco: string | null
          agencia: string | null
          conta: string | null
          titular: string | null
          atualizado_em: string
        }
        Insert: {
          colaborador_id: string
          empresa_id: string
          cpf?: string | null
          tipo_chave_pix?: 'CPF' | 'Celular' | 'E-mail' | 'Aleatória' | null
          chave_pix?: string | null
          banco?: string | null
          agencia?: string | null
          conta?: string | null
          titular?: string | null
          atualizado_em?: string
        }
        Update: {
          colaborador_id?: string
          empresa_id?: string
          cpf?: string | null
          tipo_chave_pix?: 'CPF' | 'Celular' | 'E-mail' | 'Aleatória' | null
          chave_pix?: string | null
          banco?: string | null
          agencia?: string | null
          conta?: string | null
          titular?: string | null
          atualizado_em?: string
        }
        Relationships: []
      }
      falta: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          data: string
          colaborador_id: string
          tipo:
            | 'Falta injustificada'
            | 'Atestado médico'
            | 'Falta abonada'
            | 'Atraso'
            | 'Saída antecipada'
            | 'Suspensão'
          dias: number | null
          tempo_perdido: string | null
          atestado: 'Não se aplica' | 'Sim' | 'Não' | null
          descontar: boolean
          perde_dsr: boolean
          notificado: boolean
          precisa_substituicao: boolean
          obs: string | null
          arquivo_local: string | null
          ativo: boolean
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          data: string
          colaborador_id: string
          tipo:
            | 'Falta injustificada'
            | 'Atestado médico'
            | 'Falta abonada'
            | 'Atraso'
            | 'Saída antecipada'
            | 'Suspensão'
          dias?: number | null
          tempo_perdido?: string | null
          atestado?: 'Não se aplica' | 'Sim' | 'Não' | null
          descontar?: boolean
          perde_dsr?: boolean
          notificado?: boolean
          precisa_substituicao?: boolean
          obs?: string | null
          arquivo_local?: string | null
          ativo?: boolean
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          data?: string
          colaborador_id?: string
          tipo?:
            | 'Falta injustificada'
            | 'Atestado médico'
            | 'Falta abonada'
            | 'Atraso'
            | 'Saída antecipada'
            | 'Suspensão'
          dias?: number | null
          tempo_perdido?: string | null
          atestado?: 'Não se aplica' | 'Sim' | 'Não' | null
          descontar?: boolean
          perde_dsr?: boolean
          notificado?: boolean
          precisa_substituicao?: boolean
          obs?: string | null
          arquivo_local?: string | null
          ativo?: boolean
          criado_em?: string
        }
        Relationships: []
      }
      troca_turno: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          data_trocada: string
          folgou_id: string
          assumiu_id: string
          motivo: string | null
          data_devolucao: string | null
          status: 'Devolução pendente' | 'Concluída' | 'Cancelada'
          formalizada: boolean
          autorizado_por: string | null
          obs: string | null
          arquivo_local: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          data_trocada: string
          folgou_id: string
          assumiu_id: string
          motivo?: string | null
          data_devolucao?: string | null
          status?: 'Devolução pendente' | 'Concluída' | 'Cancelada'
          formalizada?: boolean
          autorizado_por?: string | null
          obs?: string | null
          arquivo_local?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          data_trocada?: string
          folgou_id?: string
          assumiu_id?: string
          motivo?: string | null
          data_devolucao?: string | null
          status?: 'Devolução pendente' | 'Concluída' | 'Cancelada'
          formalizada?: boolean
          autorizado_por?: string | null
          obs?: string | null
          arquivo_local?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      ferias_afastamento: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          colaborador_id: string
          tipo:
            | 'Férias'
            | 'Abono pecuniário'
            | 'Licença médica'
            | 'Licença maternidade'
            | 'Licença não remunerada'
            | 'Suspensão de contrato'
          inicio: string
          fim: string | null
          aquisitivo_de: string | null
          aquisitivo_ate: string | null
          status: 'Programada' | 'Em curso' | 'Concluída' | 'Cancelada'
          aviso_em: string | null
          obs: string | null
          arquivo_local: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          colaborador_id: string
          tipo:
            | 'Férias'
            | 'Abono pecuniário'
            | 'Licença médica'
            | 'Licença maternidade'
            | 'Licença não remunerada'
            | 'Suspensão de contrato'
          inicio: string
          fim?: string | null
          aquisitivo_de?: string | null
          aquisitivo_ate?: string | null
          status?: 'Programada' | 'Em curso' | 'Concluída' | 'Cancelada'
          aviso_em?: string | null
          obs?: string | null
          arquivo_local?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          colaborador_id?: string
          tipo?:
            | 'Férias'
            | 'Abono pecuniário'
            | 'Licença médica'
            | 'Licença maternidade'
            | 'Licença não remunerada'
            | 'Suspensão de contrato'
          inicio?: string
          fim?: string | null
          aquisitivo_de?: string | null
          aquisitivo_ate?: string | null
          status?: 'Programada' | 'Em curso' | 'Concluída' | 'Cancelada'
          aviso_em?: string | null
          obs?: string | null
          arquivo_local?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      config_regra: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string | null
          chave: string
          valor: string
          descricao: string | null
          atualizado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id?: string | null
          chave: string
          valor: string
          descricao?: string | null
          atualizado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string | null
          chave?: string
          valor?: string
          descricao?: string | null
          atualizado_em?: string
        }
        Relationships: []
      }
      cat_motivo_ausencia: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          ativo: boolean
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          ativo?: boolean
        }
        Update: {
          id?: string
          empresa_id?: string
          nome?: string
          ativo?: boolean
        }
        Relationships: []
      }
      diaria: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          local_id: string | null
          data: string
          turno: 'Diurno' | 'Noturno' | null
          faltante_id: string | null
          faltante_nome: string | null
          motivo_id: string | null
          atestado: 'Sim' | 'Não' | 'Não se aplica' | null
          cobriu_id: string | null
          cobriu_nome: string | null
          vinculo_cobriu: 'CLT' | 'Prestador' | null
          funcao_exercida: string | null
          valor: number | null
          autorizado_por: string | null
          status: 'Registrado' | 'Enviado à matriz' | 'Pago' | 'Cancelado'
          forma_pagamento: 'PIX' | 'Transferência' | 'Espécie' | null
          recibo_assinado: boolean
          obs: string | null
          criado_por: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          local_id?: string | null
          data: string
          turno?: 'Diurno' | 'Noturno' | null
          faltante_id?: string | null
          faltante_nome?: string | null
          motivo_id?: string | null
          atestado?: 'Sim' | 'Não' | 'Não se aplica' | null
          cobriu_id?: string | null
          cobriu_nome?: string | null
          vinculo_cobriu?: 'CLT' | 'Prestador' | null
          funcao_exercida?: string | null
          valor?: number | null
          autorizado_por?: string | null
          status?: 'Registrado' | 'Enviado à matriz' | 'Pago' | 'Cancelado'
          forma_pagamento?: 'PIX' | 'Transferência' | 'Espécie' | null
          recibo_assinado?: boolean
          obs?: string | null
          criado_por?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          local_id?: string | null
          data?: string
          turno?: 'Diurno' | 'Noturno' | null
          faltante_id?: string | null
          faltante_nome?: string | null
          motivo_id?: string | null
          atestado?: 'Sim' | 'Não' | 'Não se aplica' | null
          cobriu_id?: string | null
          cobriu_nome?: string | null
          vinculo_cobriu?: 'CLT' | 'Prestador' | null
          funcao_exercida?: string | null
          valor?: number | null
          autorizado_por?: string | null
          status?: 'Registrado' | 'Enviado à matriz' | 'Pago' | 'Cancelado'
          forma_pagamento?: 'PIX' | 'Transferência' | 'Espécie' | null
          recibo_assinado?: boolean
          obs?: string | null
          criado_por?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      diaria_beneficiario: {
        Row: {
          diaria_id: string
          empresa_id: string
          nome: string | null
          telefone: string | null
          cpf: string | null
          tipo_chave: string | null
          chave_pix: string | null
          banco: string | null
          agencia: string | null
          conta: string | null
        }
        Insert: {
          diaria_id: string
          empresa_id: string
          nome?: string | null
          telefone?: string | null
          cpf?: string | null
          tipo_chave?: string | null
          chave_pix?: string | null
          banco?: string | null
          agencia?: string | null
          conta?: string | null
        }
        Update: {
          diaria_id?: string
          empresa_id?: string
          nome?: string | null
          telefone?: string | null
          cpf?: string | null
          tipo_chave?: string | null
          chave_pix?: string | null
          banco?: string | null
          agencia?: string | null
          conta?: string | null
        }
        Relationships: []
      }
      advertencia: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          data: string
          colaborador_id: string
          tipo: 'Verbal' | 'Escrita' | 'Suspensão' | null
          motivo: string | null
          descricao: string | null
          testemunha: string | null
          assinada: boolean
          arquivo_local: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          data: string
          colaborador_id: string
          tipo?: 'Verbal' | 'Escrita' | 'Suspensão' | null
          motivo?: string | null
          descricao?: string | null
          testemunha?: string | null
          assinada?: boolean
          arquivo_local?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          data?: string
          colaborador_id?: string
          tipo?: 'Verbal' | 'Escrita' | 'Suspensão' | null
          motivo?: string | null
          descricao?: string | null
          testemunha?: string | null
          assinada?: boolean
          arquivo_local?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      diario_bordo: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          data: string
          tipo: string | null
          titulo: string
          para_quem: string | null
          descricao: string | null
          evidencia: string | null
          resultado: string | null
          criado_por: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          data: string
          tipo?: string | null
          titulo: string
          para_quem?: string | null
          descricao?: string | null
          evidencia?: string | null
          resultado?: string | null
          criado_por?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          data?: string
          tipo?: string | null
          titulo?: string
          para_quem?: string | null
          descricao?: string | null
          evidencia?: string | null
          resultado?: string | null
          criado_por?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      v_vencimento: {
        Row: {
          colaborador_id: string
          empresa_id: string
          unidade_id: string
          nome: string
          item: string
          vence_em: string | null
        }
        Insert: {
          colaborador_id: string
          empresa_id: string
          unidade_id: string
          nome: string
          item: string
          vence_em?: string | null
        }
        Update: {
          colaborador_id?: string
          empresa_id?: string
          unidade_id?: string
          nome?: string
          item?: string
          vence_em?: string | null
        }
        Relationships: []
      }
      ponto_registro_diario: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          colaborador_id: string
          data: string
          nome_relatado: string
          funcao_relatada: string | null
          batidas: { tipo: 'E' | 'S'; hora: string; data: string }[]
          registro_bruto: string
          sem_batida_saida: boolean
          reg_total_relatado: string | null
          saldo_relatado: string | null
          esperado_relatado: string | null
          horas_trabalhadas: number | null
          horas_esperadas: number | null
          saldo_calculado: number | null
          arquivo_origem: string | null
          importado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          colaborador_id: string
          data: string
          nome_relatado: string
          funcao_relatada?: string | null
          batidas?: { tipo: 'E' | 'S'; hora: string; data: string }[]
          registro_bruto: string
          sem_batida_saida?: boolean
          reg_total_relatado?: string | null
          saldo_relatado?: string | null
          esperado_relatado?: string | null
          horas_trabalhadas?: number | null
          horas_esperadas?: number | null
          saldo_calculado?: number | null
          arquivo_origem?: string | null
          importado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          colaborador_id?: string
          data?: string
          nome_relatado?: string
          funcao_relatada?: string | null
          batidas?: { tipo: 'E' | 'S'; hora: string; data: string }[]
          registro_bruto?: string
          sem_batida_saida?: boolean
          reg_total_relatado?: string | null
          saldo_relatado?: string | null
          esperado_relatado?: string | null
          horas_trabalhadas?: number | null
          horas_esperadas?: number | null
          saldo_calculado?: number | null
          arquivo_origem?: string | null
          importado_em?: string
        }
        Relationships: []
      }
      ponto_competencia: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          colaborador_id: string
          competencia: string
          regime: 'Plantão' | 'Comercial' | 'Misto' | null
          horas_trabalhadas: string | null
          saldo_sistema: string | null
          saldo_conferido: string | null
          divergencia: string | null
          obs: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          colaborador_id: string
          competencia: string
          regime?: 'Plantão' | 'Comercial' | 'Misto' | null
          horas_trabalhadas?: string | null
          saldo_sistema?: string | null
          saldo_conferido?: string | null
          obs?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          colaborador_id?: string
          competencia?: string
          regime?: 'Plantão' | 'Comercial' | 'Misto' | null
          horas_trabalhadas?: string | null
          saldo_sistema?: string | null
          saldo_conferido?: string | null
          obs?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      envio_fopag: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          competencia: string
          status: 'Em preparação' | 'Enviado' | 'Confirmado pela matriz' | 'Devolvido para ajuste'
          data_envio: string | null
          enviado_por: string | null
          destinatario: string | null
          obs: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          competencia: string
          status?: 'Em preparação' | 'Enviado' | 'Confirmado pela matriz' | 'Devolvido para ajuste'
          data_envio?: string | null
          enviado_por?: string | null
          destinatario?: string | null
          obs?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          competencia?: string
          status?: 'Em preparação' | 'Enviado' | 'Confirmado pela matriz' | 'Devolvido para ajuste'
          data_envio?: string | null
          enviado_por?: string | null
          destinatario?: string | null
          obs?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      pendencia_pagamento: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          competencia: string
          colaborador_id: string | null
          colaborador_nome: string | null
          vinculo: 'CLT' | 'Prestador' | null
          motivo: string | null
          referencia: string | null
          qtd: number | null
          valor_unit: number | null
          valor_total: number | null
          status: 'Em aberto' | 'Aguardando valor' | 'Enviado à matriz' | 'Pago'
          dados_pagamento: string | null
          obs: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          competencia: string
          colaborador_id?: string | null
          colaborador_nome?: string | null
          vinculo?: 'CLT' | 'Prestador' | null
          motivo?: string | null
          referencia?: string | null
          qtd?: number | null
          valor_unit?: number | null
          status?: 'Em aberto' | 'Aguardando valor' | 'Enviado à matriz' | 'Pago'
          dados_pagamento?: string | null
          obs?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          competencia?: string
          colaborador_id?: string | null
          colaborador_nome?: string | null
          vinculo?: 'CLT' | 'Prestador' | null
          motivo?: string | null
          referencia?: string | null
          qtd?: number | null
          valor_unit?: number | null
          status?: 'Em aberto' | 'Aguardando valor' | 'Enviado à matriz' | 'Pago'
          dados_pagamento?: string | null
          obs?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      item_estoque: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          nome: string
          categoria: string | null
          unidade_medida: string | null
          qtd_atual: number
          minimo: number
          local: string | null
          obs: string | null
          ativo: boolean
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          nome: string
          categoria?: string | null
          unidade_medida?: string | null
          qtd_atual?: number
          minimo?: number
          local?: string | null
          obs?: string | null
          ativo?: boolean
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          nome?: string
          categoria?: string | null
          unidade_medida?: string | null
          qtd_atual?: number
          minimo?: number
          local?: string | null
          obs?: string | null
          ativo?: boolean
        }
        Relationships: []
      }
      produto: {
        Row: {
          id: string
          empresa_id: string
          codigo: string | null
          nome: string
          categoria: string | null
          categoria_id: string | null
          unidade_medida: string | null
          unidade_medida_id: string | null
          ativo: boolean
        }
        Insert: {
          id?: string
          empresa_id: string
          codigo?: string | null
          nome: string
          categoria?: string | null
          categoria_id?: string | null
          unidade_medida?: string | null
          unidade_medida_id?: string | null
          ativo?: boolean
        }
        Update: {
          id?: string
          empresa_id?: string
          codigo?: string | null
          nome?: string
          categoria?: string | null
          categoria_id?: string | null
          unidade_medida?: string | null
          unidade_medida_id?: string | null
          ativo?: boolean
        }
        Relationships: []
      }
      cat_categoria_produto: {
        Row: { id: string; empresa_id: string; nome: string; ativo: boolean }
        Insert: { id?: string; empresa_id: string; nome: string; ativo?: boolean }
        Update: { id?: string; empresa_id?: string; nome?: string; ativo?: boolean }
        Relationships: []
      }
      cat_unidade_medida: {
        Row: { id: string; empresa_id: string; nome: string; sigla: string; ativo: boolean }
        Insert: { id?: string; empresa_id: string; nome: string; sigla: string; ativo?: boolean }
        Update: { id?: string; empresa_id?: string; nome?: string; sigla?: string; ativo?: boolean }
        Relationships: []
      }
      cat_produto_embalagem: {
        Row: {
          id: string
          empresa_id: string
          produto_id: string
          nome: string
          qtd_por_embalagem: number
          ativo: boolean
        }
        Insert: {
          id?: string
          empresa_id: string
          produto_id: string
          nome: string
          qtd_por_embalagem: number
          ativo?: boolean
        }
        Update: {
          id?: string
          empresa_id?: string
          produto_id?: string
          nome?: string
          qtd_por_embalagem?: number
          ativo?: boolean
        }
        Relationships: []
      }
      movimento_estoque: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          produto_id: string
          data: string
          tipo: 'Entrada' | 'Saída' | 'Ajuste' | 'Perda' | 'Transferência'
          qtd: number
          local: string | null
          responsavel: string | null
          setor: string | null
          origem: string | null
          origem_id: string | null
          obs: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          produto_id: string
          data: string
          tipo: 'Entrada' | 'Saída' | 'Ajuste' | 'Perda' | 'Transferência'
          qtd: number
          local?: string | null
          responsavel?: string | null
          setor?: string | null
          origem?: string | null
          origem_id?: string | null
          obs?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          produto_id?: string
          data?: string
          tipo?: 'Entrada' | 'Saída' | 'Ajuste' | 'Perda' | 'Transferência'
          qtd?: number
          local?: string | null
          responsavel?: string | null
          setor?: string | null
          origem?: string | null
          origem_id?: string | null
          obs?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      contagem: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          data: string
          local: string | null
          responsavel: string | null
          status: 'Em andamento' | 'Fechada' | 'Cancelada'
          fechada_em: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          data: string
          local?: string | null
          responsavel?: string | null
          status?: 'Em andamento' | 'Fechada' | 'Cancelada'
          fechada_em?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          data?: string
          local?: string | null
          responsavel?: string | null
          status?: 'Em andamento' | 'Fechada' | 'Cancelada'
          fechada_em?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      contagem_item: {
        Row: {
          id: string
          contagem_id: string
          produto_id: string
          qtd_sistema: number | null
          qtd_contada: number | null
          diferenca: number | null
        }
        Insert: {
          id?: string
          contagem_id: string
          produto_id: string
          qtd_sistema?: number | null
          qtd_contada?: number | null
        }
        Update: {
          id?: string
          contagem_id?: string
          produto_id?: string
          qtd_sistema?: number | null
          qtd_contada?: number | null
        }
        Relationships: []
      }
      requisicao: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          data: string
          setor: string | null
          solicitante_id: string | null
          produto_id: string | null
          item_nome: string | null
          qtd_pedida: number
          urgencia: 'Normal' | 'Para hoje' | 'Urgente' | null
          status: 'Solicitada' | 'Atendida' | 'Atendida em parte' | 'Negada'
          qtd_entregue: number | null
          entregue_por_id: string | null
          obs: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          data: string
          setor?: string | null
          solicitante_id?: string | null
          produto_id?: string | null
          item_nome?: string | null
          qtd_pedida: number
          urgencia?: 'Normal' | 'Para hoje' | 'Urgente' | null
          status?: 'Solicitada' | 'Atendida' | 'Atendida em parte' | 'Negada'
          qtd_entregue?: number | null
          entregue_por_id?: string | null
          obs?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          data?: string
          setor?: string | null
          solicitante_id?: string | null
          produto_id?: string | null
          item_nome?: string | null
          qtd_pedida?: number
          urgencia?: 'Normal' | 'Para hoje' | 'Urgente' | null
          status?: 'Solicitada' | 'Atendida' | 'Atendida em parte' | 'Negada'
          qtd_entregue?: number | null
          entregue_por_id?: string | null
          obs?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      v_saldo_produto: {
        Row: {
          unidade_id: string
          produto_id: string
          nome: string
          unidade_medida: string | null
          saldo: number | null
        }
        Insert: {
          unidade_id: string
          produto_id: string
          nome: string
          unidade_medida?: string | null
          saldo?: number | null
        }
        Update: {
          unidade_id?: string
          produto_id?: string
          nome?: string
          unidade_medida?: string | null
          saldo?: number | null
        }
        Relationships: []
      }
      cat_categoria_custo: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          tipo: 'Fixo' | 'Variável' | null
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          tipo?: 'Fixo' | 'Variável' | null
        }
        Update: {
          id?: string
          empresa_id?: string
          nome?: string
          tipo?: 'Fixo' | 'Variável' | null
        }
        Relationships: []
      }
      custo_lancamento: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          competencia: string
          categoria_id: string | null
          tipo: 'Fixo' | 'Variável' | null
          descricao: string
          valor: number
          recorrente: boolean
          origem: string | null
          origem_id: string | null
          obs: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          competencia: string
          categoria_id?: string | null
          tipo?: 'Fixo' | 'Variável' | null
          descricao: string
          valor: number
          recorrente?: boolean
          origem?: string | null
          origem_id?: string | null
          obs?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          competencia?: string
          categoria_id?: string | null
          tipo?: 'Fixo' | 'Variável' | null
          descricao?: string
          valor?: number
          recorrente?: boolean
          origem?: string | null
          origem_id?: string | null
          obs?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      nota_fiscal: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          chave_acesso: string | null
          numero: string | null
          serie: string | null
          emitente_cnpj: string | null
          emitente_nome: string | null
          data_emissao: string | null
          valor_total: number | null
          origem_arquivo: 'xml' | 'pdf' | 'foto' | 'manual' | null
          status: 'Pendente conferência' | 'Conferida' | 'Rejeitada'
          conferida_por: string | null
          conferida_em: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          chave_acesso?: string | null
          numero?: string | null
          serie?: string | null
          emitente_cnpj?: string | null
          emitente_nome?: string | null
          data_emissao?: string | null
          valor_total?: number | null
          origem_arquivo?: 'xml' | 'pdf' | 'foto' | 'manual' | null
          status?: 'Pendente conferência' | 'Conferida' | 'Rejeitada'
          conferida_por?: string | null
          conferida_em?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          chave_acesso?: string | null
          numero?: string | null
          serie?: string | null
          emitente_cnpj?: string | null
          emitente_nome?: string | null
          data_emissao?: string | null
          valor_total?: number | null
          origem_arquivo?: 'xml' | 'pdf' | 'foto' | 'manual' | null
          status?: 'Pendente conferência' | 'Conferida' | 'Rejeitada'
          conferida_por?: string | null
          conferida_em?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      nota_item: {
        Row: {
          id: string
          nota_id: string
          produto_id: string | null
          codigo_fornecedor: string | null
          descricao: string
          ncm: string | null
          unidade_medida: string | null
          qtd: number | null
          valor_unit: number | null
          valor_total: number | null
        }
        Insert: {
          id?: string
          nota_id: string
          produto_id?: string | null
          codigo_fornecedor?: string | null
          descricao: string
          ncm?: string | null
          unidade_medida?: string | null
          qtd?: number | null
          valor_unit?: number | null
          valor_total?: number | null
        }
        Update: {
          id?: string
          nota_id?: string
          produto_id?: string | null
          codigo_fornecedor?: string | null
          descricao?: string
          ncm?: string | null
          unidade_medida?: string | null
          qtd?: number | null
          valor_unit?: number | null
          valor_total?: number | null
        }
        Relationships: []
      }
      anexo: {
        Row: {
          id: string
          empresa_id: string
          entidade: string
          entidade_id: string
          nome_arquivo: string
          storage_path: string
          mime: string | null
          tamanho_bytes: number | null
          enviado_por: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          entidade: string
          entidade_id: string
          nome_arquivo: string
          storage_path: string
          mime?: string | null
          tamanho_bytes?: number | null
          enviado_por?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          entidade?: string
          entidade_id?: string
          nome_arquivo?: string
          storage_path?: string
          mime?: string | null
          tamanho_bytes?: number | null
          enviado_por?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      v_custo_mes: {
        Row: {
          unidade_id: string
          competencia: string
          custo_fixo: number | null
          custo_variavel: number | null
          custo_total: number | null
        }
        Insert: {
          unidade_id: string
          competencia: string
          custo_fixo?: number | null
          custo_variavel?: number | null
          custo_total?: number | null
        }
        Update: {
          unidade_id?: string
          competencia?: string
          custo_fixo?: number | null
          custo_variavel?: number | null
          custo_total?: number | null
        }
        Relationships: []
      }
      v_absenteismo_mes: {
        Row: {
          unidade_id: string
          competencia: string
          faltas_injustificadas: number | null
          atestados: number | null
          atrasos: number | null
          dias_perdidos: number | null
        }
        Insert: {
          unidade_id: string
          competencia: string
          faltas_injustificadas?: number | null
          atestados?: number | null
          atrasos?: number | null
          dias_perdidos?: number | null
        }
        Update: {
          unidade_id?: string
          competencia?: string
          faltas_injustificadas?: number | null
          atestados?: number | null
          atrasos?: number | null
          dias_perdidos?: number | null
        }
        Relationships: []
      }
      pedido_compra: {
        Row: {
          id: string
          empresa_id: string
          unidade_id: string
          codigo_af: string
          numero_pedido: string | null
          titulo: string | null
          pedido_por: string | null
          aprovado_por: string | null
          gerado_em: string | null
          fornecedor: string | null
          nota_fiscal: string | null
          status: 'Pendente' | 'Recebido' | 'Conferido' | 'Cancelado'
          obs: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          empresa_id: string
          unidade_id: string
          codigo_af: string
          numero_pedido?: string | null
          titulo?: string | null
          pedido_por?: string | null
          aprovado_por?: string | null
          gerado_em?: string | null
          fornecedor?: string | null
          nota_fiscal?: string | null
          status?: 'Pendente' | 'Recebido' | 'Conferido' | 'Cancelado'
          obs?: string | null
          criado_em?: string
        }
        Update: {
          id?: string
          empresa_id?: string
          unidade_id?: string
          codigo_af?: string
          numero_pedido?: string | null
          titulo?: string | null
          pedido_por?: string | null
          aprovado_por?: string | null
          gerado_em?: string | null
          fornecedor?: string | null
          nota_fiscal?: string | null
          status?: 'Pendente' | 'Recebido' | 'Conferido' | 'Cancelado'
          obs?: string | null
          criado_em?: string
        }
        Relationships: []
      }
      pedido_compra_item: {
        Row: {
          id: string
          pedido_id: string
          produto_id: string | null
          produto_nome: string
          cardapio_pedia: string | null
          qtd_pedida: number
          unidade_medida: string | null
        }
        Insert: {
          id?: string
          pedido_id: string
          produto_id?: string | null
          produto_nome: string
          cardapio_pedia?: string | null
          qtd_pedida: number
          unidade_medida?: string | null
        }
        Update: {
          id?: string
          pedido_id?: string
          produto_id?: string | null
          produto_nome?: string
          cardapio_pedia?: string | null
          qtd_pedida?: number
          unidade_medida?: string | null
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
