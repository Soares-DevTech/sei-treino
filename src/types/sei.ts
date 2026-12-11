export type UnidadeId = 'TESTE-ADMIN' | 'TESTE-RH' | 'TESTE-FIN' | 'TESTE-JUR';

export type NivelAcesso = 'Publico' | 'Restrito' | 'Sigiloso';

export type StatusProcesso = 'aberto' | 'sobrestado' | 'concluido' | 'anexado';

export type TemaCor = 'petrol' | 'blue' | 'slate' | 'contrast';

export type TabId =
  | 'acompanhamento_especial'
  | 'base_conhecimento'
  | 'blocos'
  | 'contatos'
  | 'controle_prazos'
  | 'controle_processos'
  | 'estatisticas'
  | 'favoritos'
  | 'grupos'
  | 'iniciar_processo'
  | 'lixeira'
  | 'marcadores'
  | 'painel_controle'
  | 'pesquisa_avancada'
  | 'pontos_controle'
  | 'processos_sobrestados'
  | 'retorno_programado'
  | 'textos_padrao';

export interface AssinaturaDoc {
  id: string;
  usuario: string;
  nomeExibicao: string;
  cargo: string;
  unidade: UnidadeId;
  dataHora: string;
  tipo: 'Eletronica (Senha)' | 'Bloco de Assinatura';
}

export interface Documento {
  id: string;
  numeroSei: string; // ex: 0000001
  tipo: string; // Despacho, Ofício, Memorando, Nota Técnica, Documento Externo...
  titulo: string;
  numeroArvore?: string;
  externo: boolean;
  nomeArquivoExterno?: string;
  formatoExterno?: string;
  dataDocumento: string;
  unidadeGeradora: UnidadeId;
  autor: string;
  conteudoHtml: string;
  nivelAcesso: NivelAcesso;
  hipoteseLegal?: string;
  assinado: boolean;
  assinaturas: AssinaturaDoc[];
  cienciaRegistradaPor: string[];
  cancelado?: boolean;
  motivoCancelamento?: string;
  excluidoParaLixeira?: boolean;
  dataExclusao?: string;
  ordem: number;
}

export interface EventoAndamento {
  id: string;
  dataHora: string;
  unidade: UnidadeId;
  usuario: string;
  descricao: string;
  tipo: 'criacao' | 'envio' | 'recebimento' | 'documento' | 'assinatura' | 'sobrestamento' | 'conclusao' | 'andamento' | 'prazo' | 'anexacao' | 'ciencia';
}

export interface AnotacaoProcesso {
  texto: string;
  prioridade: 'normal' | 'alta'; // amarelo ou vermelho
  autor: string;
  unidade: UnidadeId;
  dataHora: string;
}

export interface PrazoProcesso {
  dataLimite: string; // YYYY-MM-DD
  descricao: string;
  concluido: boolean;
  dataConclusao?: string;
  responsavel: string;
}

export interface RetornoProgramado {
  id: string;
  nup: string;
  unidadeOrigem: UnidadeId;
  unidadeDestino: UnidadeId;
  dataPrazo: string; // YYYY-MM-DD
  devolvido: boolean;
  dataDevolucao?: string;
  observacao?: string;
}

export interface ComentarioProcesso {
  id: string;
  autor: string;
  unidade: UnidadeId;
  dataHora: string;
  texto: string;
}

export interface Processo {
  id: string;
  nup: string;
  tipo: string;
  especificacao: string;
  interessados: string[];
  observacao: string;
  nivelAcesso: NivelAcesso;
  hipoteseLegal?: string;
  dataAutuacao: string;
  unidadeGeradora: UnidadeId;
  unidadesAbertas: UnidadeId[];
  colunaPorUnidade: Partial<Record<UnidadeId, 'recebidos' | 'gerados'>>;
  visualizadoPorUnidade: Partial<Record<UnidadeId, boolean>>;
  atribuidoPorUnidade: Partial<Record<UnidadeId, string>>;
  marcadorPorUnidade: Partial<Record<UnidadeId, string>>; // marcadorId
  pontoControlePorUnidade: Partial<Record<UnidadeId, string>>; // pontoControleId
  anotacaoPorUnidade: Partial<Record<UnidadeId, AnotacaoProcesso>>;
  prazoPorUnidade: Partial<Record<UnidadeId, PrazoProcesso>>;
  alertaNovidadeDocumento?: boolean; // triângulo amarelo !
  status: StatusProcesso;
  motivoSobrestamento?: string;
  dataSobrestamento?: string;
  anexadoA?: string; // NUP principal caso anexado
  processosRelacionados: string[]; // NUPs
  documentos: Documento[];
  andamentos: EventoAndamento[];
  comentarios: ComentarioProcesso[];
  cienciaProcessoPor: string[];
  acessoExternoLink?: string;
}

export interface AcompanhamentoEspecialItem {
  id: string;
  nup: string;
  grupo: string;
  observacao: string;
  unidadeCadastro: UnidadeId;
  dataCadastro: string;
}

export interface BlocoItem {
  id: string;
  numero: string;
  tipo: 'Assinatura' | 'Reuniao' | 'Interno';
  descricao: string;
  unidadeCriadora: UnidadeId;
  unidadesDisponibilizadas: UnidadeId[];
  estado: 'Aberto' | 'Disponibilizado' | 'Concluido';
  processosNups: string[];
  documentosIds: { nup: string; docId: string }[];
  dataCriacao: string;
}

export interface Contato {
  id: string;
  nome: string;
  sigla?: string;
  tipo: 'Pessoa Fisica' | 'Pessoa Juridica' | 'Orgao Publico (Ficticio)';
  email: string;
  telefone: string;
  cidadeUf: string;
  cargo?: string;
}

export interface GrupoItem {
  id: string;
  nome: string;
  categoria: 'Contatos' | 'E-mail' | 'Envio';
  membros: string[]; // unidades, emails ou nomes de contatos
  unidade: UnidadeId;
}

export interface Marcador {
  id: string;
  nome: string;
  cor: string; // hex
  descricao: string;
  unidade: UnidadeId;
}

export interface PontoControle {
  id: string;
  nome: string;
  cor: string;
  descricao: string;
  unidade: UnidadeId;
}

export interface TextoPadrao {
  id: string;
  nome: string;
  descricao: string;
  conteudoHtml: string;
  unidade: UnidadeId;
}

export interface BaseConhecimentoItem {
  id: string;
  tipoProcesso: string;
  titulo: string;
  orientacoes: string;
  documentosSugeridos: string[];
  atualizadoEm: string;
}

export interface FavoritoItem {
  id: string;
  tipo: 'processo' | 'modelo_documento';
  titulo: string;
  nup?: string;
  tipoDocumento?: string;
  conteudoHtml?: string;
  dataFavoritado: string;
}

export interface AcessoUsuarioLog {
  id: string;
  usuario: string;
  unidade: UnidadeId;
  dataHora: string;
  acao: string;
}

export interface ConfigSistema {
  tema: TemaCor;
  paginaInicial: 'controle_processos' | 'painel_controle';
  colunasDetalhadas: {
    mostrarTipo: boolean;
    mostrarInteressado: boolean;
    mostrarEspecificacao: boolean;
    mostrarObservacao: boolean;
    mostrarMarcador: boolean;
    mostrarPontoControle: boolean;
    mostrarAtribuicao: boolean;
    mostrarPrazo: boolean;
  };
}

export interface MissoesProgresso {
  criarProcesso: boolean;
  incluirDocumento: boolean;
  assinarDocumento: boolean;
  tramitarProcesso: boolean;
  monitorarPrazosAndamento: boolean;
}

export interface SeiState {
  usuarioLogado: string | null;
  orgao: string;
  autenticado2FA: boolean;
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  processos: Processo[];
  acompanhamentos: AcompanhamentoEspecialItem[];
  blocos: BlocoItem[];
  contatos: Contato[];
  grupos: GrupoItem[];
  marcadores: Marcador[];
  pontosControle: PontoControle[];
  textosPadrao: TextoPadrao[];
  baseConhecimento: BaseConhecimentoItem[];
  favoritos: FavoritoItem[];
  retornosProgramados: RetornoProgramado[];
  historicoAcessos: AcessoUsuarioLog[];
  config: ConfigSistema;
  missoes: MissoesProgresso;
}

export interface ManualTip {
  id: string;
  nome: string;
  paraQueServe: string;
  regraPratica: string;
}
