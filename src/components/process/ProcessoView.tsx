import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  FileText,
  FolderTree,
  History,
  Link2,
  Star,
  CopyPlus,
  Mail,
  ArrowUpDown,
  Globe,
  Paperclip,
  Search,
  ArrowLeft,
  Trash2,
  Ban,
  Edit3,
  Save,
  CheckCircle2,
  Bold,
  Italic,
  Underline,
  List,
  Plus,
  ArrowUp,
  ArrowDown,
  Lock,
  Play,
  FilePlus2,
} from 'lucide-react';
import {
  Documento,
  FavoritoItem,
  NivelAcesso,
  Processo,
  TextoPadrao,
  UnidadeId,
} from '../../types/sei';
import {
  SeiCanetaAssinaturaIcon,
  SeiCienciaIcon,
  SeiComentarioIcon,
  SeiEnviarIcon,
  SeiFolhaIncluirDocIcon,
  SeiImpressoraIcon,
  SeiPdfIcon,
  SeiZipIcon,
} from '../icons/SeiIcons';
import { TipBadge } from '../common/TipBadge';
import { HIPOTESES_LEGAIS, TIPOS_DOCUMENTO, USUARIOS_FICTICIOS } from '../../data/seedData';
import { exportarProcessoPdf, exportarProcessoZip, formatDateBR } from '../../utils/exportUtils';
import { ProcessModalType } from './ProcessActionModals';

interface ProcessoViewProps {
  processo: Processo;
  todosProcessos: Processo[];
  unidadeAtual: UnidadeId;
  usuarioAtual: string;
  modoDicas: boolean;
  textosPadrao: TextoPadrao[];
  favoritos: FavoritoItem[];
  startWithNewDoc?: boolean;
  onClearStartWithNewDoc?: () => void;
  onBackToControle: () => void;
  onOpenProcesso: (nup: string) => void;
  onOpenModal: (type: ProcessModalType, nups: string[]) => void;
  onIniciarRelacionado: (nupBase: string) => void;
  onAlterarProcesso: (nup: string, patch: Partial<Processo>) => void;
  onRegistrarCiencia: (nup: string, docId?: string) => void;
  onToggleFavoritoProcesso: (proc: Processo) => void;
  onFavoritarDocumentoModelo: (doc: Documento) => void;
  onDuplicarProcesso: (nup: string) => void;
  onRemoverSobrestamento: (nup: string) => void;
  onReordenarDocumentos: (nup: string, docId: string, dir: 'up' | 'down') => void;
  onAdicionarComentario: (nup: string, texto: string) => void;
  onIncluirDocumento: (
    nup: string,
    payload: {
      externo: boolean;
      tipo: string;
      titulo: string;
      numeroArvore?: string;
      nivelAcesso: NivelAcesso;
      hipoteseLegal?: string;
      conteudoHtml: string;
      nomeArquivoExterno?: string;
      formatoExterno?: string;
    }
  ) => string; // returns new docId
  onSalvarDocumento: (nup: string, docId: string, html: string, meta?: Partial<Documento>) => void;
  onAssinarDocumento: (nup: string, docId: string, cargo: string) => void;
  onExcluirDocumentoLixeira: (nup: string, docId: string) => void;
  onCancelarDocumento: (nup: string, docId: string, motivo: string) => void;
  onNotify: (msg: string) => void;
  onMarkAndamentoMonitorado: () => void;
}

type CenterViewMode =
  | 'resumo'
  | 'documento'
  | 'editar_documento'
  | 'incluir_documento'
  | 'andamento'
  | 'alterar_processo'
  | 'ordenar_arvore'
  | 'comentarios'
  | 'pesquisar_processo';

export const ProcessoView: React.FC<ProcessoViewProps> = ({
  processo,
  todosProcessos,
  unidadeAtual,
  usuarioAtual,
  modoDicas,
  textosPadrao,
  favoritos,
  startWithNewDoc,
  onClearStartWithNewDoc,
  onBackToControle,
  onOpenProcesso,
  onOpenModal,
  onIniciarRelacionado,
  onAlterarProcesso,
  onRegistrarCiencia,
  onToggleFavoritoProcesso,
  onFavoritarDocumentoModelo,
  onDuplicarProcesso,
  onRemoverSobrestamento,
  onReordenarDocumentos,
  onAdicionarComentario,
  onIncluirDocumento,
  onSalvarDocumento,
  onAssinarDocumento,
  onExcluirDocumentoLixeira,
  onCancelarDocumento,
  onNotify,
  onMarkAndamentoMonitorado,
}) => {
  const docsAtivos = useMemo(
    () => processo.documentos.filter((d) => !d.excluidoParaLixeira).sort((a, b) => a.ordem - b.ordem),
    [processo.documentos]
  );

  const [centerMode, setCenterMode] = useState<CenterViewMode>(
    startWithNewDoc ? 'incluir_documento' : 'resumo'
  );
  const [selectedDocId, setSelectedDocId] = useState<string | null>(docsAtivos[0]?.id || null);

  useEffect(() => {
    if (startWithNewDoc) {
      setCenterMode('incluir_documento');
      onClearStartWithNewDoc?.();
    }
  }, [startWithNewDoc, onClearStartWithNewDoc]);

  const selectedDoc = useMemo(
    () => docsAtivos.find((d) => d.id === selectedDocId) || null,
    [docsAtivos, selectedDocId]
  );

  // Form states for Incluir Documento
  const [novoModoExterno, setNovoModoExterno] = useState(false);
  const [novoTipoDoc, setNovoTipoDoc] = useState('Despacho');
  const [novoTituloDoc, setNovoTituloDoc] = useState('');
  const [novoNumArvore, setNovoNumArvore] = useState('');
  const [novoNivelDoc, setNovoNivelDoc] = useState<NivelAcesso>(processo.nivelAcesso);
  const [novoHipoteseDoc, setNovoHipoteseDoc] = useState(processo.hipoteseLegal || HIPOTESES_LEGAIS[0]);
  const [novoArquivoExterno, setNovoArquivoExterno] = useState('anexo_simulado.pdf');
  const [novoFormatoExterno, setNovoFormatoExterno] = useState('PDF');
  const [novoModeloFavId, setNovoModeloFavId] = useState('');

  // Editor states
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [editorHtml, setEditorHtml] = useState('');
  const [textoPadraoId, setTextoPadraoId] = useState(textosPadrao[0]?.id || '');
  const [linkSeiNup, setLinkSeiNup] = useState(todosProcessos[0]?.nup || '');

  // Sign modal
  const [showSignModal, setShowSignModal] = useState(false);
  const [signSenha, setSignSenha] = useState('123456');
  const [signCargo, setSignCargo] = useState(
    USUARIOS_FICTICIOS.find((u) => u.login === usuarioAtual)?.cargo || 'Analista Administrativo (Fictício)'
  );
  const [signErro, setSignErro] = useState('');

  // Signatures list / Print Web / Cancel Doc / Alterar Doc meta
  const [showAssinaturasModal, setShowAssinaturasModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showMetaDocModal, setShowMetaDocModal] = useState(false);
  const [metaDocTitulo, setMetaDocTitulo] = useState('');
  const [metaDocNivel, setMetaDocNivel] = useState<NivelAcesso>('Publico');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelMotivo, setCancelMotivo] = useState('');

  // Alterar processo metadata
  const [editEspec, setEditEspec] = useState(processo.especificacao);
  const [editObs, setEditObs] = useState(processo.observacao);
  const [editNivel, setEditNivel] = useState<NivelAcesso>(processo.nivelAcesso);
  const [editHipotese, setEditHipotese] = useState(processo.hipoteseLegal || HIPOTESES_LEGAIS[0]);

  // Comments & Search in process
  const [novoComentario, setNovoComentario] = useState('');
  const [buscaInterna, setBuscaInterna] = useState('');

  const isFavorito = favoritos.some((f) => f.tipo === 'processo' && f.nup === processo.nup);
  const modelosFavoritos = favoritos.filter((f) => f.tipo === 'modelo_documento');

  useEffect(() => {
    setEditEspec(processo.especificacao);
    setEditObs(processo.observacao);
    setEditNivel(processo.nivelAcesso);
    setEditHipotese(processo.hipoteseLegal || HIPOTESES_LEGAIS[0]);
  }, [processo]);

  // Sync editor initial content when entering edit mode
  useEffect(() => {
    if (centerMode === 'editar_documento' && selectedDoc && editorRef.current) {
      editorRef.current.innerHTML = selectedDoc.conteudoHtml;
      setEditorHtml(selectedDoc.conteudoHtml);
    }
  }, [centerMode, selectedDoc?.id]);

  // Keyboard shortcuts CTRL+ALT+S and CTRL+SHIFT+A
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (centerMode === 'editar_documento' && selectedDoc && !selectedDoc.assinado && !selectedDoc.cancelado) {
        if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 's') {
          e.preventDefault();
          const current = editorRef.current ? editorRef.current.innerHTML : editorHtml;
          onSalvarDocumento(processo.nup, selectedDoc.id, current);
          onNotify('Documento salvo com sucesso (CTRL+ALT+S).');
        }
      }
      if ((centerMode === 'documento' || centerMode === 'editar_documento') && selectedDoc && !selectedDoc.externo && !selectedDoc.cancelado) {
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
          e.preventDefault();
          if (centerMode === 'editar_documento' && editorRef.current) {
            onSalvarDocumento(processo.nup, selectedDoc.id, editorRef.current.innerHTML);
          }
          setShowSignModal(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [centerMode, selectedDoc, editorHtml, processo.nup, onSalvarDocumento, onNotify]);

  const handleCopyNup = () => {
    navigator.clipboard?.writeText(processo.nup);
    onNotify(`NUP ${processo.nup} copiado para a área de transferência!`);
  };

  const handleCreateDocument = (e: React.FormEvent) => {
    e.preventDefault();
    const modeloFav = modelosFavoritos.find((m) => m.id === novoModeloFavId);
    const defaultHtml = novoModoExterno
      ? `<p><strong>DOCUMENTO EXTERNO REGISTRADO NO SEI-TREINO</strong></p><p>Arquivo fictício: <code>${novoArquivoExterno}</code> (${novoFormatoExterno})</p><p>Documento anexado para fins de instrução educacional.</p>`
      : modeloFav?.conteudoHtml ||
        `<p><strong>${novoTipoDoc.toUpperCase()} — ${unidadeAtual}</strong></p><p>${
          novoTituloDoc ? `Assunto: ${novoTituloDoc}.` : 'Insira aqui o texto do documento no Editor do SEI.'
        }</p><p>1. Trata-se do processo nº ${processo.nup}.</p>`;

    const newId = onIncluirDocumento(processo.nup, {
      externo: novoModoExterno,
      tipo: novoModoExterno ? 'Documento Externo' : novoTipoDoc,
      titulo: novoTituloDoc.trim() || (novoModoExterno ? novoArquivoExterno : `${novoTipoDoc} da unidade ${unidadeAtual}`),
      numeroArvore: novoNumArvore.trim() || undefined,
      nivelAcesso: novoNivelDoc,
      hipoteseLegal: novoNivelDoc !== 'Publico' ? novoHipoteseDoc : undefined,
      conteudoHtml: defaultHtml,
      nomeArquivoExterno: novoModoExterno ? novoArquivoExterno : undefined,
      formatoExterno: novoModoExterno ? novoFormatoExterno : undefined,
    });

    setSelectedDocId(newId);
    setNovoTituloDoc('');
    setNovoNumArvore('');
    setCenterMode(novoModoExterno ? 'documento' : 'editar_documento');
  };

  const execEditorCmd = (cmd: string) => {
    document.execCommand(cmd, false);
    if (editorRef.current) {
      setEditorHtml(editorRef.current.innerHTML);
    }
  };

  const insertHtmlAtCursor = (html: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const inserted = document.execCommand('insertHTML', false, html);
    if (!inserted) {
      editorRef.current.innerHTML += html;
    }
    setEditorHtml(editorRef.current.innerHTML);
  };

  const handleConfirmSign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc) return;
    if (signSenha !== '123456') {
      setSignErro('Senha incorreta! Utilize a senha fictícia de treinamento: 123456.');
      return;
    }
    setSignErro('');
    onAssinarDocumento(processo.nup, selectedDoc.id, signCargo);
    setShowSignModal(false);
    setCenterMode('documento');
  };

  const searchMatches = useMemo(() => {
    const q = buscaInterna.trim().toLowerCase();
    if (!q) return [];
    return docsAtivos.filter(
      (d) =>
        d.titulo.toLowerCase().includes(q) ||
        d.tipo.toLowerCase().includes(q) ||
        d.numeroSei.includes(q) ||
        d.conteudoHtml.toLowerCase().includes(q)
    );
  }, [buscaInterna, docsAtivos]);

  const opButtons: {
    id: string;
    label: string;
    tipId: string;
    icon: React.ReactNode;
    onClick: () => void;
    active?: boolean;
  }[] = [
    {
      id: 'incluir_doc',
      label: 'Incluir Documento',
      tipId: 'op_incluir_doc',
      icon: <SeiFolhaIncluirDocIcon size={20} />,
      onClick: () => setCenterMode('incluir_documento'),
      active: centerMode === 'incluir_documento',
    },
    {
      id: 'enviar_proc',
      label: 'Enviar Processo',
      tipId: 'act_enviar',
      icon: <SeiEnviarIcon size={20} />,
      onClick: () => onOpenModal('enviar', [processo.nup]),
    },
    {
      id: 'iniciar_rel',
      label: 'Iniciar Processo Relacionado',
      tipId: 'op_iniciar_relacionado',
      icon: <FilePlus2 size={19} className="text-emerald-700" />,
      onClick: () => onIniciarRelacionado(processo.nup),
    },
    {
      id: 'alterar_proc',
      label: 'Consultar/Alterar Processo',
      tipId: 'op_consultar_alterar_proc',
      icon: <FileText size={19} className="text-sky-700" />,
      onClick: () => setCenterMode('alterar_processo'),
      active: centerMode === 'alterar_processo',
    },
    {
      id: 'ciencia',
      label: 'Ciência',
      tipId: 'op_ciencia',
      icon: <SeiCienciaIcon size={20} />,
      onClick: () => onRegistrarCiencia(processo.nup, selectedDoc?.id),
    },
    {
      id: 'favoritos',
      label: isFavorito ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos',
      tipId: 'op_favoritos',
      icon: <Star size={19} className={isFavorito ? 'text-amber-500 fill-amber-400' : 'text-slate-500'} />,
      onClick: () => onToggleFavoritoProcesso(processo),
    },
    {
      id: 'duplicar',
      label: 'Duplicar Processo',
      tipId: 'op_duplicar',
      icon: <CopyPlus size={19} className="text-indigo-700" />,
      onClick: () => onDuplicarProcesso(processo.nup),
    },
    {
      id: 'email',
      label: 'Enviar E-mail (Simulado)',
      tipId: 'op_email',
      icon: <Mail size={19} className="text-cyan-700" />,
      onClick: () => onOpenModal('email', [processo.nup]),
    },
    {
      id: 'relacionamentos',
      label: 'Relacionamento de Processos',
      tipId: 'op_relacionamentos',
      icon: <Link2 size={19} className="text-violet-700" />,
      onClick: () => onOpenModal('relacionar', [processo.nup]),
    },
    {
      id: 'ordenar',
      label: 'Ordenar Árvore',
      tipId: 'op_ordenar_arvore',
      icon: <ArrowUpDown size={19} className="text-slate-700" />,
      onClick: () => setCenterMode('ordenar_arvore'),
      active: centerMode === 'ordenar_arvore',
    },
    {
      id: 'acesso_ext',
      label: 'Acesso Externo (Simulado)',
      tipId: 'op_acesso_externo',
      icon: <Globe size={19} className="text-teal-700" />,
      onClick: () => onOpenModal('acesso_externo', [processo.nup]),
    },
    {
      id: 'anexar',
      label: 'Anexar Processo',
      tipId: 'op_anexar_processo',
      icon: <Paperclip size={19} className="text-red-700" />,
      onClick: () => onOpenModal('anexar', [processo.nup]),
    },
    {
      id: 'pdf',
      label: 'Gerar PDF',
      tipId: 'op_gerar_pdf',
      icon: <SeiPdfIcon size={20} />,
      onClick: () => {
        exportarProcessoPdf(processo);
        onNotify('PDF gerado e baixado com sucesso!');
      },
    },
    {
      id: 'zip',
      label: 'Gerar ZIP',
      tipId: 'op_gerar_zip',
      icon: <SeiZipIcon size={20} />,
      onClick: async () => {
        await exportarProcessoZip(processo);
        onNotify('Arquivo ZIP gerado e baixado com sucesso!');
      },
    },
    {
      id: 'comentarios',
      label: 'Comentários',
      tipId: 'op_comentarios',
      icon: <SeiComentarioIcon size={20} />,
      onClick: () => setCenterMode('comentarios'),
      active: centerMode === 'comentarios',
    },
    {
      id: 'pesquisar',
      label: 'Pesquisar no Processo',
      tipId: 'op_pesquisar_processo',
      icon: <Search size={19} className="text-slate-700" />,
      onClick: () => setCenterMode('pesquisar_processo'),
      active: centerMode === 'pesquisar_processo',
    },
  ];

  return (
    <div className="space-y-3 h-full flex flex-col">
      {/* Cabeçalho da Tela do Processo */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onBackToControle}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
          >
            <ArrowLeft size={14} />
            <span>Voltar</span>
          </button>
          <span className="font-mono font-bold text-base text-sei-petrol">{processo.nup}</span>
          <button
            type="button"
            onClick={handleCopyNup}
            title="Copiar NUP"
            className="p-1 rounded hover:bg-slate-200 text-slate-600"
          >
            <Copy size={14} />
          </button>
          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-medium">
            {processo.tipo}
          </span>
          {processo.nivelAcesso === 'Sigiloso' && (
            <span className="inline-flex items-center gap-1 text-xs font-bold bg-red-700 text-white px-2 py-0.5 rounded">
              <Lock size={12} /> Sigiloso
            </span>
          )}
          {processo.status === 'sobrestado' && (
            <div className="inline-flex items-center gap-1.5 bg-slate-800 text-white px-2.5 py-0.5 rounded text-xs">
              <span>SOBRESTADO</span>
              <button
                type="button"
                onClick={() => onRemoverSobrestamento(processo.nup)}
                className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 px-1.5 py-0.5 rounded text-[11px] font-semibold"
              >
                <Play size={10} /> Remover Sobrestamento
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Layout Principal: Árvore (Esquerda) + Área Central + Operações (Direita) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-[540px]">
        {/* ÁRVORE DO PROCESSO (ESQUERDA) */}
        <aside className="no-print lg:col-span-3 rounded-lg border border-slate-300 bg-white flex flex-col overflow-hidden">
          <div className="bg-slate-100 border-b border-slate-300 px-3 py-2 flex items-center justify-between">
            <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <FolderTree size={14} className="text-sei-petrol" />
              Árvore do Processo
            </span>
          </div>

          <div className="p-2 flex-1 overflow-y-auto space-y-1 text-xs">
            {/* Raiz do Processo */}
            <button
              type="button"
              onClick={() => setCenterMode('resumo')}
              className={`w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded text-left font-bold ${
                centerMode === 'resumo' ? 'bg-sky-100 text-sei-petrolDark' : 'hover:bg-slate-100 text-slate-800'
              }`}
            >
              <span className="font-mono truncate">{processo.nup}</span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyNup();
                }}
                title="Copiar NUP"
                className="text-slate-400 hover:text-slate-700 p-0.5"
              >
                <Copy size={12} />
              </span>
            </button>

            {/* Lista ordenada de documentos */}
            <div className="pl-3 space-y-1 border-l-2 border-slate-200 ml-2">
              {docsAtivos.map((doc) => {
                const isSel = selectedDoc?.id === doc.id && (centerMode === 'documento' || centerMode === 'editar_documento');
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      setSelectedDocId(doc.id);
                      setCenterMode('documento');
                    }}
                    className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-left transition-colors ${
                      isSel
                        ? 'bg-sky-100 text-sei-petrolDark font-semibold'
                        : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {doc.externo ? (
                      <SeiPdfIcon size={14} className="shrink-0" />
                    ) : (
                      <SeiCanetaAssinaturaIcon size={14} signed={doc.assinado} className="shrink-0" />
                    )}
                    <span className={`truncate flex-1 ${doc.cancelado ? 'line-through text-slate-400' : ''}`}>
                      {doc.tipo} {doc.numeroArvore ? `${doc.numeroArvore} ` : ''}({doc.numeroSei})
                    </span>
                    {doc.cienciaRegistradaPor.length > 0 && (
                      <span title={`Ciência registrada por: ${doc.cienciaRegistradaPor.join(', ')}`}>
                        <SeiCienciaIcon size={13} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Consultar Andamento */}
            <div className="pt-3 mt-3 border-t border-slate-200 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setCenterMode('andamento');
                  onMarkAndamentoMonitorado();
                }}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded font-semibold ${
                  centerMode === 'andamento'
                    ? 'bg-sky-100 text-sei-petrolDark'
                    : 'hover:bg-slate-100 text-sky-800'
                }`}
              >
                <History size={14} />
                <span>Consultar Andamento ({processo.andamentos.length})</span>
              </button>

              {/* Processos Relacionados */}
              <div className="px-2 pt-2">
                <div className="font-bold text-[11px] uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1">
                  <Link2 size={12} /> Processos Relacionados
                </div>
                {processo.processosRelacionados.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">Nenhum relacionamento</p>
                ) : (
                  <div className="space-y-1">
                    {processo.processosRelacionados.map((relNup) => (
                      <button
                        key={relNup}
                        type="button"
                        onClick={() => onOpenProcesso(relNup)}
                        className="block w-full text-left font-mono text-[11px] text-sky-700 hover:underline px-1.5 py-0.5 rounded hover:bg-sky-50"
                      >
                        {relNup}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* ÁREA CENTRAL (DOCUMENTO / EDITOR / OPERAÇÃO) */}
        <section className="lg:col-span-7 rounded-lg border border-slate-300 bg-white flex flex-col overflow-hidden">
          {/* Barra Superior da Tela do Documento (quando visualizando/editando doc) */}
          {(centerMode === 'documento' || centerMode === 'editar_documento') && selectedDoc && (
            <div className="no-print bg-slate-100 border-b border-slate-300 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {!selectedDoc.externo && !selectedDoc.assinado && !selectedDoc.cancelado && (
                  <button
                    type="button"
                    onClick={() => setCenterMode('editar_documento')}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold border ${
                      centerMode === 'editar_documento'
                        ? 'bg-sei-petrol text-white border-sei-petrol'
                        : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'
                    }`}
                  >
                    <Edit3 size={13} />
                    <span>Editar Conteúdo</span>
                  </button>
                )}

                {!selectedDoc.externo && !selectedDoc.cancelado && (
                  <div className="inline-flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (centerMode === 'editar_documento' && editorRef.current) {
                          onSalvarDocumento(processo.nup, selectedDoc.id, editorRef.current.innerHTML);
                        }
                        setShowSignModal(true);
                      }}
                      className="inline-flex items-center gap-1 rounded bg-amber-400 hover:bg-amber-500 text-slate-950 px-2.5 py-1 text-xs font-bold"
                      title="Assinar Documento (CTRL+SHIFT+A)"
                    >
                      <SeiCanetaAssinaturaIcon size={14} signed={false} />
                      <span>Assinar</span>
                    </button>
                    <TipBadge tipId="doc_assinar" enabled={modoDicas} size={12} />
                  </div>
                )}

                <div className="inline-flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMetaDocTitulo(selectedDoc.titulo);
                      setMetaDocNivel(selectedDoc.nivelAcesso);
                      setShowMetaDocModal(true);
                    }}
                    className="inline-flex items-center gap-1 rounded bg-white hover:bg-slate-50 border border-slate-300 px-2 py-1 text-xs text-slate-700"
                  >
                    <FileText size={13} />
                    <span>Consultar/Alterar</span>
                  </button>
                  <TipBadge tipId="doc_consultar_alterar" enabled={modoDicas} size={12} />
                </div>

                <div className="inline-flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => onFavoritarDocumentoModelo(selectedDoc)}
                    className="inline-flex items-center gap-1 rounded bg-white hover:bg-slate-50 border border-slate-300 px-2 py-1 text-xs text-slate-700"
                    title="Favoritos como modelo"
                  >
                    <Star size={13} className="text-amber-500" />
                    <span>Favoritar Modelo</span>
                  </button>
                  <TipBadge tipId="doc_favorito_modelo" enabled={modoDicas} size={12} />
                </div>

                <div className="inline-flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setShowPrintModal(true)}
                    className="inline-flex items-center gap-1 rounded bg-white hover:bg-slate-50 border border-slate-300 px-2 py-1 text-xs text-slate-700"
                  >
                    <SeiImpressoraIcon size={14} />
                    <span>Imprimir Web</span>
                  </button>
                  <TipBadge tipId="doc_imprimir_web" enabled={modoDicas} size={12} />
                </div>

                <div className="inline-flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setShowAssinaturasModal(true)}
                    className="inline-flex items-center gap-1 rounded bg-white hover:bg-slate-50 border border-slate-300 px-2 py-1 text-xs text-slate-700"
                  >
                    <span>Assinaturas ({selectedDoc.assinaturas.length})</span>
                  </button>
                  <TipBadge tipId="doc_consultar_assinaturas" enabled={modoDicas} size={12} />
                </div>
              </div>

              {!selectedDoc.cancelado && (
                <div>
                  {!selectedDoc.assinado ? (
                    <button
                      type="button"
                      onClick={() => {
                        onExcluirDocumentoLixeira(processo.nup, selectedDoc.id);
                        setCenterMode('resumo');
                      }}
                      className="inline-flex items-center gap-1 rounded bg-red-50 hover:bg-red-100 border border-red-200 px-2 py-1 text-xs text-red-700"
                      title="Excluir rascunho para a Lixeira"
                    >
                      <Trash2 size={13} />
                      <span>Excluir</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowCancelModal(true)}
                      className="inline-flex items-center gap-1 rounded bg-red-50 hover:bg-red-100 border border-red-200 px-2 py-1 text-xs text-red-700"
                      title="Cancelar documento assinado"
                    >
                      <Ban size={13} />
                      <span>Cancelar Doc</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* CONTEÚDO CENTRAL */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* RESUMO DO PROCESSO */}
            {centerMode === 'resumo' && (
              <div className="space-y-4">
                <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-4">
                  <h2 className="text-base font-bold text-sei-petrol mb-2">
                    Resumo do Processo Eletrônico ({processo.nup})
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Tipo de Processo:</span>
                      <strong className="text-slate-800">{processo.tipo}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Data de Autuação / Unidade:</span>
                      <strong className="text-slate-800">
                        {formatDateBR(processo.dataAutuacao)} — {processo.unidadeGeradora}
                      </strong>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-slate-500 block">Especificação:</span>
                      <strong className="text-slate-800">{processo.especificacao || 'Não informada'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Interessados:</span>
                      <strong className="text-slate-800">{processo.interessados.join(', ') || 'Nenhum'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Nível de Acesso:</span>
                      <strong className="text-slate-800">
                        {processo.nivelAcesso}
                        {processo.hipoteseLegal ? ` — ${processo.hipoteseLegal}` : ''}
                      </strong>
                    </div>
                    {processo.observacao && (
                      <div className="sm:col-span-2">
                        <span className="text-slate-500 block">Observações:</span>
                        <p className="text-slate-700">{processo.observacao}</p>
                      </div>
                    )}
                  </div>
                </div>

                {processo.status === 'sobrestado' && (
                  <div className="rounded-lg border border-slate-300 bg-slate-100 p-3 text-xs">
                    <strong>Motivo do Sobrestamento:</strong> {processo.motivoSobrestamento}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setCenterMode('incluir_documento')}
                    className="inline-flex items-center gap-1.5 rounded bg-sei-petrol hover:bg-sei-petrolDark text-white px-3 py-2 text-xs font-semibold"
                  >
                    <Plus size={14} /> Incluir Documento neste Processo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCenterMode('andamento');
                      onMarkAndamentoMonitorado();
                    }}
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-3 py-2 text-xs font-semibold"
                  >
                    <History size={14} /> Ver Linha do Tempo (Consultar Andamento)
                  </button>
                </div>
              </div>
            )}

            {/* VISUALIZAÇÃO DO DOCUMENTO */}
            {centerMode === 'documento' && selectedDoc && (
              <div className="max-w-3xl mx-auto border border-slate-300 rounded-md shadow-sm bg-white p-6 space-y-4">
                <div className="border-b border-slate-200 pb-3 text-center">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                    ORGAO-TREINO (FICTÍCIO) — Unidade {selectedDoc.unidadeGeradora}
                  </p>
                  <h2 className="text-base font-bold text-slate-900 mt-1">
                    {selectedDoc.tipo} nº {selectedDoc.numeroSei}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedDoc.titulo} • Data: {formatDateBR(selectedDoc.dataDocumento)}
                  </p>
                </div>

                {selectedDoc.cancelado ? (
                  <div className="rounded bg-red-50 border border-red-200 p-4 text-xs text-red-800">
                    <strong>DOCUMENTO CANCELADO.</strong> Motivo: {selectedDoc.motivoCancelamento}
                  </div>
                ) : (
                  <div
                    className="prose prose-sm max-w-none text-slate-800 text-[13px] leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: selectedDoc.conteudoHtml }}
                  />
                )}

                {selectedDoc.assinaturas.length > 0 && !selectedDoc.cancelado && (
                  <div className="mt-6 rounded border border-slate-300 bg-slate-50 p-3 space-y-1.5 text-[11px] text-slate-700">
                    {selectedDoc.assinaturas.map((ass) => (
                      <div key={ass.id} className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          Documento assinado eletronicamente por <strong>{ass.nomeExibicao}</strong> ({ass.cargo}), em{' '}
                          {ass.dataHora}, na unidade <strong>{ass.unidade}</strong> ({ass.tipo} — ambiente simulado).
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* EDITOR RICO DO DOCUMENTO */}
            {centerMode === 'editar_documento' && selectedDoc && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded p-2 text-xs">
                  <span className="font-semibold text-amber-900">
                    Editando: {selectedDoc.tipo} ({selectedDoc.numeroSei}) — Rascunho
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const html = editorRef.current ? editorRef.current.innerHTML : editorHtml;
                        onSalvarDocumento(processo.nup, selectedDoc.id, html);
                        onNotify('Documento salvo (CTRL+ALT+S).');
                      }}
                      className="inline-flex items-center gap-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1 font-semibold"
                    >
                      <Save size={13} /> Salvar (CTRL+ALT+S)
                    </button>
                    <TipBadge tipId="doc_salvar" enabled={modoDicas} size={12} />
                    <button
                      type="button"
                      onClick={() => {
                        if (editorRef.current) {
                          onSalvarDocumento(processo.nup, selectedDoc.id, editorRef.current.innerHTML);
                        }
                        setCenterMode('documento');
                      }}
                      className="rounded border border-slate-300 bg-white px-2.5 py-1 text-slate-700"
                    >
                      Concluir Edição
                    </button>
                  </div>
                </div>

                {/* Barra de Formatação + Texto Padrão + Link SEI */}
                <div className="flex flex-wrap items-center gap-1.5 rounded border border-slate-300 bg-slate-100 p-2 text-xs">
                  <button type="button" onClick={() => execEditorCmd('bold')} className="p-1.5 rounded bg-white border hover:bg-slate-50" title="Negrito">
                    <Bold size={13} />
                  </button>
                  <button type="button" onClick={() => execEditorCmd('italic')} className="p-1.5 rounded bg-white border hover:bg-slate-50" title="Itálico">
                    <Italic size={13} />
                  </button>
                  <button type="button" onClick={() => execEditorCmd('underline')} className="p-1.5 rounded bg-white border hover:bg-slate-50" title="Sublinhado">
                    <Underline size={13} />
                  </button>
                  <button type="button" onClick={() => execEditorCmd('insertUnorderedList')} className="p-1.5 rounded bg-white border hover:bg-slate-50" title="Lista">
                    <List size={13} />
                  </button>

                  <span className="h-5 w-px bg-slate-300 mx-1" />

                  <select
                    value={textoPadraoId}
                    onChange={(e) => setTextoPadraoId(e.target.value)}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs max-w-[175px]"
                  >
                    {textosPadrao.map((tp) => (
                      <option key={tp.id} value={tp.id}>
                        Texto Padrão: {tp.nome}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const tp = textosPadrao.find((t) => t.id === textoPadraoId);
                      if (tp) insertHtmlAtCursor(tp.conteudoHtml);
                    }}
                    className="rounded bg-sky-700 hover:bg-sky-800 text-white px-2 py-1 font-semibold"
                  >
                    Inserir Texto Padrão
                  </button>

                  <span className="h-5 w-px bg-slate-300 mx-1" />

                  <select
                    value={linkSeiNup}
                    onChange={(e) => setLinkSeiNup(e.target.value)}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs max-w-[160px]"
                  >
                    {todosProcessos.map((p) => (
                      <option key={p.id} value={p.nup}>
                        {p.nup}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      insertHtmlAtCursor(
                        ` <span style="color:#0369a1;text-decoration:underline;font-weight:600;">Processo SEI nº ${linkSeiNup}</span> `
                      )
                    }
                    className="rounded bg-indigo-700 hover:bg-indigo-800 text-white px-2 py-1 font-semibold"
                  >
                    Inserir Link SEI
                  </button>
                </div>

                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={(e) => setEditorHtml((e.target as HTMLDivElement).innerHTML)}
                  className="min-h-[320px] rounded border border-slate-300 bg-white p-5 text-[13px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-sei-petrol"
                />
              </div>
            )}

            {/* INCLUIR DOCUMENTO (INTERNO OU EXTERNO) */}
            {centerMode === 'incluir_documento' && (
              <form onSubmit={handleCreateDocument} className="space-y-4 max-w-xl">
                <h2 className="text-base font-bold text-slate-800 border-b pb-2">
                  Gerar Documento no Processo {processo.nup}
                </h2>

                <div className="flex gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setNovoModoExterno(false)}
                    className={`flex-1 py-2 px-3 rounded border font-semibold ${
                      !novoModoExterno
                        ? 'bg-sei-petrol text-white border-sei-petrol'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    Documento Interno (Editor SEI)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNovoModoExterno(true)}
                    className={`flex-1 py-2 px-3 rounded border font-semibold ${
                      novoModoExterno
                        ? 'bg-sei-petrol text-white border-sei-petrol'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    Documento Externo (PDF / Anexo Fictício)
                  </button>
                </div>

                {!novoModoExterno ? (
                  <>
                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Tipo de Documento:</label>
                        <select
                          value={novoTipoDoc}
                          onChange={(e) => setNovoTipoDoc(e.target.value)}
                          className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                        >
                          {TIPOS_DOCUMENTO.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Usar Modelo Favorito (opcional):</label>
                        <select
                          value={novoModeloFavId}
                          onChange={(e) => setNovoModeloFavId(e.target.value)}
                          className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                        >
                          <option value="">-- Documento em branco --</option>
                          {modelosFavoritos.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.titulo}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3 rounded border border-slate-200 bg-slate-50 p-3 text-xs">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Formato do Arquivo:</label>
                        <select
                          value={novoFormatoExterno}
                          onChange={(e) => setNovoFormatoExterno(e.target.value)}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5"
                        >
                          <option value="PDF">PDF (Nato-digital / Digitalizado)</option>
                          <option value="DOCX">Planilha / Texto</option>
                          <option value="PNG">Imagem / Comprovante</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Número na Árvore:</label>
                        <input
                          type="text"
                          value={novoNumArvore}
                          onChange={(e) => setNovoNumArvore(e.target.value)}
                          placeholder="Ex.: NF-001"
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Selecionar Arquivo Simulado:</label>
                      <input
                        type="file"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setNovoArquivoExterno(f.name);
                        }}
                        className="block w-full text-xs text-slate-600"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        Arquivo selecionado (simulado): <code>{novoArquivoExterno}</code>
                      </p>
                    </div>
                  </div>
                )}

                <div className="text-xs">
                  <label className="block font-semibold text-slate-700 mb-1">Descrição / Título:</label>
                  <input
                    type="text"
                    value={novoTituloDoc}
                    onChange={(e) => setNovoTituloDoc(e.target.value)}
                    placeholder="Ex.: Encaminhamento para análise técnica"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nível de Acesso:</label>
                    <select
                      value={novoNivelDoc}
                      onChange={(e) => setNovoNivelDoc(e.target.value as NivelAcesso)}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                    >
                      <option value="Publico">Público</option>
                      <option value="Restrito">Restrito</option>
                      <option value="Sigiloso">Sigiloso</option>
                    </select>
                  </div>
                  {novoNivelDoc !== 'Publico' && (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Hipótese Legal:</label>
                      <select
                        value={novoHipoteseDoc}
                        onChange={(e) => setNovoHipoteseDoc(e.target.value)}
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                      >
                        {HIPOTESES_LEGAIS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCenterMode('resumo')}
                    className="px-3 py-1.5 rounded border border-slate-300 text-xs"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                  >
                    Confirmar Dados e Gerar
                  </button>
                </div>
              </form>
            )}

            {/* CONSULTAR ANDAMENTO */}
            {centerMode === 'andamento' && (
              <div className="space-y-3">
                <h2 className="text-base font-bold text-slate-800 border-b pb-2">
                  Histórico Completo — Consultar Andamento
                </h2>
                <div className="space-y-2">
                  {[...processo.andamentos].reverse().map((ev) => (
                    <div key={ev.id} className="rounded border border-slate-200 bg-slate-50 p-2.5 text-xs flex gap-3">
                      <span className="font-mono text-slate-500 shrink-0">{ev.dataHora}</span>
                      <div>
                        <span className="font-bold text-sei-petrol">{ev.unidade}</span> •{' '}
                        <span className="font-medium text-slate-700">{ev.usuario}</span>
                        <p className="text-slate-800 mt-0.5">{ev.descricao}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CONSULTAR / ALTERAR PROCESSO */}
            {centerMode === 'alterar_processo' && (
              <div className="space-y-3 max-w-xl text-xs">
                <h2 className="text-base font-bold text-slate-800 border-b pb-2">
                  Consultar / Alterar Metadados do Processo
                </h2>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Especificação:</label>
                  <input
                    type="text"
                    value={editEspec}
                    onChange={(e) => setEditEspec(e.target.value)}
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Observações desta Unidade:</label>
                  <textarea
                    rows={3}
                    value={editObs}
                    onChange={(e) => setEditObs(e.target.value)}
                    className="w-full rounded border border-slate-300 p-2.5"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nível de Acesso:</label>
                    <select
                      value={editNivel}
                      onChange={(e) => setEditNivel(e.target.value as NivelAcesso)}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                    >
                      <option value="Publico">Público</option>
                      <option value="Restrito">Restrito</option>
                      <option value="Sigiloso">Sigiloso</option>
                    </select>
                  </div>
                  {editNivel !== 'Publico' && (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Hipótese Legal:</label>
                      <select
                        value={editHipotese}
                        onChange={(e) => setEditHipotese(e.target.value)}
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                      >
                        {HIPOTESES_LEGAIS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCenterMode('resumo')}
                    className="px-3 py-1.5 rounded border border-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAlterarProcesso(processo.nup, {
                        especificacao: editEspec,
                        observacao: editObs,
                        nivelAcesso: editNivel,
                        hipoteseLegal: editNivel !== 'Publico' ? editHipotese : undefined,
                      });
                      setCenterMode('resumo');
                    }}
                    className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                  >
                    Salvar Alterações
                  </button>
                </div>
              </div>
            )}

            {/* ORDENAR ÁRVORE */}
            {centerMode === 'ordenar_arvore' && (
              <div className="space-y-3 text-xs">
                <h2 className="text-base font-bold text-slate-800 border-b pb-2">Ordenar Árvore do Processo</h2>
                <div className="space-y-1.5">
                  {docsAtivos.map((d, i) => (
                    <div key={d.id} className="flex items-center justify-between border rounded px-3 py-2 bg-slate-50">
                      <span>
                        <strong>{i + 1}.</strong> {d.tipo} ({d.numeroSei}) — {d.titulo}
                      </span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={i === 0}
                          onClick={() => onReordenarDocumentos(processo.nup, d.id, 'up')}
                          className="p-1 rounded border bg-white disabled:opacity-40"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          disabled={i === docsAtivos.length - 1}
                          onClick={() => onReordenarDocumentos(processo.nup, d.id, 'down')}
                          className="p-1 rounded border bg-white disabled:opacity-40"
                        >
                          <ArrowDown size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COMENTÁRIOS */}
            {centerMode === 'comentarios' && (
              <div className="space-y-3 text-xs">
                <h2 className="text-base font-bold text-slate-800 border-b pb-2">Comentários no Processo</h2>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={novoComentario}
                    onChange={(e) => setNovoComentario(e.target.value)}
                    placeholder="Escreva um comentário colaborativo..."
                    className="flex-1 rounded border border-slate-300 px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!novoComentario.trim()) return;
                      onAdicionarComentario(processo.nup, novoComentario.trim());
                      setNovoComentario('');
                    }}
                    className="px-3 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                  >
                    Comentar
                  </button>
                </div>
                <div className="space-y-2">
                  {processo.comentarios.length === 0 ? (
                    <p className="text-slate-500">Nenhum comentário registrado ainda.</p>
                  ) : (
                    processo.comentarios.map((c) => (
                      <div key={c.id} className="rounded border bg-orange-50/50 border-orange-200 p-2.5">
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <strong className="text-slate-800">
                            {c.autor} ({c.unidade})
                          </strong>
                          <span>{c.dataHora}</span>
                        </div>
                        <p className="text-slate-800">{c.texto}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* PESQUISAR NO PROCESSO */}
            {centerMode === 'pesquisar_processo' && (
              <div className="space-y-3 text-xs">
                <h2 className="text-base font-bold text-slate-800 border-b pb-2">
                  Pesquisar Dentro do Processo {processo.nup}
                </h2>
                <input
                  type="text"
                  value={buscaInterna}
                  onChange={(e) => setBuscaInterna(e.target.value)}
                  placeholder="Digite palavra-chave, número SEI ou tipo de documento..."
                  className="w-full rounded border border-slate-300 px-3 py-2"
                />
                {buscaInterna.trim() && (
                  <div className="space-y-1.5">
                    <p className="font-semibold text-slate-600">{searchMatches.length} documento(s) encontrado(s):</p>
                    {searchMatches.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setSelectedDocId(d.id);
                          setCenterMode('documento');
                        }}
                        className="w-full text-left rounded border p-2.5 hover:bg-sky-50"
                      >
                        <div className="font-bold text-sei-petrol">
                          {d.tipo} ({d.numeroSei}) — {d.titulo}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* OPERAÇÕES DO PROCESSO (DIREITA) */}
        <aside className="no-print lg:col-span-2 rounded-lg border border-slate-300 bg-white flex flex-col overflow-hidden">
          <div className="bg-slate-100 border-b border-slate-300 px-3 py-2 font-bold text-xs text-slate-800">
            Operações do Processo
          </div>
          <div className="p-1.5 space-y-1 overflow-y-auto flex-1">
            {opButtons.map((op) => (
              <div
                key={op.id}
                className={`flex items-center justify-between gap-1 rounded px-2 py-1.5 border transition-colors ${
                  op.active
                    ? 'bg-sky-100 border-sky-300 text-sei-petrolDark font-semibold'
                    : 'border-transparent hover:bg-slate-100 text-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={op.onClick}
                  className="flex items-center gap-2 text-left text-[11px] flex-1 min-w-0"
                >
                  <span className="shrink-0">{op.icon}</span>
                  <span className="truncate">{op.label}</span>
                </button>
                <TipBadge tipId={op.tipId} enabled={modoDicas} size={12} className="shrink-0" />
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* MODAL ASSINATURA ELETRÔNICA (CTRL+SHIFT+A) */}
      {showSignModal && selectedDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmSign}
            className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="bg-sei-petrol text-white px-4 py-3 font-bold text-sm">
              Assinatura de Documento — {selectedDoc.tipo} ({selectedDoc.numeroSei})
            </div>
            <div className="p-4 space-y-3 text-xs">
              <div className="rounded bg-amber-50 border border-amber-200 p-2.5 text-amber-900">
                <strong>Regra do Manual SEI 4.0+:</strong> Após a assinatura eletrônica, o conteúdo do documento torna-se
                imutável. Utilize a senha fictícia de treinamento: <strong>123456</strong>.
              </div>
              {signErro && <div className="rounded bg-red-50 border border-red-200 p-2 text-red-700">{signErro}</div>}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Usuário / Órgão:</label>
                <input
                  type="text"
                  readOnly
                  value={`${usuarioAtual} — ORGAO-TREINO`}
                  className="w-full rounded border border-slate-200 bg-slate-100 px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Cargo / Função:</label>
                <input
                  type="text"
                  value={signCargo}
                  onChange={(e) => setSignCargo(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Senha Eletrônica (Treino: 123456):</label>
                <input
                  type="password"
                  value={signSenha}
                  onChange={(e) => setSignSenha(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSignModal(false)}
                  className="px-3 py-1.5 rounded border border-slate-300"
                >
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-1.5 rounded bg-emerald-700 text-white font-semibold">
                  Assinar Eletronicamente
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL CONSULTAR ASSINATURAS */}
      {showAssinaturasModal && selectedDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border p-4 space-y-3 text-xs">
            <h3 className="font-bold text-sm text-slate-800 border-b pb-2">
              Assinaturas do Documento {selectedDoc.numeroSei}
            </h3>
            {selectedDoc.assinaturas.length === 0 ? (
              <p className="text-slate-500">Este documento ainda não possui assinaturas.</p>
            ) : (
              <div className="space-y-2">
                {selectedDoc.assinaturas.map((a) => (
                  <div key={a.id} className="rounded border p-2.5 bg-slate-50">
                    <div className="font-bold text-slate-800">{a.nomeExibicao}</div>
                    <div>Cargo: {a.cargo}</div>
                    <div>Unidade: {a.unidade}</div>
                    <div>Data/Hora: {a.dataHora} • {a.tipo}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowAssinaturasModal(false)}
                className="px-3 py-1.5 rounded bg-sei-petrol text-white font-semibold"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL IMPRIMIR WEB */}
      {showPrintModal && selectedDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white shadow-2xl border overflow-hidden">
            <div className="no-print bg-slate-100 border-b px-4 py-2.5 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">Visualização Imprimir Web</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1 rounded bg-sei-petrol text-white font-semibold"
                >
                  Imprimir Agora
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrintModal(false)}
                  className="px-3 py-1 rounded border bg-white"
                >
                  Fechar
                </button>
              </div>
            </div>
            <div className="p-8 max-h-[75vh] overflow-y-auto text-sm">
              <p className="text-[10px] text-center text-slate-500 border-b pb-2 mb-4">
                SIMULADOR EDUCACIONAL FICTÍCIO — SEI-Treino (sem validade jurídica)
              </p>
              <h2 className="text-center font-bold text-base mb-4">
                {selectedDoc.tipo} nº {selectedDoc.numeroSei} — Processo {processo.nup}
              </h2>
              <div dangerouslySetInnerHTML={{ __html: selectedDoc.conteudoHtml }} />
            </div>
          </div>
        </div>
      )}

      {/* MODAL ALTERAR METADADOS DO DOCUMENTO */}
      {showMetaDocModal && selectedDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border p-4 space-y-3 text-xs">
            <h3 className="font-bold text-sm text-slate-800 border-b pb-2">
              Consultar / Alterar Documento ({selectedDoc.numeroSei})
            </h3>
            <div>
              <label className="block font-semibold mb-1">Título / Descrição:</label>
              <input
                type="text"
                disabled={selectedDoc.assinado}
                value={metaDocTitulo}
                onChange={(e) => setMetaDocTitulo(e.target.value)}
                className="w-full rounded border px-2.5 py-1.5 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Nível de Acesso:</label>
              <select
                disabled={selectedDoc.assinado}
                value={metaDocNivel}
                onChange={(e) => setMetaDocNivel(e.target.value as NivelAcesso)}
                className="w-full rounded border px-2.5 py-1.5 disabled:bg-slate-100"
              >
                <option value="Publico">Público</option>
                <option value="Restrito">Restrito</option>
                <option value="Sigiloso">Sigiloso</option>
              </select>
            </div>
            {selectedDoc.assinado && (
              <p className="text-amber-700">Documentos assinados não podem ter metadados alterados.</p>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowMetaDocModal(false)} className="px-3 py-1.5 rounded border">
                Fechar
              </button>
              {!selectedDoc.assinado && (
                <button
                  type="button"
                  onClick={() => {
                    onSalvarDocumento(processo.nup, selectedDoc.id, selectedDoc.conteudoHtml, {
                      titulo: metaDocTitulo,
                      nivelAcesso: metaDocNivel,
                    });
                    setShowMetaDocModal(false);
                  }}
                  className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                >
                  Salvar
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL CANCELAR DOCUMENTO ASSINADO */}
      {showCancelModal && selectedDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border p-4 space-y-3 text-xs">
            <h3 className="font-bold text-sm text-red-700 border-b pb-2">
              Cancelar Documento Assinado ({selectedDoc.numeroSei})
            </h3>
            <p className="text-slate-600">
              No SEI 4.0+, documentos assinados não podem ser excluídos para a lixeira; eles são cancelados com registro
              obrigatório de justificativa.
            </p>
            <textarea
              rows={3}
              value={cancelMotivo}
              onChange={(e) => setCancelMotivo(e.target.value)}
              placeholder="Informe o motivo do cancelamento..."
              className="w-full rounded border p-2.5"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCancelModal(false)} className="px-3 py-1.5 rounded border">
                Voltar
              </button>
              <button
                type="button"
                disabled={!cancelMotivo.trim()}
                onClick={() => {
                  onCancelarDocumento(processo.nup, selectedDoc.id, cancelMotivo.trim());
                  setShowCancelModal(false);
                  setCancelMotivo('');
                }}
                className="px-4 py-1.5 rounded bg-red-700 text-white font-semibold disabled:opacity-50"
              >
                Confirmar Cancelamento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
