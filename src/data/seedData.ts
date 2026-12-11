import { SeiState, UnidadeId } from '../types/sei';

export const UNIDADES_FICTICIAS: { id: UnidadeId; nome: string }[] = [
  { id: 'TESTE-ADMIN', nome: 'TESTE-ADMIN — Coordenação Administrativa (Fictícia)' },
  { id: 'TESTE-RH', nome: 'TESTE-RH — Gestão de Pessoas (Fictícia)' },
  { id: 'TESTE-FIN', nome: 'TESTE-FIN — Finanças e Contratos (Fictícia)' },
  { id: 'TESTE-JUR', nome: 'TESTE-JUR — Assessoria Jurídica (Fictícia)' },
];

export const USUARIOS_FICTICIOS = [
  { login: 'servidor.treino', nome: 'Servidor(a) de Treinamento', cargo: 'Analista Administrativo (Fictício)' },
  { login: 'gestor.unidade', nome: 'Gestor(a) da Unidade', cargo: 'Coordenador(a) de Unidade (Fictício)' },
];

export const TIPOS_PROCESSO = [
  'Pessoal: Férias e Afastamentos',
  'Compras: Aquisição de Material',
  'Financeiro: Pagamento de Fatura',
  'Jurídico: Análise de Minuta',
  'Administrativo: Solicitação Geral',
  'Sindicância / Processo Disciplinar (Treino)',
  'Tecnologia: Suporte e Sistemas',
];

export const TIPOS_DOCUMENTO = [
  'Despacho',
  'Ofício',
  'Memorando',
  'Nota Técnica',
  'Parecer',
  'Requerimento',
  'Certidão',
  'Relatório',
];

export const HIPOTESES_LEGAIS = [
  'Informação Pessoal (Art. 31 da Lei nº 12.527/2011 - Simulação)',
  'Documento Preparatório (Art. 7º, § 3º da Lei nº 12.527/2011 - Simulação)',
  'Sigilo Fiscal / Bancário (Simulação Educacional)',
  'Investigação / Apuração Disciplinar em Curso (Simulação)',
];

function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function fmtDateTimeOffset(days: number, time = '09:30'): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy} ${time}`;
}

export function createInitialSeedState(): SeiState {
  const hoje = offsetDate(0);
  const em2Dias = offsetDate(2);
  const ha3Dias = offsetDate(-3);
  const em1Dia = offsetDate(1);
  const ha1Dia = offsetDate(-1);

  return {
    usuarioLogado: null,
    orgao: 'ORGAO-TREINO',
    autenticado2FA: false,
    unidadeAtual: 'TESTE-ADMIN',
    modoDicas: true,

    marcadores: [
      {
        id: 'marc-1',
        nome: 'Urgente',
        cor: '#DC2626',
        descricao: 'Processos prioritários com risco de vencimento imediato.',
        unidade: 'TESTE-ADMIN',
      },
      {
        id: 'marc-2',
        nome: 'Em Análise',
        cor: '#2563EB',
        descricao: 'Processos em instrução técnica na unidade.',
        unidade: 'TESTE-ADMIN',
      },
      {
        id: 'marc-3',
        nome: 'Aguardando Assinatura',
        cor: '#D97706',
        descricao: 'Minutas prontas aguardando assinatura da chefia.',
        unidade: 'TESTE-ADMIN',
      },
      {
        id: 'marc-4',
        nome: 'Conferido',
        cor: '#16A34A',
        descricao: 'Documentação conferida e apta para tramitação.',
        unidade: 'TESTE-ADMIN',
      },
    ],

    pontosControle: [
      {
        id: 'pc-1',
        nome: 'Triagem Inicial',
        cor: '#0EA5E9',
        descricao: 'Recebimento e conferência inicial do processo.',
        unidade: 'TESTE-ADMIN',
      },
      {
        id: 'pc-2',
        nome: 'Análise Técnica',
        cor: '#8B5CF6',
        descricao: 'Elaboração de despacho ou nota técnica.',
        unidade: 'TESTE-ADMIN',
      },
      {
        id: 'pc-3',
        nome: 'Aprovação da Chefia',
        cor: '#F59E0B',
        descricao: 'Revisão e assinatura pelo gestor da unidade.',
        unidade: 'TESTE-ADMIN',
      },
      {
        id: 'pc-4',
        nome: 'Pronto para Arquivamento',
        cor: '#10B981',
        descricao: 'Demanda atendida, aguardando conclusão na unidade.',
        unidade: 'TESTE-ADMIN',
      },
    ],

    contatos: [
      {
        id: 'cont-1',
        nome: 'Maria Silva (Fictícia)',
        sigla: 'MS',
        tipo: 'Pessoa Fisica',
        email: 'maria.silva@exemplo-treino.invalid',
        telefone: '(00) 90000-0001',
        cidadeUf: 'Brasília/DF',
        cargo: 'Servidora Fictícia',
      },
      {
        id: 'cont-2',
        nome: 'Empresa Alpha Treino Ltda',
        sigla: 'ALPHA',
        tipo: 'Pessoa Juridica',
        email: 'contato@alpha-treino.invalid',
        telefone: '(00) 90000-0002',
        cidadeUf: 'São Paulo/SP',
      },
      {
        id: 'cont-3',
        nome: 'Fornecedor Beta S/A',
        sigla: 'BETA',
        tipo: 'Pessoa Juridica',
        email: 'faturamento@beta-treino.invalid',
        telefone: '(00) 90000-0003',
        cidadeUf: 'Belo Horizonte/MG',
      },
      {
        id: 'cont-4',
        nome: 'João Pereira (Fictício)',
        sigla: 'JP',
        tipo: 'Pessoa Fisica',
        email: 'joao.pereira@exemplo-treino.invalid',
        telefone: '(00) 90000-0004',
        cidadeUf: 'Recife/PE',
        cargo: 'Consultor Fictício',
      },
      {
        id: 'cont-5',
        nome: 'Coordenação Simulada de Contratos',
        sigla: 'CSC-SIM',
        tipo: 'Orgao Publico (Ficticio)',
        email: 'contratos@orgao-treino.invalid',
        telefone: '(00) 90000-0005',
        cidadeUf: 'Brasília/DF',
      },
    ],

    grupos: [
      {
        id: 'grp-1',
        nome: 'Todas as Unidades de Apoio',
        categoria: 'Envio',
        membros: ['TESTE-RH', 'TESTE-FIN', 'TESTE-JUR'],
        unidade: 'TESTE-ADMIN',
      },
      {
        id: 'grp-2',
        nome: 'Lista de Fornecedores Fictícios',
        categoria: 'Contatos',
        membros: ['Empresa Alpha Treino Ltda', 'Fornecedor Beta S/A'],
        unidade: 'TESTE-ADMIN',
      },
      {
        id: 'grp-3',
        nome: 'Notificações Administrativas',
        categoria: 'E-mail',
        membros: ['maria.silva@exemplo-treino.invalid', 'contato@alpha-treino.invalid'],
        unidade: 'TESTE-ADMIN',
      },
    ],

    textosPadrao: [
      {
        id: 'tp-1',
        nome: 'Despacho de Encaminhamento Padrão',
        descricao: 'Modelo padrão para tramitação entre unidades.',
        unidade: 'TESTE-ADMIN',
        conteudoHtml:
          '<p><strong>DESPACHO DE ENCAMINHAMENTO</strong></p><p>1. Trata-se do processo em epígrafe referente ao assunto especificado nos autos.</p><p>2. Após análise preliminar nesta unidade, encaminham-se os autos à unidade destinatária para conhecimento, manifestação técnica e demais providências cabíveis.</p><p>Atenciosamente,</p>',
      },
      {
        id: 'tp-2',
        nome: 'Despacho de Ciência e Arquivamento',
        descricao: 'Utilizado para registrar ciência e concluir o processo na unidade.',
        unidade: 'TESTE-ADMIN',
        conteudoHtml:
          '<p><strong>DESPACHO DE CIÊNCIA</strong></p><p>1. Ciente das informações constantes nos documentos anexados ao presente processo.</p><p>2. Não havendo novas pendências no âmbito desta unidade, conclua-se o feito nesta unidade.</p>',
      },
      {
        id: 'tp-3',
        nome: 'Ofício de Solicitação de Informações',
        descricao: 'Modelo para requisição de esclarecimentos a áreas ou interessados.',
        unidade: 'TESTE-ADMIN',
        conteudoHtml:
          '<p><strong>OFÍCIO DE SOLICITAÇÃO (MODELO EDUCATIVO)</strong></p><p>Prezado(a) Senhor(a),</p><p>Solicitamos a apresentação das informações complementares referentes ao objeto do presente processo eletrônico no prazo indicado, a fim de subsidiar a instrução regular dos autos.</p><p>Respeitosamente,</p>',
      },
    ],

    baseConhecimento: [
      {
        id: 'bc-1',
        tipoProcesso: 'Pessoal: Férias e Afastamentos',
        titulo: 'Instrução Básica de Requerimento de Férias',
        orientacoes:
          '1. Verificar se o Requerimento está assinado pelo servidor interessado.\n2. Conferir saldo de dias na unidade TESTE-RH.\n3. Emitir Despacho de concordância da chefia imediata antes de devolver ao RH.',
        documentosSugeridos: ['Requerimento', 'Despacho', 'Certidão'],
        atualizadoEm: fmtDateTimeOffset(-10, '14:00'),
      },
      {
        id: 'bc-2',
        tipoProcesso: 'Compras: Aquisição de Material',
        titulo: 'Fluxo de Aquisição de Bens de Consumo (Treino)',
        orientacoes:
          '1. Autuar com Documento de Formalização da Demanda.\n2. Anexar pesquisa de preços (Documento Externo em PDF).\n3. Encaminhar para TESTE-FIN para verificação orçamentária e depois à TESTE-JUR para análise de minuta.',
        documentosSugeridos: ['Nota Técnica', 'Despacho', 'Ofício'],
        atualizadoEm: fmtDateTimeOffset(-5, '10:15'),
      },
      {
        id: 'bc-3',
        tipoProcesso: 'Financeiro: Pagamento de Fatura',
        titulo: 'Conferência e Ateste de Nota Fiscal',
        orientacoes:
          '1. Receber nota fiscal como Documento Externo.\n2. Realizar o ateste mediante Despacho assinado.\n3. Tramitar com prioridade à unidade TESTE-FIN observando o prazo de vencimento.',
        documentosSugeridos: ['Despacho', 'Certidão'],
        atualizadoEm: fmtDateTimeOffset(-2, '16:40'),
      },
    ],

    processos: [
      // 1. PROCESSO NOVO NÃO ACESSADO (Número vermelho em Recebidos)
      {
        id: 'proc-1',
        nup: '99990.000001/2026-01',
        tipo: 'Pessoal: Férias e Afastamentos',
        especificacao: 'Solicitação de alteração de período de férias — Maria Silva',
        interessados: ['Maria Silva (Fictícia)'],
        observacao: 'Processo enviado pela gestão de pessoas para manifestação da chefia.',
        nivelAcesso: 'Publico',
        dataAutuacao: offsetDate(-1),
        unidadeGeradora: 'TESTE-RH',
        unidadesAbertas: ['TESTE-ADMIN', 'TESTE-RH'],
        colunaPorUnidade: {
          'TESTE-ADMIN': 'recebidos',
          'TESTE-RH': 'gerados',
        },
        visualizadoPorUnidade: {
          'TESTE-ADMIN': false, // VERMELHO! Não acessado ainda
          'TESTE-RH': true,
        },
        atribuidoPorUnidade: {},
        marcadorPorUnidade: {},
        pontoControlePorUnidade: {
          'TESTE-ADMIN': 'pc-1',
        },
        anotacaoPorUnidade: {},
        prazoPorUnidade: {},
        alertaNovidadeDocumento: true,
        status: 'aberto',
        processosRelacionados: [],
        cienciaProcessoPor: [],
        comentarios: [],
        documentos: [
          {
            id: 'doc-1-1',
            numeroSei: '0000001',
            tipo: 'Requerimento',
            titulo: 'Requerimento de Alteração de Férias',
            externo: false,
            dataDocumento: offsetDate(-1),
            unidadeGeradora: 'TESTE-RH',
            autor: 'servidor.treino',
            conteudoHtml:
              '<p><strong>REQUERIMENTO DE FÉRIAS (DADOS FICTÍCIOS)</strong></p><p>Eu, <strong>Maria Silva (Fictícia)</strong>, solicito a alteração do 2º período de férias regulamentares do mês de julho para o mês de setembro do corrente ano, para fins de treinamento no simulador SEI.</p><p>Submeto à apreciação da chefia imediata na unidade <strong>TESTE-ADMIN</strong>.</p>',
            nivelAcesso: 'Publico',
            assinado: true,
            assinaturas: [
              {
                id: 'ass-1',
                usuario: 'servidor.treino',
                nomeExibicao: 'Servidor(a) de Treinamento',
                cargo: 'Analista Administrativo (Fictício)',
                unidade: 'TESTE-RH',
                dataHora: fmtDateTimeOffset(-1, '11:20'),
                tipo: 'Eletronica (Senha)',
              },
            ],
            cienciaRegistradaPor: [],
            ordem: 1,
          },
          {
            id: 'doc-1-2',
            numeroSei: '0000002',
            tipo: 'Despacho',
            titulo: 'Encaminhamento para anuência da unidade',
            externo: false,
            dataDocumento: offsetDate(-1),
            unidadeGeradora: 'TESTE-RH',
            autor: 'gestor.unidade',
            conteudoHtml:
              '<p><strong>DESPACHO TESTE-RH</strong></p><p>Encaminha-se à unidade <strong>TESTE-ADMIN</strong> para manifestação quanto à conveniência administrativa da alteração solicitada.</p>',
            nivelAcesso: 'Publico',
            assinado: true,
            assinaturas: [
              {
                id: 'ass-2',
                usuario: 'gestor.unidade',
                nomeExibicao: 'Gestor(a) da Unidade',
                cargo: 'Coordenador(a) de Unidade (Fictício)',
                unidade: 'TESTE-RH',
                dataHora: fmtDateTimeOffset(-1, '14:05'),
                tipo: 'Eletronica (Senha)',
              },
            ],
            cienciaRegistradaPor: [],
            ordem: 2,
          },
        ],
        andamentos: [
          {
            id: 'and-1-1',
            dataHora: fmtDateTimeOffset(-1, '11:15'),
            unidade: 'TESTE-RH',
            usuario: 'servidor.treino',
            descricao: 'Processo autuado na unidade TESTE-RH.',
            tipo: 'criacao',
          },
          {
            id: 'and-1-2',
            dataHora: fmtDateTimeOffset(-1, '11:20'),
            unidade: 'TESTE-RH',
            usuario: 'servidor.treino',
            descricao: 'Documento Requerimento (0000001) assinado eletronicamente.',
            tipo: 'assinatura',
          },
          {
            id: 'and-1-3',
            dataHora: fmtDateTimeOffset(-1, '14:10'),
            unidade: 'TESTE-RH',
            usuario: 'gestor.unidade',
            descricao: 'Processo remetido pela unidade TESTE-RH para TESTE-ADMIN.',
            tipo: 'envio',
          },
        ],
      },

      // 2. PROCESSO COM PRAZO A VENCER (Relógio Amarelo)
      {
        id: 'proc-2',
        nup: '99990.000002/2026-02',
        tipo: 'Compras: Aquisição de Material',
        especificacao: 'Aquisição de equipamentos de informática para sala de aula',
        interessados: ['Empresa Alpha Treino Ltda'],
        observacao: 'Conferir mapa comparativo de preços antes de enviar ao financeiro.',
        nivelAcesso: 'Publico',
        dataAutuacao: offsetDate(-4),
        unidadeGeradora: 'TESTE-ADMIN',
        unidadesAbertas: ['TESTE-ADMIN'],
        colunaPorUnidade: {
          'TESTE-ADMIN': 'gerados',
        },
        visualizadoPorUnidade: {
          'TESTE-ADMIN': true,
        },
        atribuidoPorUnidade: {
          'TESTE-ADMIN': 'servidor.treino',
        },
        marcadorPorUnidade: {
          'TESTE-ADMIN': 'marc-2',
        },
        pontoControlePorUnidade: {
          'TESTE-ADMIN': 'pc-2',
        },
        anotacaoPorUnidade: {
          'TESTE-ADMIN': {
            texto: 'Verificar anexo de cotação antes de assinar a Nota Técnica.',
            prioridade: 'normal',
            autor: 'servidor.treino',
            unidade: 'TESTE-ADMIN',
            dataHora: fmtDateTimeOffset(-2, '10:00'),
          },
        },
        prazoPorUnidade: {
          'TESTE-ADMIN': {
            dataLimite: em2Dias,
            descricao: 'Concluir Nota Técnica e enviar para reserva orçamentária',
            concluido: false,
            responsavel: 'servidor.treino',
          },
        },
        alertaNovidadeDocumento: true,
        status: 'aberto',
        processosRelacionados: [],
        cienciaProcessoPor: [],
        comentarios: [
          {
            id: 'com-2-1',
            autor: 'gestor.unidade',
            unidade: 'TESTE-ADMIN',
            dataHora: fmtDateTimeOffset(-1, '16:20'),
            texto: 'Favor priorizar a revisão da minuta da Nota Técnica até o fim do prazo.',
          },
        ],
        documentos: [
          {
            id: 'doc-2-1',
            numeroSei: '0000003',
            tipo: 'Documento Externo',
            titulo: 'Proposta Comercial — Empresa Alpha (Simulação)',
            numeroArvore: '01/2026',
            externo: true,
            nomeArquivoExterno: 'proposta_alpha_ficticia.pdf',
            formatoExterno: 'PDF',
            dataDocumento: offsetDate(-4),
            unidadeGeradora: 'TESTE-ADMIN',
            autor: 'servidor.treino',
            conteudoHtml:
              '<p><strong>DOCUMENTO EXTERNO SIMULADO (PDF)</strong></p><p>Arquivo anexado: <code>proposta_alpha_ficticia.pdf</code></p><p>Resumo fictício: Cotação de 10 estações de trabalho para laboratório educacional — Valor total simulado: R$ 35.000,00.</p>',
            nivelAcesso: 'Publico',
            assinado: false,
            assinaturas: [],
            cienciaRegistradaPor: [],
            ordem: 1,
          },
          {
            id: 'doc-2-2',
            numeroSei: '0000004',
            tipo: 'Nota Técnica',
            titulo: 'Análise de Compatibilidade Técnica (Minuta)',
            externo: false,
            dataDocumento: offsetDate(-2),
            unidadeGeradora: 'TESTE-ADMIN',
            autor: 'servidor.treino',
            conteudoHtml:
              '<p><strong>NOTA TÉCNICA Nº 02/2026-TESTE-ADMIN (RASCUNHO)</strong></p><p>1. A presente Nota Técnica analisa as especificações apresentadas na proposta comercial SEI nº 0000003.</p><p>2. Conclui-se preliminarmente pela adequação técnica dos itens para o ambiente educacional.</p>',
            nivelAcesso: 'Publico',
            assinado: false, // Rascunho para treino de assinatura!
            assinaturas: [],
            cienciaRegistradaPor: [],
            ordem: 2,
          },
        ],
        andamentos: [
          {
            id: 'and-2-1',
            dataHora: fmtDateTimeOffset(-4, '09:00'),
            unidade: 'TESTE-ADMIN',
            usuario: 'servidor.treino',
            descricao: 'Processo gerado na unidade TESTE-ADMIN.',
            tipo: 'criacao',
          },
          {
            id: 'and-2-2',
            dataHora: fmtDateTimeOffset(-2, '15:30'),
            unidade: 'TESTE-ADMIN',
            usuario: 'servidor.treino',
            descricao: 'Prazo definido para ' + em2Dias + '.',
            tipo: 'prazo',
          },
        ],
      },

      // 3. PROCESSO ATRASADO (Relógio Vermelho + Post-it Vermelho)
      {
        id: 'proc-3',
        nup: '99990.000003/2026-03',
        tipo: 'Financeiro: Pagamento de Fatura',
        especificacao: 'Ateste de Nota Fiscal nº 4589 — Serviços de Manutenção',
        interessados: ['Fornecedor Beta S/A'],
        observacao: 'Prazo vencido! Regularizar ateste e tramitar para TESTE-FIN.',
        nivelAcesso: 'Restrito',
        hipoteseLegal: 'Documento Preparatório (Art. 7º, § 3º da Lei nº 12.527/2011 - Simulação)',
        dataAutuacao: offsetDate(-8),
        unidadeGeradora: 'TESTE-FIN',
        unidadesAbertas: ['TESTE-ADMIN', 'TESTE-FIN'],
        colunaPorUnidade: {
          'TESTE-ADMIN': 'recebidos',
          'TESTE-FIN': 'gerados',
        },
        visualizadoPorUnidade: {
          'TESTE-ADMIN': true,
          'TESTE-FIN': true,
        },
        atribuidoPorUnidade: {
          'TESTE-ADMIN': 'gestor.unidade',
        },
        marcadorPorUnidade: {
          'TESTE-ADMIN': 'marc-1',
        },
        pontoControlePorUnidade: {
          'TESTE-ADMIN': 'pc-3',
        },
        anotacaoPorUnidade: {
          'TESTE-ADMIN': {
            texto: 'URGENTE: Fatura vencida há 3 dias. Conferir ateste imediatamente!',
            prioridade: 'alta',
            autor: 'gestor.unidade',
            unidade: 'TESTE-ADMIN',
            dataHora: fmtDateTimeOffset(-1, '08:15'),
          },
        },
        prazoPorUnidade: {
          'TESTE-ADMIN': {
            dataLimite: ha3Dias,
            descricao: 'Ateste da Nota Fiscal nº 4589',
            concluido: false,
            responsavel: 'gestor.unidade',
          },
        },
        status: 'aberto',
        processosRelacionados: ['99990.000002/2026-02'],
        cienciaProcessoPor: ['servidor.treino'],
        comentarios: [],
        documentos: [
          {
            id: 'doc-3-1',
            numeroSei: '0000005',
            tipo: 'Documento Externo',
            titulo: 'Nota Fiscal Fictícia nº 4589',
            numeroArvore: 'NF-4589',
            externo: true,
            nomeArquivoExterno: 'nf_4589_beta_ficticia.pdf',
            formatoExterno: 'PDF',
            dataDocumento: offsetDate(-8),
            unidadeGeradora: 'TESTE-FIN',
            autor: 'servidor.treino',
            conteudoHtml:
              '<p><strong>DOCUMENTO EXTERNO — NOTA FISCAL FICTÍCIA</strong></p><p>Emitente: Fornecedor Beta S/A | Valor simulado: R$ 4.250,00</p><p>Referência: Manutenção preventiva de equipamentos (mês anterior).</p>',
            nivelAcesso: 'Restrito',
            hipoteseLegal: 'Documento Preparatório (Art. 7º, § 3º da Lei nº 12.527/2011 - Simulação)',
            assinado: false,
            assinaturas: [],
            cienciaRegistradaPor: ['servidor.treino'],
            ordem: 1,
          },
        ],
        andamentos: [
          {
            id: 'and-3-1',
            dataHora: fmtDateTimeOffset(-8, '10:00'),
            unidade: 'TESTE-FIN',
            usuario: 'servidor.treino',
            descricao: 'Processo autuado na unidade TESTE-FIN.',
            tipo: 'criacao',
          },
          {
            id: 'and-3-2',
            dataHora: fmtDateTimeOffset(-6, '13:45'),
            unidade: 'TESTE-FIN',
            usuario: 'servidor.treino',
            descricao: 'Processo remetido para TESTE-ADMIN para ateste do fiscal.',
            tipo: 'envio',
          },
        ],
      },

      // 4. PROCESSO COM RETORNO PROGRAMADO (Ampulheta / Seta de Retorno)
      {
        id: 'proc-4',
        nup: '99990.000004/2026-04',
        tipo: 'Jurídico: Análise de Minuta',
        especificacao: 'Análise de minuta de Acordo de Cooperação Técnica (Simulação)',
        interessados: ['Coordenação Simulada de Contratos'],
        observacao: 'Processo com Retorno Programado ativo entre unidades.',
        nivelAcesso: 'Publico',
        dataAutuacao: offsetDate(-5),
        unidadeGeradora: 'TESTE-ADMIN',
        unidadesAbertas: ['TESTE-ADMIN', 'TESTE-JUR'],
        colunaPorUnidade: {
          'TESTE-ADMIN': 'gerados',
          'TESTE-JUR': 'recebidos',
        },
        visualizadoPorUnidade: {
          'TESTE-ADMIN': true,
          'TESTE-JUR': true,
        },
        atribuidoPorUnidade: {
          'TESTE-ADMIN': 'servidor.treino',
          'TESTE-JUR': 'gestor.unidade',
        },
        marcadorPorUnidade: {
          'TESTE-ADMIN': 'marc-4',
        },
        pontoControlePorUnidade: {},
        anotacaoPorUnidade: {},
        prazoPorUnidade: {},
        status: 'aberto',
        processosRelacionados: [],
        cienciaProcessoPor: [],
        comentarios: [],
        documentos: [
          {
            id: 'doc-4-1',
            numeroSei: '0000006',
            tipo: 'Ofício',
            titulo: 'Minuta de Acordo de Cooperação (Treino)',
            externo: false,
            dataDocumento: offsetDate(-5),
            unidadeGeradora: 'TESTE-ADMIN',
            autor: 'servidor.treino',
            conteudoHtml:
              '<p><strong>MINUTA DE ACORDO DE COOPERAÇÃO TÉCNICA (FICTÍCIA)</strong></p><p>Cláusula Primeira — Do Objeto: O presente acordo tem por objeto o treinamento prático de servidores em processo eletrônico simulado.</p>',
            nivelAcesso: 'Publico',
            assinado: true,
            assinaturas: [
              {
                id: 'ass-4-1',
                usuario: 'servidor.treino',
                nomeExibicao: 'Servidor(a) de Treinamento',
                cargo: 'Analista Administrativo (Fictício)',
                unidade: 'TESTE-ADMIN',
                dataHora: fmtDateTimeOffset(-5, '16:10'),
                tipo: 'Eletronica (Senha)',
              },
            ],
            cienciaRegistradaPor: [],
            ordem: 1,
          },
        ],
        andamentos: [
          {
            id: 'and-4-1',
            dataHora: fmtDateTimeOffset(-5, '15:50'),
            unidade: 'TESTE-ADMIN',
            usuario: 'servidor.treino',
            descricao: 'Processo autuado em TESTE-ADMIN.',
            tipo: 'criacao',
          },
          {
            id: 'and-4-2',
            dataHora: fmtDateTimeOffset(-5, '16:20'),
            unidade: 'TESTE-ADMIN',
            usuario: 'servidor.treino',
            descricao: 'Processo enviado para TESTE-JUR com Retorno Programado para ' + em1Dia + ' (mantido aberto em TESTE-ADMIN).',
            tipo: 'envio',
          },
        ],
      },

      // 5. PROCESSO SOBRESTADO (Pausa ||)
      {
        id: 'proc-5',
        nup: '99990.000005/2026-05',
        tipo: 'Administrativo: Solicitação Geral',
        especificacao: 'Reestruturação de layout de arquivos — Aguardando obra predial',
        interessados: ['João Pereira (Fictício)'],
        observacao: 'Sobrestado temporariamente até conclusão de reforma simulada.',
        nivelAcesso: 'Publico',
        dataAutuacao: offsetDate(-12),
        unidadeGeradora: 'TESTE-ADMIN',
        unidadesAbertas: ['TESTE-ADMIN'],
        colunaPorUnidade: {
          'TESTE-ADMIN': 'gerados',
        },
        visualizadoPorUnidade: {
          'TESTE-ADMIN': true,
        },
        atribuidoPorUnidade: {},
        marcadorPorUnidade: {},
        pontoControlePorUnidade: {},
        anotacaoPorUnidade: {},
        prazoPorUnidade: {},
        status: 'sobrestado',
        motivoSobrestamento: 'Aguardando conclusão da etapa de infraestrutura elétrica prevista para o próximo mês (cenário simulado).',
        dataSobrestamento: fmtDateTimeOffset(-6, '11:00'),
        processosRelacionados: [],
        cienciaProcessoPor: [],
        comentarios: [],
        documentos: [
          {
            id: 'doc-5-1',
            numeroSei: '0000007',
            tipo: 'Despacho',
            titulo: 'Justificativa de Sobrestamento',
            externo: false,
            dataDocumento: offsetDate(-6),
            unidadeGeradora: 'TESTE-ADMIN',
            autor: 'gestor.unidade',
            conteudoHtml:
              '<p><strong>DESPACHO DE SOBRESTAMENTO</strong></p><p>Considerando que a execução da demanda depende da entrega prévia da infraestrutura predial, determina-se o sobrestamento provisório do presente processo na unidade TESTE-ADMIN.</p>',
            nivelAcesso: 'Publico',
            assinado: true,
            assinaturas: [
              {
                id: 'ass-5-1',
                usuario: 'gestor.unidade',
                nomeExibicao: 'Gestor(a) da Unidade',
                cargo: 'Coordenador(a) de Unidade (Fictício)',
                unidade: 'TESTE-ADMIN',
                dataHora: fmtDateTimeOffset(-6, '10:55'),
                tipo: 'Eletronica (Senha)',
              },
            ],
            cienciaRegistradaPor: [],
            ordem: 1,
          },
        ],
        andamentos: [
          {
            id: 'and-5-1',
            dataHora: fmtDateTimeOffset(-12, '09:10'),
            unidade: 'TESTE-ADMIN',
            usuario: 'servidor.treino',
            descricao: 'Processo autuado na unidade TESTE-ADMIN.',
            tipo: 'criacao',
          },
          {
            id: 'and-5-2',
            dataHora: fmtDateTimeOffset(-6, '11:00'),
            unidade: 'TESTE-ADMIN',
            usuario: 'gestor.unidade',
            descricao: 'Processo sobrestado: Aguardando conclusão da etapa de infraestrutura elétrica.',
            tipo: 'sobrestamento',
          },
        ],
      },

      // 6. PROCESSO SIGILOSO (Fundo preto/vermelho/azul conforme credencial)
      {
        id: 'proc-6',
        nup: '99990.000006/2026-06',
        tipo: 'Sindicância / Processo Disciplinar (Treino)',
        especificacao: 'Apuração Preliminar Simulada nº 01/2026 (Dados Fictícios)',
        interessados: ['Maria Silva (Fictícia)'],
        observacao: 'Processo sigiloso com acesso restrito a usuários credenciados na unidade.',
        nivelAcesso: 'Sigiloso',
        hipoteseLegal: 'Investigação / Apuração Disciplinar em Curso (Simulação)',
        dataAutuacao: offsetDate(-2),
        unidadeGeradora: 'TESTE-JUR',
        unidadesAbertas: ['TESTE-ADMIN', 'TESTE-JUR'],
        colunaPorUnidade: {
          'TESTE-ADMIN': 'recebidos',
          'TESTE-JUR': 'gerados',
        },
        visualizadoPorUnidade: {
          'TESTE-ADMIN': true,
          'TESTE-JUR': true,
        },
        atribuidoPorUnidade: {
          'TESTE-ADMIN': 'gestor.unidade',
        },
        marcadorPorUnidade: {},
        pontoControlePorUnidade: {},
        anotacaoPorUnidade: {},
        prazoPorUnidade: {},
        status: 'aberto',
        processosRelacionados: [],
        cienciaProcessoPor: [],
        comentarios: [],
        documentos: [
          {
            id: 'doc-6-1',
            numeroSei: '0000008',
            tipo: 'Parecer',
            titulo: 'Relatório Inicial de Apuração (Sigiloso)',
            externo: false,
            dataDocumento: offsetDate(-2),
            unidadeGeradora: 'TESTE-JUR',
            autor: 'gestor.unidade',
            conteudoHtml:
              '<p><strong>PARECER PRELIMINAR — GRAU DE SIGILO (SIMULAÇÃO)</strong></p><p>Este documento ilustra o tratamento visual diferenciado de processos sigilosos no SEI 4.0+. No ambiente real, apenas usuários com credencial específica concedida no processo podem visualizar seu conteúdo.</p>',
            nivelAcesso: 'Sigiloso',
            hipoteseLegal: 'Investigação / Apuração Disciplinar em Curso (Simulação)',
            assinado: true,
            assinaturas: [
              {
                id: 'ass-6-1',
                usuario: 'gestor.unidade',
                nomeExibicao: 'Gestor(a) da Unidade',
                cargo: 'Coordenador(a) de Unidade (Fictício)',
                unidade: 'TESTE-JUR',
                dataHora: fmtDateTimeOffset(-2, '17:00'),
                tipo: 'Eletronica (Senha)',
              },
            ],
            cienciaRegistradaPor: [],
            ordem: 1,
          },
        ],
        andamentos: [
          {
            id: 'and-6-1',
            dataHora: fmtDateTimeOffset(-2, '16:30'),
            unidade: 'TESTE-JUR',
            usuario: 'gestor.unidade',
            descricao: 'Processo Sigiloso autuado em TESTE-JUR com concessão de credencial simulada.',
            tipo: 'criacao',
          },
          {
            id: 'and-6-2',
            dataHora: fmtDateTimeOffset(-2, '17:05'),
            unidade: 'TESTE-JUR',
            usuario: 'gestor.unidade',
            descricao: 'Credencial concedida e processo tramitado para TESTE-ADMIN.',
            tipo: 'envio',
          },
        ],
      },
    ],

    retornosProgramados: [
      {
        id: 'ret-1',
        nup: '99990.000004/2026-04',
        unidadeOrigem: 'TESTE-ADMIN',
        unidadeDestino: 'TESTE-JUR',
        dataPrazo: em1Dia,
        devolvido: false,
        observacao: 'Aguardando parecer jurídico sobre a minuta do acordo.',
      },
      {
        id: 'ret-2',
        nup: '99990.000001/2026-01',
        unidadeOrigem: 'TESTE-RH',
        unidadeDestino: 'TESTE-ADMIN',
        dataPrazo: ha1Dia, // atrasado para devolução pela TESTE-ADMIN!
        devolvido: false,
        observacao: 'Devolver à TESTE-RH após manifestação da chefia imediata.',
      },
    ],

    acompanhamentos: [
      {
        id: 'acomp-1',
        nup: '99990.000004/2026-04',
        grupo: 'Convênios e Acordos',
        observacao: 'Monitorar devolução pela TESTE-JUR para envio à assinatura final.',
        unidadeCadastro: 'TESTE-ADMIN',
        dataCadastro: fmtDateTimeOffset(-5, '16:25'),
      },
      {
        id: 'acomp-2',
        nup: '99990.000003/2026-03',
        grupo: 'Pagamentos Críticos',
        observacao: 'Acompanhar até liquidação na unidade TESTE-FIN.',
        unidadeCadastro: 'TESTE-ADMIN',
        dataCadastro: fmtDateTimeOffset(-1, '09:00'),
      },
    ],

    blocos: [
      {
        id: 'blc-1',
        numero: '0001',
        tipo: 'Assinatura',
        descricao: 'Bloco de Assinatura — Despachos da Semana',
        unidadeCriadora: 'TESTE-ADMIN',
        unidadesDisponibilizadas: ['TESTE-JUR'],
        estado: 'Aberto',
        processosNups: ['99990.000002/2026-02'],
        documentosIds: [{ nup: '99990.000002/2026-02', docId: 'doc-2-2' }],
        dataCriacao: fmtDateTimeOffset(-2, '15:00'),
      },
      {
        id: 'blc-2',
        numero: '0002',
        tipo: 'Reuniao',
        descricao: 'Pauta de Reunião Administrativa — Prioridades',
        unidadeCriadora: 'TESTE-ADMIN',
        unidadesDisponibilizadas: [],
        estado: 'Aberto',
        processosNups: ['99990.000003/2026-03', '99990.000005/2026-05'],
        documentosIds: [],
        dataCriacao: fmtDateTimeOffset(-1, '11:00'),
      },
      {
        id: 'blc-3',
        numero: '0003',
        tipo: 'Interno',
        descricao: 'Processos em Revisão Interna da Coordenação',
        unidadeCriadora: 'TESTE-ADMIN',
        unidadesDisponibilizadas: [],
        estado: 'Aberto',
        processosNups: ['99990.000004/2026-04'],
        documentosIds: [],
        dataCriacao: fmtDateTimeOffset(-3, '08:45'),
      },
    ],

    favoritos: [
      {
        id: 'fav-1',
        tipo: 'processo',
        titulo: 'Aquisição de equipamentos de informática para sala de aula',
        nup: '99990.000002/2026-02',
        dataFavoritado: fmtDateTimeOffset(-2, '16:00'),
      },
    ],

    historicoAcessos: [
      {
        id: 'hist-1',
        usuario: 'servidor.treino',
        unidade: 'TESTE-ADMIN',
        dataHora: fmtDateTimeOffset(-1, '08:30'),
        acao: 'Sessão de treinamento inicializada (ambiente fictício).',
      },
    ],

    config: {
      tema: 'petrol',
      paginaInicial: 'controle_processos',
      colunasDetalhadas: {
        mostrarTipo: true,
        mostrarInteressado: true,
        mostrarEspecificacao: true,
        mostrarObservacao: false,
        mostrarMarcador: true,
        mostrarPontoControle: true,
        mostrarAtribuicao: true,
        mostrarPrazo: true,
      },
    },

    missoes: {
      criarProcesso: false,
      incluirDocumento: false,
      assinarDocumento: false,
      tramitarProcesso: false,
      monitorarPrazosAndamento: false,
    },
  };
}
