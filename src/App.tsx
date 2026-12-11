import React, { useEffect, useState } from 'react';
import {
  BaseConhecimentoItem,
  BlocoItem,
  Contato,
  Documento,
  GrupoItem,
  NivelAcesso,
  Processo,
  SeiState,
  TabId,
  UnidadeId,
} from './types/sei';
import { createInitialSeedState, USUARIOS_FICTICIOS } from './data/seedData';
import {
  exportarBackupJson,
  gerarProximoNumeroSei,
  gerarProximoNup,
  nowDateTimeBR,
  todayISO,
} from './utils/exportUtils';
import { LoginScreen } from './components/auth/LoginScreen';
import { TopToolbar } from './components/layout/TopToolbar';
import { SidebarMenu } from './components/layout/SidebarMenu';
import { MissionGuide } from './components/common/MissionGuide';
import { ControleProcessosView } from './components/process/ControleProcessosView';
import { ProcessoView } from './components/process/ProcessoView';
import { ProcessActionModals, ProcessModalType } from './components/process/ProcessActionModals';
import { IniciarProcessoView } from './components/views/IniciarProcessoView';
import { PainelControleView } from './components/views/PainelControleView';
import {
  AcompanhamentoEspecialView,
  ControlePrazosView,
  PontosControleView,
  ProcessosSobrestadosView,
  RetornoProgramadoView,
} from './components/views/MonitoramentoViews';
import {
  BaseConhecimentoView,
  BlocosView,
  ContatosView,
  FavoritosView,
  GruposView,
  LixeiraView,
  MarcadoresView,
  TextosPadraoView,
} from './components/views/GestaoViews';
import { EstatisticasView, PesquisaAvancadaView } from './components/views/AnaliseViews';
import { TopBarModals } from './components/views/TopBarModals';
import { CheckCircle2 } from 'lucide-react';

const STORAGE_KEY = 'sei_treino_state_v1';

function loadInitialState(): SeiState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SeiState;
      if (parsed && Array.isArray(parsed.processos)) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed
  }
  return createInitialSeedState();
}

export function App() {
  const [state, setState] = useState<SeiState>(loadInitialState);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [guideOpen, setGuideOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>(state.config.paginaInicial || 'controle_processos');
  const [openedNup, setOpenedNup] = useState<string | null>(null);
  const [startWithNewDoc, setStartWithNewDoc] = useState(false);
  const [relacionarComNup, setRelacionarComNup] = useState<string | null>(null);
  const [quickSearchQuery, setQuickSearchQuery] = useState('');

  const [processModal, setProcessModal] = useState<{ type: ProcessModalType; nups: string[] }>({
    type: null,
    nups: [],
  });
  const [topModal, setTopModal] = useState<'acessibilidade' | 'novidades' | 'usuario' | 'config' | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const notify = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3500);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Global SEI shortcuts ALT+F2, ALT+F3, ALT+F9
  useEffect(() => {
    if (!state.usuarioLogado || !state.autenticado2FA) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'F2') {
        e.preventDefault();
        setOpenedNup(null);
        setActiveTab('controle_processos');
      } else if (e.altKey && e.key === 'F3') {
        e.preventDefault();
        document.getElementById('sei-quick-search')?.focus();
      } else if (e.altKey && e.key === 'F9') {
        e.preventDefault();
        setSidebarVisible((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.usuarioLogado, state.autenticado2FA]);

  const appendLog = (prev: SeiState, acao: string, unidade = prev.unidadeAtual): SeiState['historicoAcessos'] => [
    ...prev.historicoAcessos,
    {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      usuario: prev.usuarioLogado || 'servidor.treino',
      unidade,
      dataHora: nowDateTimeBR(),
      acao,
    },
  ];

  // === AUTH ===
  if (!state.usuarioLogado || !state.autenticado2FA) {
    return (
      <LoginScreen
        onLoginSuccess={(usuario, orgao) => {
          setState((prev) => ({
            ...prev,
            usuarioLogado: usuario,
            orgao,
            autenticado2FA: true,
            historicoAcessos: [
              ...prev.historicoAcessos,
              {
                id: `hist-${Date.now()}`,
                usuario,
                unidade: prev.unidadeAtual,
                dataHora: nowDateTimeBR(),
                acao: 'Login e 2FA simulado concluídos com sucesso.',
              },
            ],
          }));
          setActiveTab(state.config.paginaInicial || 'controle_processos');
          setOpenedNup(null);
        }}
      />
    );
  }

  const navigateTab = (tab: TabId) => {
    setOpenedNup(null);
    setActiveTab(tab);
    if (tab === 'controle_prazos' || tab === 'retorno_programado' || tab === 'estatisticas') {
      setState((prev) => ({
        ...prev,
        missoes: { ...prev.missoes, monitorarPrazosAndamento: true },
      }));
    }
  };

  const openProcesso = (nup: string, withNewDoc = false) => {
    setStartWithNewDoc(withNewDoc);
    setState((prev) => ({
      ...prev,
      processos: prev.processos.map((p) => {
        if (p.nup !== nup) return p;
        return {
          ...p,
          visualizadoPorUnidade: {
            ...p.visualizadoPorUnidade,
            [prev.unidadeAtual]: true,
          },
        };
      }),
      historicoAcessos: appendLog(prev, `Visualizou processo ${nup}`),
    }));
    setOpenedNup(nup);
  };

  // === HANDLERS DE PROCESSO ===
  const handleCreateProcesso = (payload: {
    tipo: string;
    especificacao: string;
    interessados: string[];
    observacao: string;
    nivelAcesso: NivelAcesso;
    hipoteseLegal?: string;
    relacionarComNup?: string;
  }) => {
    const nup = gerarProximoNup(state.processos);
    const novoProc: Processo = {
      id: `proc-${Date.now()}`,
      nup,
      tipo: payload.tipo,
      especificacao: payload.especificacao,
      interessados: payload.interessados,
      observacao: payload.observacao,
      nivelAcesso: payload.nivelAcesso,
      hipoteseLegal: payload.hipoteseLegal,
      dataAutuacao: todayISO(),
      unidadeGeradora: state.unidadeAtual,
      unidadesAbertas: [state.unidadeAtual],
      colunaPorUnidade: { [state.unidadeAtual]: 'gerados' },
      visualizadoPorUnidade: { [state.unidadeAtual]: true },
      atribuidoPorUnidade: {},
      marcadorPorUnidade: {},
      pontoControlePorUnidade: {},
      anotacaoPorUnidade: {},
      prazoPorUnidade: {},
      status: 'aberto',
      processosRelacionados: payload.relacionarComNup ? [payload.relacionarComNup] : [],
      documentos: [],
      andamentos: [
        {
          id: `and-${Date.now()}`,
          dataHora: nowDateTimeBR(),
          unidade: state.unidadeAtual,
          usuario: state.usuarioLogado || 'servidor.treino',
          descricao: `Processo autuado na unidade ${state.unidadeAtual}.`,
          tipo: 'criacao',
        },
      ],
      comentarios: [],
      cienciaProcessoPor: [],
    };

    setState((prev) => {
      const updatedProcessos = prev.processos.map((p) =>
        payload.relacionarComNup && p.nup === payload.relacionarComNup
          ? { ...p, processosRelacionados: Array.from(new Set([...p.processosRelacionados, nup])) }
          : p
      );
      return {
        ...prev,
        processos: [novoProc, ...updatedProcessos],
        missoes: { ...prev.missoes, criarProcesso: true },
        historicoAcessos: appendLog(prev, `Autuou processo ${nup}`),
      };
    });

    setRelacionarComNup(null);
    setOpenedNup(nup);
    notify(`Processo ${nup} criado com sucesso! Missão 1 concluída.`);
  };

  const handleEnviar = (opts: {
    nups: string[];
    unidadesDestino: UnidadeId[];
    manterAberto: boolean;
    definirRetorno: boolean;
    dataRetorno: string;
  }) => {
    setState((prev) => {
      const novosRetornos = [...prev.retornosProgramados];
      const nextProcs = prev.processos.map((p) => {
        if (!opts.nups.includes(p.nup)) return p;

        let abertas = [...p.unidadesAbertas];
        if (!opts.manterAberto) {
          abertas = abertas.filter((u) => u !== prev.unidadeAtual);
        }
        opts.unidadesDestino.forEach((u) => {
          if (!abertas.includes(u)) abertas.push(u);
          if (opts.definirRetorno) {
            novosRetornos.push({
              id: `ret-${Date.now()}-${u}`,
              nup: p.nup,
              unidadeOrigem: prev.unidadeAtual,
              unidadeDestino: u,
              dataPrazo: opts.dataRetorno,
              devolvido: false,
              observacao: `Enviado de ${prev.unidadeAtual} para ${u}.`,
            });
          }
        });

        const nextColuna = { ...p.colunaPorUnidade };
        const nextVis = { ...p.visualizadoPorUnidade };
        opts.unidadesDestino.forEach((u) => {
          nextColuna[u] = 'recebidos';
          nextVis[u] = false; // fica vermelho na unidade destino!
        });

        return {
          ...p,
          unidadesAbertas: abertas,
          colunaPorUnidade: nextColuna,
          visualizadoPorUnidade: nextVis,
          alertaNovidadeDocumento: false,
          andamentos: [
            ...p.andamentos,
            {
              id: `and-${Date.now()}-${Math.random()}`,
              dataHora: nowDateTimeBR(),
              unidade: prev.unidadeAtual,
              usuario: prev.usuarioLogado || 'servidor.treino',
              descricao: `Processo remetido para ${opts.unidadesDestino.join(', ')}${
                opts.manterAberto ? ' (mantido aberto na unidade remetente)' : ''
              }${opts.definirRetorno ? ` com Retorno Programado até ${opts.dataRetorno}` : ''}.`,
              tipo: 'envio' as const,
            },
          ],
        };
      });

      return {
        ...prev,
        processos: nextProcs,
        retornosProgramados: novosRetornos,
        missoes: { ...prev.missoes, tramitarProcesso: true },
        historicoAcessos: appendLog(prev, `Enviou ${opts.nups.join(', ')} para ${opts.unidadesDestino.join(', ')}`),
      };
    });

    if (!opts.manterAberto && openedNup && opts.nups.includes(openedNup)) {
      setOpenedNup(null);
      setActiveTab('controle_processos');
    }
    notify(`Tramitação concluída para ${opts.unidadesDestino.join(', ')}!`);
  };

  const handleConcluirProcessos = (nups: string[]) => {
    setState((prev) => ({
      ...prev,
      processos: prev.processos.map((p) => {
        if (!nups.includes(p.nup)) return p;
        return {
          ...p,
          unidadesAbertas: p.unidadesAbertas.filter((u) => u !== prev.unidadeAtual),
          andamentos: [
            ...p.andamentos,
            {
              id: `and-${Date.now()}-${Math.random()}`,
              dataHora: nowDateTimeBR(),
              unidade: prev.unidadeAtual,
              usuario: prev.usuarioLogado || 'servidor.treino',
              descricao: `Processo concluído na unidade ${prev.unidadeAtual}.`,
              tipo: 'conclusao' as const,
            },
          ],
        };
      }),
    }));
    notify(`${nups.length} processo(s) concluído(s) na unidade ${state.unidadeAtual}.`);
  };

  const handleIncluirDocumento = (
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
  ): string => {
    const newId = `doc-${Date.now()}`;
    const numeroSei = gerarProximoNumeroSei(state.processos);

    setState((prev) => ({
      ...prev,
      processos: prev.processos.map((p) => {
        if (p.nup !== nup) return p;
        const maxOrdem = p.documentos.reduce((m, d) => Math.max(m, d.ordem), 0);
        const novoDoc: Documento = {
          id: newId,
          numeroSei,
          tipo: payload.tipo,
          titulo: payload.titulo,
          numeroArvore: payload.numeroArvore,
          externo: payload.externo,
          nomeArquivoExterno: payload.nomeArquivoExterno,
          formatoExterno: payload.formatoExterno,
          dataDocumento: todayISO(),
          unidadeGeradora: prev.unidadeAtual,
          autor: prev.usuarioLogado || 'servidor.treino',
          conteudoHtml: payload.conteudoHtml,
          nivelAcesso: payload.nivelAcesso,
          hipoteseLegal: payload.hipoteseLegal,
          assinado: false,
          assinaturas: [],
          cienciaRegistradaPor: [],
          ordem: maxOrdem + 1,
        };
        return {
          ...p,
          alertaNovidadeDocumento: true,
          documentos: [...p.documentos, novoDoc],
          andamentos: [
            ...p.andamentos,
            {
              id: `and-${Date.now()}`,
              dataHora: nowDateTimeBR(),
              unidade: prev.unidadeAtual,
              usuario: prev.usuarioLogado || 'servidor.treino',
              descricao: `Documento ${payload.tipo} (${numeroSei}) incluído na árvore.`,
              tipo: 'documento' as const,
            },
          ],
        };
      }),
      missoes: { ...prev.missoes, incluirDocumento: true },
      historicoAcessos: appendLog(prev, `Incluiu documento ${numeroSei} em ${nup}`),
    }));

    notify(`Documento ${payload.tipo} (${numeroSei}) incluído!`);
    return newId;
  };

  const handleAssinarDocumento = (nup: string, docId: string, cargo: string) => {
    const userObj = USUARIOS_FICTICIOS.find((u) => u.login === state.usuarioLogado);
    setState((prev) => ({
      ...prev,
      processos: prev.processos.map((p) => {
        if (p.nup !== nup) return p;
        let docLabel = '';
        const docs = p.documentos.map((d) => {
          if (d.id !== docId) return d;
          docLabel = `${d.tipo} (${d.numeroSei})`;
          return {
            ...d,
            assinado: true,
            assinaturas: [
              ...d.assinaturas,
              {
                id: `ass-${Date.now()}`,
                usuario: prev.usuarioLogado || 'servidor.treino',
                nomeExibicao: userObj?.nome || 'Servidor(a) de Treinamento',
                cargo,
                unidade: prev.unidadeAtual,
                dataHora: nowDateTimeBR(),
                tipo: 'Eletronica (Senha)' as const,
              },
            ],
          };
        });
        return {
          ...p,
          alertaNovidadeDocumento: true,
          documentos: docs,
          andamentos: [
            ...p.andamentos,
            {
              id: `and-${Date.now()}`,
              dataHora: nowDateTimeBR(),
              unidade: prev.unidadeAtual,
              usuario: prev.usuarioLogado || 'servidor.treino',
              descricao: `Documento ${docLabel} assinado eletronicamente.`,
              tipo: 'assinatura' as const,
            },
          ],
        };
      }),
      missoes: { ...prev.missoes, assinarDocumento: true },
      historicoAcessos: appendLog(prev, `Assinou documento em ${nup}`),
    }));
    notify('Documento assinado eletronicamente com sucesso!');
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SeiState;
        if (!parsed || !Array.isArray(parsed.processos)) {
          alert('Arquivo JSON inválido para o SEI-Treino.');
          return;
        }
        setState({ ...parsed, usuarioLogado: state.usuarioLogado, autenticado2FA: true });
        setOpenedNup(null);
        notify('Backup JSON importado com sucesso!');
      } catch {
        alert('Erro ao ler arquivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetAmbiente = () => {
    if (!window.confirm('Deseja restaurar todos os processos, contatos e missões para o estado inicial de treino?')) {
      return;
    }
    const fresh = createInitialSeedState();
    fresh.usuarioLogado = state.usuarioLogado;
    fresh.autenticado2FA = true;
    setState(fresh);
    setOpenedNup(null);
    setActiveTab('controle_processos');
    notify('Ambiente restaurado para os 6 cenários iniciais de monitoramento.');
  };

  const openedProcesso = openedNup ? state.processos.find((p) => p.nup === openedNup) || null : null;

  return (
    <div className="min-h-screen h-screen flex flex-col bg-slate-100 text-slate-900 overflow-hidden">
      <TopToolbar
        tema={state.config.tema}
        orgao={state.orgao}
        usuario={state.usuarioLogado}
        unidadeAtual={state.unidadeAtual}
        modoDicas={state.modoDicas}
        onToggleMenu={() => setSidebarVisible((v) => !v)}
        onQuickSearch={(q) => {
          setQuickSearchQuery(q);
          setOpenedNup(null);
          setActiveTab('pesquisa_avancada');
        }}
        onChangeUnidade={(u) => {
          setState((prev) => ({
            ...prev,
            unidadeAtual: u,
            historicoAcessos: appendLog(prev, `Alterou unidade para ${u}`, u),
          }));
          setOpenedNup(null);
          notify(`Unidade alterada para ${u}.`);
        }}
        onGoControle={() => navigateTab('controle_processos')}
        onGoPainel={() => navigateTab('painel_controle')}
        onOpenModal={(m) => setTopModal(m)}
        onLogout={() => setState((prev) => ({ ...prev, usuarioLogado: null, autenticado2FA: false }))}
        onToggleModoDicas={() => setState((prev) => ({ ...prev, modoDicas: !prev.modoDicas }))}
        onExportJson={() => {
          exportarBackupJson(state);
          notify('Backup JSON exportado!');
        }}
        onImportJson={handleImportJson}
        onResetAmbiente={handleResetAmbiente}
      />

      {/* Corpo Principal: Menu Lateral + Conteúdo + Guia Passo a Passo */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <SidebarMenu
          visible={sidebarVisible}
          activeTab={activeTab}
          modoDicas={state.modoDicas}
          onSelectTab={navigateTab}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-5">
          {openedProcesso ? (
            <ProcessoView
              processo={openedProcesso}
              todosProcessos={state.processos}
              unidadeAtual={state.unidadeAtual}
              usuarioAtual={state.usuarioLogado}
              modoDicas={state.modoDicas}
              textosPadrao={state.textosPadrao}
              favoritos={state.favoritos}
              startWithNewDoc={startWithNewDoc}
              onClearStartWithNewDoc={() => setStartWithNewDoc(false)}
              onBackToControle={() => {
                setOpenedNup(null);
                setActiveTab('controle_processos');
              }}
              onOpenProcesso={(nup) => openProcesso(nup)}
              onOpenModal={(type, nups) => setProcessModal({ type, nups })}
              onIniciarRelacionado={(nupBase) => {
                setRelacionarComNup(nupBase);
                setOpenedNup(null);
                setActiveTab('iniciar_processo');
              }}
              onAlterarProcesso={(nup, patch) => {
                setState((prev) => ({
                  ...prev,
                  processos: prev.processos.map((p) => (p.nup === nup ? { ...p, ...patch } : p)),
                }));
                notify('Metadados do processo atualizados.');
              }}
              onRegistrarCiencia={(nup, docId) => {
                setState((prev) => ({
                  ...prev,
                  processos: prev.processos.map((p) => {
                    if (p.nup !== nup) return p;
                    const u = prev.usuarioLogado || 'servidor.treino';
                    const docs = docId
                      ? p.documentos.map((d) =>
                          d.id === docId
                            ? { ...d, cienciaRegistradaPor: Array.from(new Set([...d.cienciaRegistradaPor, u])) }
                            : d
                        )
                      : p.documentos;
                    return {
                      ...p,
                      documentos: docs,
                      cienciaProcessoPor: Array.from(new Set([...p.cienciaProcessoPor, u])),
                      andamentos: [
                        ...p.andamentos,
                        {
                          id: `and-${Date.now()}`,
                          dataHora: nowDateTimeBR(),
                          unidade: prev.unidadeAtual,
                          usuario: u,
                          descricao: docId ? 'Registrada ciência em documento do processo.' : 'Registrada ciência no processo.',
                          tipo: 'ciencia' as const,
                        },
                      ],
                    };
                  }),
                }));
                notify('Ciência registrada!');
              }}
              onToggleFavoritoProcesso={(proc) => {
                setState((prev) => {
                  const exists = prev.favoritos.some((f) => f.tipo === 'processo' && f.nup === proc.nup);
                  return {
                    ...prev,
                    favoritos: exists
                      ? prev.favoritos.filter((f) => !(f.tipo === 'processo' && f.nup === proc.nup))
                      : [
                          {
                            id: `fav-${Date.now()}`,
                            tipo: 'processo',
                            titulo: proc.especificacao || proc.tipo,
                            nup: proc.nup,
                            dataFavoritado: nowDateTimeBR(),
                          },
                          ...prev.favoritos,
                        ],
                  };
                });
                notify('Lista de Favoritos atualizada.');
              }}
              onFavoritarDocumentoModelo={(doc) => {
                setState((prev) => ({
                  ...prev,
                  favoritos: [
                    {
                      id: `fav-mod-${Date.now()}`,
                      tipo: 'modelo_documento',
                      titulo: doc.titulo,
                      tipoDocumento: doc.tipo,
                      conteudoHtml: doc.conteudoHtml,
                      dataFavoritado: nowDateTimeBR(),
                    },
                    ...prev.favoritos,
                  ],
                }));
                notify(`Modelo "${doc.titulo}" salvo em Favoritos!`);
              }}
              onDuplicarProcesso={(nup) => {
                const orig = state.processos.find((p) => p.nup === nup);
                if (!orig) return;
                const novoNup = gerarProximoNup(state.processos);
                let seqSei = parseInt(gerarProximoNumeroSei(state.processos), 10);
                const clonedDocs: Documento[] = orig.documentos
                  .filter((d) => !d.excluidoParaLixeira && !d.cancelado)
                  .map((d, i) => ({
                    ...d,
                    id: `doc-dup-${Date.now()}-${i}`,
                    numeroSei: String(seqSei++).padStart(7, '0'),
                    assinado: false,
                    assinaturas: [],
                    cienciaRegistradaPor: [],
                    dataDocumento: todayISO(),
                    unidadeGeradora: state.unidadeAtual,
                  }));
                const dup: Processo = {
                  ...orig,
                  id: `proc-dup-${Date.now()}`,
                  nup: novoNup,
                  especificacao: `[CÓPIA] ${orig.especificacao}`,
                  dataAutuacao: todayISO(),
                  unidadeGeradora: state.unidadeAtual,
                  unidadesAbertas: [state.unidadeAtual],
                  colunaPorUnidade: { [state.unidadeAtual]: 'gerados' },
                  visualizadoPorUnidade: { [state.unidadeAtual]: true },
                  atribuidoPorUnidade: {},
                  marcadorPorUnidade: {},
                  pontoControlePorUnidade: {},
                  anotacaoPorUnidade: {},
                  prazoPorUnidade: {},
                  documentos: clonedDocs,
                  andamentos: [
                    {
                      id: `and-${Date.now()}`,
                      dataHora: nowDateTimeBR(),
                      unidade: state.unidadeAtual,
                      usuario: state.usuarioLogado || 'servidor.treino',
                      descricao: `Processo duplicado a partir de ${orig.nup}.`,
                      tipo: 'criacao',
                    },
                  ],
                  comentarios: [],
                  processosRelacionados: [orig.nup],
                };
                setState((prev) => ({ ...prev, processos: [dup, ...prev.processos] }));
                openProcesso(novoNup);
                notify(`Processo duplicado como ${novoNup}!`);
              }}
              onRemoverSobrestamento={(nup) => {
                setState((prev) => ({
                  ...prev,
                  processos: prev.processos.map((p) =>
                    p.nup === nup
                      ? {
                          ...p,
                          status: 'aberto',
                          motivoSobrestamento: undefined,
                          andamentos: [
                            ...p.andamentos,
                            {
                              id: `and-${Date.now()}`,
                              dataHora: nowDateTimeBR(),
                              unidade: prev.unidadeAtual,
                              usuario: prev.usuarioLogado || 'servidor.treino',
                              descricao: 'Sobrestamento removido; processo retomado.',
                              tipo: 'sobrestamento' as const,
                            },
                          ],
                        }
                      : p
                  ),
                }));
                notify('Sobrestamento removido!');
              }}
              onReordenarDocumentos={(nup, docId, dir) => {
                setState((prev) => ({
                  ...prev,
                  processos: prev.processos.map((p) => {
                    if (p.nup !== nup) return p;
                    const ativos = p.documentos.filter((d) => !d.excluidoParaLixeira).sort((a, b) => a.ordem - b.ordem);
                    const idx = ativos.findIndex((d) => d.id === docId);
                    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
                    if (idx < 0 || swapIdx < 0 || swapIdx >= ativos.length) return p;
                    const a = ativos[idx];
                    const b = ativos[swapIdx];
                    const nextDocs = p.documentos.map((d) => {
                      if (d.id === a.id) return { ...d, ordem: b.ordem };
                      if (d.id === b.id) return { ...d, ordem: a.ordem };
                      return d;
                    });
                    return { ...p, documentos: nextDocs };
                  }),
                }));
              }}
              onAdicionarComentario={(nup, texto) => {
                setState((prev) => ({
                  ...prev,
                  processos: prev.processos.map((p) =>
                    p.nup === nup
                      ? {
                          ...p,
                          comentarios: [
                            {
                              id: `com-${Date.now()}`,
                              autor: prev.usuarioLogado || 'servidor.treino',
                              unidade: prev.unidadeAtual,
                              dataHora: nowDateTimeBR(),
                              texto,
                            },
                            ...p.comentarios,
                          ],
                        }
                      : p
                  ),
                }));
              }}
              onIncluirDocumento={handleIncluirDocumento}
              onSalvarDocumento={(nup, docId, html, meta) => {
                setState((prev) => ({
                  ...prev,
                  processos: prev.processos.map((p) =>
                    p.nup === nup
                      ? {
                          ...p,
                          documentos: p.documentos.map((d) =>
                            d.id === docId ? { ...d, conteudoHtml: html, ...meta } : d
                          ),
                        }
                      : p
                  ),
                }));
              }}
              onAssinarDocumento={handleAssinarDocumento}
              onExcluirDocumentoLixeira={(nup, docId) => {
                setState((prev) => ({
                  ...prev,
                  processos: prev.processos.map((p) =>
                    p.nup === nup
                      ? {
                          ...p,
                          documentos: p.documentos.map((d) =>
                            d.id === docId ? { ...d, excluidoParaLixeira: true, dataExclusao: nowDateTimeBR() } : d
                          ),
                        }
                      : p
                  ),
                }));
                notify('Rascunho movido para a Lixeira.');
              }}
              onCancelarDocumento={(nup, docId, motivo) => {
                setState((prev) => ({
                  ...prev,
                  processos: prev.processos.map((p) =>
                    p.nup === nup
                      ? {
                          ...p,
                          documentos: p.documentos.map((d) =>
                            d.id === docId ? { ...d, cancelado: true, motivoCancelamento: motivo } : d
                          ),
                          andamentos: [
                            ...p.andamentos,
                            {
                              id: `and-${Date.now()}`,
                              dataHora: nowDateTimeBR(),
                              unidade: prev.unidadeAtual,
                              usuario: prev.usuarioLogado || 'servidor.treino',
                              descricao: `Documento cancelado. Motivo: ${motivo}`,
                              tipo: 'documento' as const,
                            },
                          ],
                        }
                      : p
                  ),
                }));
                notify('Documento assinado cancelado com termo registrado.');
              }}
              onNotify={notify}
              onMarkAndamentoMonitorado={() =>
                setState((prev) => ({
                  ...prev,
                  missoes: { ...prev.missoes, monitorarPrazosAndamento: true },
                }))
              }
            />
          ) : (
            <>
              {activeTab === 'controle_processos' && (
                <ControleProcessosView
                  processos={state.processos}
                  retornos={state.retornosProgramados}
                  unidadeAtual={state.unidadeAtual}
                  usuarioAtual={state.usuarioLogado}
                  marcadores={state.marcadores}
                  pontosControle={state.pontosControle}
                  config={state.config}
                  modoDicas={state.modoDicas}
                  onUpdateColunasDetalhadas={(colunasDetalhadas) =>
                    setState((prev) => ({ ...prev, config: { ...prev.config, colunasDetalhadas } }))
                  }
                  onOpenProcesso={(nup) => openProcesso(nup)}
                  onOpenModal={(type, nups) => setProcessModal({ type, nups })}
                  onConcluirProcessos={handleConcluirProcessos}
                  onIncluirDocumentoDireto={(nup) => openProcesso(nup, true)}
                />
              )}

              {activeTab === 'iniciar_processo' && (
                <IniciarProcessoView
                  unidadeAtual={state.unidadeAtual}
                  contatos={state.contatos}
                  modoDicas={state.modoDicas}
                  relacionarComNup={relacionarComNup}
                  onClearRelacionar={() => setRelacionarComNup(null)}
                  onCreateProcesso={handleCreateProcesso}
                />
              )}

              {activeTab === 'painel_controle' && (
                <PainelControleView
                  processos={state.processos}
                  retornos={state.retornosProgramados}
                  pontosControle={state.pontosControle}
                  unidadeAtual={state.unidadeAtual}
                  usuarioAtual={state.usuarioLogado}
                  modoDicas={state.modoDicas}
                  onOpenProcesso={(nup) => openProcesso(nup)}
                  onNavigateTab={navigateTab}
                />
              )}

              {activeTab === 'acompanhamento_especial' && (
                <AcompanhamentoEspecialView
                  acompanhamentos={state.acompanhamentos}
                  processos={state.processos}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  onOpenProcesso={(nup) => openProcesso(nup)}
                  onRemoverAcompanhamento={(id) =>
                    setState((prev) => ({
                      ...prev,
                      acompanhamentos: prev.acompanhamentos.filter((a) => a.id !== id),
                    }))
                  }
                />
              )}

              {activeTab === 'controle_prazos' && (
                <ControlePrazosView
                  processos={state.processos}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  onOpenProcesso={(nup) => openProcesso(nup)}
                  onTogglePrazoConcluido={(nup) =>
                    setState((prev) => ({
                      ...prev,
                      processos: prev.processos.map((p) => {
                        if (p.nup !== nup) return p;
                        const pr = p.prazoPorUnidade[prev.unidadeAtual];
                        if (!pr) return p;
                        return {
                          ...p,
                          prazoPorUnidade: {
                            ...p.prazoPorUnidade,
                            [prev.unidadeAtual]: {
                              ...pr,
                              concluido: !pr.concluido,
                              dataConclusao: !pr.concluido ? todayISO() : undefined,
                            },
                          },
                        };
                      }),
                    }))
                  }
                />
              )}

              {activeTab === 'retorno_programado' && (
                <RetornoProgramadoView
                  retornos={state.retornosProgramados}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  onOpenProcesso={(nup) => openProcesso(nup)}
                  onMarcarDevolvido={(id) => {
                    setState((prev) => ({
                      ...prev,
                      retornosProgramados: prev.retornosProgramados.map((r) =>
                        r.id === id ? { ...r, devolvido: true, dataDevolucao: todayISO() } : r
                      ),
                    }));
                    notify('Devolução do Retorno Programado registrada!');
                  }}
                />
              )}

              {activeTab === 'processos_sobrestados' && (
                <ProcessosSobrestadosView
                  processos={state.processos}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  onOpenProcesso={(nup) => openProcesso(nup)}
                  onRemoverSobrestamento={(nup) => {
                    setState((prev) => ({
                      ...prev,
                      processos: prev.processos.map((p) =>
                        p.nup === nup ? { ...p, status: 'aberto', motivoSobrestamento: undefined } : p
                      ),
                    }));
                    notify('Sobrestamento removido!');
                  }}
                />
              )}

              {activeTab === 'pontos_controle' && (
                <PontosControleView
                  pontosControle={state.pontosControle}
                  processos={state.processos}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  onAddPontoControle={(nome, cor, descricao) =>
                    setState((prev) => ({
                      ...prev,
                      pontosControle: [
                        ...prev.pontosControle,
                        { id: `pc-${Date.now()}`, nome, cor, descricao, unidade: prev.unidadeAtual },
                      ],
                    }))
                  }
                  onDeletePontoControle={(id) =>
                    setState((prev) => ({
                      ...prev,
                      pontosControle: prev.pontosControle.filter((pc) => pc.id !== id),
                    }))
                  }
                  onOpenProcesso={(nup) => openProcesso(nup)}
                />
              )}

              {activeTab === 'base_conhecimento' && (
                <BaseConhecimentoView
                  itens={state.baseConhecimento}
                  modoDicas={state.modoDicas}
                  onAddBase={(item: Omit<BaseConhecimentoItem, 'id' | 'atualizadoEm'>) =>
                    setState((prev) => ({
                      ...prev,
                      baseConhecimento: [
                        { ...item, id: `bc-${Date.now()}`, atualizadoEm: nowDateTimeBR() },
                        ...prev.baseConhecimento,
                      ],
                    }))
                  }
                />
              )}

              {activeTab === 'blocos' && (
                <BlocosView
                  blocos={state.blocos}
                  processos={state.processos}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  onCreateBloco={(tipo, descricao, unidadeDisp) => {
                    const num = String(state.blocos.length + 1).padStart(4, '0');
                    const novo: BlocoItem = {
                      id: `blc-${Date.now()}`,
                      numero: num,
                      tipo,
                      descricao,
                      unidadeCriadora: state.unidadeAtual,
                      unidadesDisponibilizadas: unidadeDisp ? [unidadeDisp] : [],
                      estado: 'Aberto',
                      processosNups: [],
                      documentosIds: [],
                      dataCriacao: nowDateTimeBR(),
                    };
                    setState((prev) => ({ ...prev, blocos: [novo, ...prev.blocos] }));
                    notify(`Bloco #${num} criado!`);
                  }}
                  onDisponibilizarBloco={(blocoId) => {
                    setState((prev) => ({
                      ...prev,
                      blocos: prev.blocos.map((b) => (b.id === blocoId ? { ...b, estado: 'Disponibilizado' } : b)),
                    }));
                    notify('Bloco de Assinatura disponibilizado para a unidade destinatária!');
                  }}
                  onAssinarBlocoEmLote={(blocoId) => {
                    const bloco = state.blocos.find((b) => b.id === blocoId);
                    if (!bloco) return;
                    const userObj = USUARIOS_FICTICIOS.find((u) => u.login === state.usuarioLogado);
                    let count = 0;
                    setState((prev) => ({
                      ...prev,
                      processos: prev.processos.map((p) => {
                        if (!bloco.processosNups.includes(p.nup)) return p;
                        const docs = p.documentos.map((d) => {
                          if (d.externo || d.cancelado || d.excluidoParaLixeira || d.assinado) return d;
                          count++;
                          return {
                            ...d,
                            assinado: true,
                            assinaturas: [
                              ...d.assinaturas,
                              {
                                id: `ass-blc-${Date.now()}-${Math.random()}`,
                                usuario: prev.usuarioLogado || 'servidor.treino',
                                nomeExibicao: userObj?.nome || 'Servidor(a) de Treinamento',
                                cargo: userObj?.cargo || 'Analista (Fictício)',
                                unidade: prev.unidadeAtual,
                                dataHora: nowDateTimeBR(),
                                tipo: 'Bloco de Assinatura' as const,
                              },
                            ],
                          };
                        });
                        return { ...p, documentos: docs };
                      }),
                      blocos: prev.blocos.map((b) => (b.id === blocoId ? { ...b, estado: 'Concluido' } : b)),
                      missoes: { ...prev.missoes, assinarDocumento: true },
                    }));
                    notify(
                      count > 0
                        ? `${count} documento(s) assinado(s) em lote no Bloco #${bloco.numero}!`
                        : `Bloco #${bloco.numero} concluído (sem rascunhos pendentes).`
                    );
                  }}
                  onOpenProcesso={(nup) => openProcesso(nup)}
                />
              )}

              {activeTab === 'contatos' && (
                <ContatosView
                  contatos={state.contatos}
                  modoDicas={state.modoDicas}
                  onAddContato={(c: Omit<Contato, 'id'>) =>
                    setState((prev) => ({ ...prev, contatos: [{ ...c, id: `cont-${Date.now()}` }, ...prev.contatos] }))
                  }
                  onDeleteContato={(id) =>
                    setState((prev) => ({ ...prev, contatos: prev.contatos.filter((c) => c.id !== id) }))
                  }
                />
              )}

              {activeTab === 'favoritos' && (
                <FavoritosView
                  favoritos={state.favoritos}
                  modoDicas={state.modoDicas}
                  onOpenProcesso={(nup) => openProcesso(nup)}
                  onRemoveFavorito={(id) =>
                    setState((prev) => ({ ...prev, favoritos: prev.favoritos.filter((f) => f.id !== id) }))
                  }
                />
              )}

              {activeTab === 'grupos' && (
                <GruposView
                  grupos={state.grupos}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  onAddGrupo={(nome, categoria: GrupoItem['categoria'], membros) =>
                    setState((prev) => ({
                      ...prev,
                      grupos: [
                        ...prev.grupos,
                        { id: `grp-${Date.now()}`, nome, categoria, membros, unidade: prev.unidadeAtual },
                      ],
                    }))
                  }
                  onDeleteGrupo={(id) =>
                    setState((prev) => ({ ...prev, grupos: prev.grupos.filter((g) => g.id !== id) }))
                  }
                />
              )}

              {activeTab === 'lixeira' && (
                <LixeiraView
                  processos={state.processos}
                  modoDicas={state.modoDicas}
                  onRestaurarDocumento={(nup, docId) => {
                    setState((prev) => ({
                      ...prev,
                      processos: prev.processos.map((p) =>
                        p.nup === nup
                          ? {
                              ...p,
                              documentos: p.documentos.map((d) =>
                                d.id === docId ? { ...d, excluidoParaLixeira: false } : d
                              ),
                            }
                          : p
                      ),
                    }));
                    notify('Documento restaurado da Lixeira para a árvore do processo!');
                  }}
                />
              )}

              {activeTab === 'marcadores' && (
                <MarcadoresView
                  marcadores={state.marcadores}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  onAddMarcador={(nome, cor, descricao) =>
                    setState((prev) => ({
                      ...prev,
                      marcadores: [
                        ...prev.marcadores,
                        { id: `marc-${Date.now()}`, nome, cor, descricao, unidade: prev.unidadeAtual },
                      ],
                    }))
                  }
                  onDeleteMarcador={(id) =>
                    setState((prev) => ({
                      ...prev,
                      marcadores: prev.marcadores.filter((m) => m.id !== id),
                    }))
                  }
                />
              )}

              {activeTab === 'textos_padrao' && (
                <TextosPadraoView
                  textosPadrao={state.textosPadrao}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  onAddTextoPadrao={(nome, descricao, conteudoHtml) =>
                    setState((prev) => ({
                      ...prev,
                      textosPadrao: [
                        ...prev.textosPadrao,
                        { id: `tp-${Date.now()}`, nome, descricao, conteudoHtml, unidade: prev.unidadeAtual },
                      ],
                    }))
                  }
                  onDeleteTextoPadrao={(id) =>
                    setState((prev) => ({
                      ...prev,
                      textosPadrao: prev.textosPadrao.filter((t) => t.id !== id),
                    }))
                  }
                />
              )}

              {activeTab === 'estatisticas' && (
                <EstatisticasView
                  processos={state.processos}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                />
              )}

              {activeTab === 'pesquisa_avancada' && (
                <PesquisaAvancadaView
                  processos={state.processos}
                  marcadores={state.marcadores}
                  unidadeAtual={state.unidadeAtual}
                  modoDicas={state.modoDicas}
                  initialQuery={quickSearchQuery}
                  onOpenProcesso={(nup) => openProcesso(nup)}
                />
              )}
            </>
          )}
        </main>

        {/* Painel Lateral Retrátil "Guia Passo a Passo" */}
        <MissionGuide
          missoes={state.missoes}
          open={guideOpen}
          onToggleOpen={() => setGuideOpen((v) => !v)}
          onNavigateTab={navigateTab}
          onResetMissoes={() =>
            setState((prev) => ({
              ...prev,
              missoes: {
                criarProcesso: false,
                incluirDocumento: false,
                assinarDocumento: false,
                tramitarProcesso: false,
                monitorarPrazosAndamento: false,
              },
            }))
          }
        />
      </div>

      {/* Rodapé Institucional Discreto */}
      <footer className="no-print bg-white border-t border-slate-300 px-4 py-1 text-center text-[11px] text-slate-500">
        SIMULADOR EDUCACIONAL FICTÍCIO — Ambiente de treinamento baseado no Manual do SEI (dados fictícios sem validade jurídica) • Armazenamento local (localStorage)
      </footer>

      {/* Modais de Ações do Processo */}
      <ProcessActionModals
        modalType={processModal.type}
        targetNups={processModal.nups}
        unidadeAtual={state.unidadeAtual}
        processos={state.processos}
        blocos={state.blocos}
        grupos={state.grupos}
        marcadores={state.marcadores}
        pontosControle={state.pontosControle}
        onClose={() => setProcessModal({ type: null, nups: [] })}
        onEnviar={handleEnviar}
        onAtualizarAndamento={(nups, descricao) => {
          setState((prev) => ({
            ...prev,
            processos: prev.processos.map((p) =>
              nups.includes(p.nup)
                ? {
                    ...p,
                    andamentos: [
                      ...p.andamentos,
                      {
                        id: `and-${Date.now()}-${Math.random()}`,
                        dataHora: nowDateTimeBR(),
                        unidade: prev.unidadeAtual,
                        usuario: prev.usuarioLogado || 'servidor.treino',
                        descricao,
                        tipo: 'andamento' as const,
                      },
                    ],
                  }
                : p
            ),
          }));
          notify('Andamento atualizado!');
        }}
        onAtribuir={(nups, usuario) => {
          setState((prev) => ({
            ...prev,
            processos: prev.processos.map((p) =>
              nups.includes(p.nup)
                ? {
                    ...p,
                    atribuidoPorUnidade: {
                      ...p.atribuidoPorUnidade,
                      [prev.unidadeAtual]: usuario || undefined,
                    },
                  }
                : p
            ),
          }));
          notify(usuario ? `Atribuído a ${usuario}.` : 'Atribuição removida.');
        }}
        onIncluirBloco={(nups, blocoId) => {
          setState((prev) => ({
            ...prev,
            blocos: prev.blocos.map((b) =>
              b.id === blocoId
                ? { ...b, processosNups: Array.from(new Set([...b.processosNups, ...nups])) }
                : b
            ),
          }));
          notify('Processo(s) incluído(s) no Bloco!');
        }}
        onSobrestar={(nups, motivo) => {
          setState((prev) => ({
            ...prev,
            processos: prev.processos.map((p) =>
              nups.includes(p.nup)
                ? {
                    ...p,
                    status: 'sobrestado',
                    motivoSobrestamento: motivo,
                    dataSobrestamento: nowDateTimeBR(),
                    andamentos: [
                      ...p.andamentos,
                      {
                        id: `and-${Date.now()}-${Math.random()}`,
                        dataHora: nowDateTimeBR(),
                        unidade: prev.unidadeAtual,
                        usuario: prev.usuarioLogado || 'servidor.treino',
                        descricao: `Processo sobrestado: ${motivo}`,
                        tipo: 'sobrestamento' as const,
                      },
                    ],
                  }
                : p
            ),
          }));
          notify('Processo sobrestado!');
        }}
        onSalvarAnotacao={(nups, texto, prioridade, remover) => {
          setState((prev) => ({
            ...prev,
            processos: prev.processos.map((p) => {
              if (!nups.includes(p.nup)) return p;
              const next = { ...p.anotacaoPorUnidade };
              if (remover) delete next[prev.unidadeAtual];
              else {
                next[prev.unidadeAtual] = {
                  texto,
                  prioridade,
                  autor: prev.usuarioLogado || 'servidor.treino',
                  unidade: prev.unidadeAtual,
                  dataHora: nowDateTimeBR(),
                };
              }
              return { ...p, anotacaoPorUnidade: next };
            }),
          }));
          notify(remover ? 'Anotação removida.' : 'Anotação salva (visível apenas nesta unidade).');
        }}
        onSalvarAcompanhamento={(nups, grupo, observacao) => {
          setState((prev) => {
            const novos = nups
              .filter((nup) => !prev.acompanhamentos.some((a) => a.nup === nup && a.unidadeCadastro === prev.unidadeAtual))
              .map((nup) => ({
                id: `acomp-${Date.now()}-${nup}`,
                nup,
                grupo,
                observacao,
                unidadeCadastro: prev.unidadeAtual,
                dataCadastro: nowDateTimeBR(),
              }));
            return { ...prev, acompanhamentos: [...novos, ...prev.acompanhamentos] };
          });
          notify('Adicionado ao Acompanhamento Especial!');
        }}
        onDefinirMarcador={(nups, marcadorId) => {
          setState((prev) => ({
            ...prev,
            processos: prev.processos.map((p) => {
              if (!nups.includes(p.nup)) return p;
              const next = { ...p.marcadorPorUnidade };
              if (!marcadorId) delete next[prev.unidadeAtual];
              else next[prev.unidadeAtual] = marcadorId;
              return { ...p, marcadorPorUnidade: next };
            }),
          }));
          notify('Marcador atualizado.');
        }}
        onDefinirPontoControle={(nups, pcId) => {
          setState((prev) => ({
            ...prev,
            processos: prev.processos.map((p) => {
              if (!nups.includes(p.nup)) return p;
              const next = { ...p.pontoControlePorUnidade };
              if (!pcId) delete next[prev.unidadeAtual];
              else next[prev.unidadeAtual] = pcId;
              return { ...p, pontoControlePorUnidade: next };
            }),
          }));
          notify('Ponto de Controle atualizado.');
        }}
        onSalvarPrazo={(nups, dataLimite, descricao, concluido, remover) => {
          setState((prev) => ({
            ...prev,
            processos: prev.processos.map((p) => {
              if (!nups.includes(p.nup)) return p;
              const next = { ...p.prazoPorUnidade };
              if (remover) delete next[prev.unidadeAtual];
              else {
                next[prev.unidadeAtual] = {
                  dataLimite,
                  descricao,
                  concluido,
                  responsavel: prev.usuarioLogado || 'servidor.treino',
                };
              }
              return { ...p, prazoPorUnidade: next };
            }),
          }));
          notify(remover ? 'Prazo removido.' : 'Prazo salvo no Controle de Prazos.');
        }}
        onAnexarProcesso={(nupPrincipal, nupAnexado) => {
          setState((prev) => {
            const sec = prev.processos.find((p) => p.nup === nupAnexado);
            if (!sec) return prev;
            return {
              ...prev,
              processos: prev.processos.map((p) => {
                if (p.nup === nupAnexado) {
                  return {
                    ...p,
                    status: 'anexado',
                    anexadoA: nupPrincipal,
                    unidadesAbertas: [],
                    andamentos: [
                      ...p.andamentos,
                      {
                        id: `and-${Date.now()}-1`,
                        dataHora: nowDateTimeBR(),
                        unidade: prev.unidadeAtual,
                        usuario: prev.usuarioLogado || 'servidor.treino',
                        descricao: `Processo anexado definitivamente ao processo principal ${nupPrincipal}.`,
                        tipo: 'anexacao' as const,
                      },
                    ],
                  };
                }
                if (p.nup === nupPrincipal) {
                  const baseOrd = p.documentos.reduce((m, d) => Math.max(m, d.ordem), 0);
                  const imported = sec.documentos.map((d, i) => ({
                    ...d,
                    ordem: baseOrd + i + 1,
                    titulo: `[Anexado de ${nupAnexado}] ${d.titulo}`,
                  }));
                  return {
                    ...p,
                    documentos: [...p.documentos, ...imported],
                    andamentos: [
                      ...p.andamentos,
                      {
                        id: `and-${Date.now()}-2`,
                        dataHora: nowDateTimeBR(),
                        unidade: prev.unidadeAtual,
                        usuario: prev.usuarioLogado || 'servidor.treino',
                        descricao: `Recebeu por anexação irreversível o processo ${nupAnexado}.`,
                        tipo: 'anexacao' as const,
                      },
                    ],
                  };
                }
                return p;
              }),
            };
          });
          notify(`Processo ${nupAnexado} anexado irreversivelmente a ${nupPrincipal}!`);
        }}
        onRelacionarProcesso={(nupOrigem, nupDestino, remover) => {
          setState((prev) => ({
            ...prev,
            processos: prev.processos.map((p) => {
              if (p.nup === nupOrigem) {
                return {
                  ...p,
                  processosRelacionados: remover
                    ? p.processosRelacionados.filter((x) => x !== nupDestino)
                    : Array.from(new Set([...p.processosRelacionados, nupDestino])),
                };
              }
              if (p.nup === nupDestino) {
                return {
                  ...p,
                  processosRelacionados: remover
                    ? p.processosRelacionados.filter((x) => x !== nupOrigem)
                    : Array.from(new Set([...p.processosRelacionados, nupOrigem])),
                };
              }
              return p;
            }),
          }));
          notify(remover ? 'Relacionamento removido.' : `Processos ${nupOrigem} e ${nupDestino} relacionados!`);
        }}
        onEnviarEmailSimulado={(nup, destinatario, assunto, mensagem, gerarDoc) => {
          if (gerarDoc) {
            handleIncluirDocumento(nup, {
              externo: false,
              tipo: 'Certidão',
              titulo: `Registro de E-mail: ${assunto}`,
              nivelAcesso: 'Publico',
              conteudoHtml: `<p><strong>E-MAIL ENVIADO (SIMULAÇÃO)</strong></p><p><strong>Para:</strong> ${destinatario}</p><p><strong>Assunto:</strong> ${assunto}</p><p>${mensagem}</p>`,
            });
          }
          notify(`E-mail simulado enviado para ${destinatario}.`);
        }}
        onGerarAcessoExterno={(nup, destinatario) => {
          const fakeLink = `https://sei-treino.local.invalid/acesso-externo/${nup.replace(/[^\d]/g, '')}?dest=${encodeURIComponent(destinatario)}`;
          setState((prev) => ({
            ...prev,
            processos: prev.processos.map((p) => (p.nup === nup ? { ...p, acessoExternoLink: fakeLink } : p)),
          }));
          notify('Link de Acesso Externo simulado gerado!');
        }}
      />

      {/* Modais da Barra Superior */}
      <TopBarModals
        modal={topModal}
        usuario={state.usuarioLogado}
        orgao={state.orgao}
        unidadeAtual={state.unidadeAtual}
        historicoAcessos={state.historicoAcessos}
        config={state.config}
        onUpdateConfig={(config) => setState((prev) => ({ ...prev, config }))}
        onClose={() => setTopModal(null)}
      />

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="no-print fixed bottom-10 right-5 z-50 flex items-center gap-2 rounded-lg bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold shadow-xl border border-slate-700">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

export default App;
