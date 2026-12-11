import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, Filter, UserCheck, Eye, RotateCcw, Lock } from 'lucide-react';
import {
  ConfigSistema,
  Marcador,
  PontoControle,
  Processo,
  RetornoProgramado,
  UnidadeId,
} from '../../types/sei';
import {
  SeiAndamentoIcon,
  SeiAnotacaoIcon,
  SeiAtribuirIcon,
  SeiBlocoIcon,
  SeiConcluirIcon,
  SeiEnviarIcon,
  SeiFolhaIncluirDocIcon,
  SeiMarcadorIcon,
  SeiOlhoRoxoIcon,
  SeiPausaIcon,
  SeiPontoControleIcon,
  SeiRelogioPrazoIcon,
  SeiRetornoProgramadoIcon,
  SeiSobrestarIcon,
  SeiTrianguloAlertaIcon,
} from '../icons/SeiIcons';
import { TipBadge } from '../common/TipBadge';
import { formatDateBR, getPrazoStatus, todayISO } from '../../utils/exportUtils';
import { ProcessModalType } from './ProcessActionModals';

interface ControleProcessosViewProps {
  processos: Processo[];
  retornos: RetornoProgramado[];
  unidadeAtual: UnidadeId;
  usuarioAtual: string;
  marcadores: Marcador[];
  pontosControle: PontoControle[];
  config: ConfigSistema;
  modoDicas: boolean;
  onUpdateColunasDetalhadas: (col: ConfigSistema['colunasDetalhadas']) => void;
  onOpenProcesso: (nup: string) => void;
  onOpenModal: (type: ProcessModalType, nups: string[]) => void;
  onConcluirProcessos: (nups: string[]) => void;
  onIncluirDocumentoDireto: (nup: string) => void;
}

export const ControleProcessosView: React.FC<ControleProcessosViewProps> = ({
  processos,
  retornos,
  unidadeAtual,
  usuarioAtual,
  marcadores,
  pontosControle,
  config,
  modoDicas,
  onUpdateColunasDetalhadas,
  onOpenProcesso,
  onOpenModal,
  onConcluirProcessos,
  onIncluirDocumentoDireto,
}) => {
  const [selectedNups, setSelectedNups] = useState<string[]>([]);
  const [visualizacaoDetalhada, setVisualizacaoDetalhada] = useState(true);
  const [showColConfig, setShowColConfig] = useState(false);

  const [somenteAtribuidosAMim, setSomenteAtribuidosAMim] = useState(false);
  const [filtroMarcador, setFiltroMarcador] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');

  const processosDaUnidade = useMemo(() => {
    return processos.filter((p) => {
      if (p.status === 'anexado') return false;
      if (!p.unidadesAbertas.includes(unidadeAtual)) return false;
      if (somenteAtribuidosAMim && p.atribuidoPorUnidade[unidadeAtual] !== usuarioAtual) return false;
      if (filtroMarcador && p.marcadorPorUnidade[unidadeAtual] !== filtroMarcador) return false;
      if (filtroTipo && p.tipo !== filtroTipo) return false;
      return true;
    });
  }, [processos, unidadeAtual, somenteAtribuidosAMim, usuarioAtual, filtroMarcador, filtroTipo]);

  const recebidos = useMemo(
    () => processosDaUnidade.filter((p) => (p.colunaPorUnidade[unidadeAtual] || 'recebidos') === 'recebidos'),
    [processosDaUnidade, unidadeAtual]
  );

  const gerados = useMemo(
    () => processosDaUnidade.filter((p) => p.colunaPorUnidade[unidadeAtual] === 'gerados'),
    [processosDaUnidade, unidadeAtual]
  );

  const tiposDisponiveis = useMemo(() => {
    const set = new Set<string>();
    processos.forEach((p) => set.add(p.tipo));
    return Array.from(set).sort();
  }, [processos]);

  const toggleSelect = (nup: string) => {
    setSelectedNups((prev) => (prev.includes(nup) ? prev.filter((x) => x !== nup) : [...prev, nup]));
  };

  const toggleSelectColumn = (items: Processo[]) => {
    const nups = items.map((i) => i.nup);
    const allSelected = nups.length > 0 && nups.every((n) => selectedNups.includes(n));
    if (allSelected) {
      setSelectedNups((prev) => prev.filter((n) => !nups.includes(n)));
    } else {
      setSelectedNups((prev) => Array.from(new Set([...prev, ...nups])));
    }
  };

  const triggerBatchAction = (action: ProcessModalType) => {
    if (selectedNups.length === 0) {
      alert('Selecione ao menos um processo nas caixas de seleção antes de executar esta ação.');
      return;
    }
    if (action === 'anexar' || action === 'relacionar') {
      onOpenModal(action, [selectedNups[0]]);
      return;
    }
    onOpenModal(action, selectedNups);
  };

  const actionButtons: {
    id: string;
    label: string;
    tipId: string;
    icon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      id: 'enviar',
      label: 'Enviar Processo',
      tipId: 'act_enviar',
      icon: <SeiEnviarIcon size={22} />,
      onClick: () => triggerBatchAction('enviar'),
    },
    {
      id: 'andamento',
      label: 'Atualizar Andamento',
      tipId: 'act_atualizar_andamento',
      icon: <SeiAndamentoIcon size={22} />,
      onClick: () => triggerBatchAction('andamento'),
    },
    {
      id: 'atribuir',
      label: 'Atribuir Processo',
      tipId: 'act_atribuir',
      icon: <SeiAtribuirIcon size={22} />,
      onClick: () => triggerBatchAction('atribuir'),
    },
    {
      id: 'bloco',
      label: 'Incluir em Bloco',
      tipId: 'act_incluir_bloco',
      icon: <SeiBlocoIcon size={22} />,
      onClick: () => triggerBatchAction('bloco'),
    },
    {
      id: 'sobrestar',
      label: 'Sobrestar Processo',
      tipId: 'act_sobrestar',
      icon: <SeiSobrestarIcon size={22} />,
      onClick: () => triggerBatchAction('sobrestar'),
    },
    {
      id: 'concluir',
      label: 'Concluir Processo',
      tipId: 'act_concluir',
      icon: <SeiConcluirIcon size={22} />,
      onClick: () => {
        if (selectedNups.length === 0) {
          alert('Selecione ao menos um processo para concluir nesta unidade.');
          return;
        }
        onConcluirProcessos(selectedNups);
        setSelectedNups([]);
      },
    },
    {
      id: 'anotacoes',
      label: 'Anotações',
      tipId: 'act_anotacoes',
      icon: <SeiAnotacaoIcon size={21} />,
      onClick: () => triggerBatchAction('anotacoes'),
    },
    {
      id: 'acompanhamento',
      label: 'Acompanhamento Especial',
      tipId: 'act_acompanhamento',
      icon: <SeiOlhoRoxoIcon size={22} />,
      onClick: () => triggerBatchAction('acompanhamento'),
    },
    {
      id: 'incluir_doc',
      label: 'Incluir Documento',
      tipId: 'act_incluir_documento',
      icon: <SeiFolhaIncluirDocIcon size={22} />,
      onClick: () => {
        if (selectedNups.length === 0) {
          alert('Selecione um processo para incluir um novo documento.');
          return;
        }
        onIncluirDocumentoDireto(selectedNups[0]);
      },
    },
    {
      id: 'marcador',
      label: 'Gerenciar Marcador',
      tipId: 'act_marcador',
      icon: <SeiMarcadorIcon size={20} color="#64748B" />,
      onClick: () => triggerBatchAction('marcador'),
    },
    {
      id: 'ponto_controle',
      label: 'Ponto de Controle',
      tipId: 'act_ponto_controle',
      icon: <SeiPontoControleIcon size={20} color="#0EA5E9" />,
      onClick: () => triggerBatchAction('ponto_controle'),
    },
    {
      id: 'prazos',
      label: 'Controle de Prazos',
      tipId: 'act_controle_prazos',
      icon: <SeiRelogioPrazoIcon size={20} status="warning" />,
      onClick: () => triggerBatchAction('prazos'),
    },
  ];

  const renderProcessRow = (proc: Processo) => {
    const isUnread = proc.visualizadoPorUnidade[unidadeAtual] === false;
    const isSigiloso = proc.nivelAcesso === 'Sigiloso';
    const isRestrito = proc.nivelAcesso === 'Restrito';
    const anot = proc.anotacaoPorUnidade[unidadeAtual];
    const marcador = marcadores.find((m) => m.id === proc.marcadorPorUnidade[unidadeAtual]);
    const pontoCtrl = pontosControle.find((pc) => pc.id === proc.pontoControlePorUnidade[unidadeAtual]);
    const prazo = proc.prazoPorUnidade[unidadeAtual];
    const atribuido = proc.atribuidoPorUnidade[unidadeAtual];
    const retAtivo = retornos.find(
      (r) =>
        r.nup === proc.nup &&
        !r.devolvido &&
        (r.unidadeOrigem === unidadeAtual || r.unidadeDestino === unidadeAtual)
    );
    const today = todayISO();
    const retStatus = retAtivo
      ? retAtivo.dataPrazo < today
        ? 'overdue'
        : 'warning'
      : undefined;

    const checked = selectedNups.includes(proc.nup);

    return (
      <div
        key={proc.id}
        className={`border-b border-slate-200 px-2.5 py-2 transition-colors ${
          isSigiloso
            ? 'bg-slate-900 text-white hover:bg-slate-800'
            : checked
            ? 'bg-sky-50'
            : 'bg-white hover:bg-slate-50'
        }`}
      >
        <div className="flex items-start gap-2">
          <input
            type="checkbox"
            checked={checked}
            onChange={() => toggleSelect(proc.nup)}
            className="mt-1 rounded border-slate-400"
          />

          <div className="flex-1 min-w-0">
            {/* Linha principal: NUP + Simbologias SEI */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenProcesso(proc.nup)}
                className={`font-mono text-[13px] hover:underline text-left ${
                  isSigiloso
                    ? 'font-bold text-sky-300 bg-red-900/70 border border-blue-400/60 px-1.5 py-0.5 rounded'
                    : isUnread
                    ? 'font-bold text-red-600'
                    : 'font-semibold text-slate-900'
                }`}
                title={
                  isUnread
                    ? 'Processo ainda não visualizado nesta unidade (número vermelho)'
                    : 'Clique para abrir a Tela do Processo'
                }
              >
                {proc.nup}
              </button>

              {isSigiloso && (
                <span
                  title="Processo Sigiloso (acesso com credencial simulada)"
                  className="inline-flex items-center gap-0.5 text-[10px] font-bold bg-red-600 text-white px-1.5 py-0.5 rounded"
                >
                  <Lock size={10} /> SIGILOSO
                </span>
              )}

              {isRestrito && (
                <span
                  title={`Acesso Restrito: ${proc.hipoteseLegal || ''}`}
                  className="text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded"
                >
                  Restrito
                </span>
              )}

              {proc.alertaNovidadeDocumento && (
                <span title="Novo documento incluído ou assinado recentemente (!)">
                  <SeiTrianguloAlertaIcon size={15} />
                </span>
              )}

              {proc.status === 'sobrestado' && (
                <span title={`Processo Sobrestado: ${proc.motivoSobrestamento || ''}`}>
                  <SeiPausaIcon size={15} />
                </span>
              )}

              {anot && (
                <button
                  type="button"
                  onClick={() => onOpenModal('anotacoes', [proc.nup])}
                  title={`Anotação (${anot.prioridade === 'alta' ? 'Prioridade Alta' : 'Normal'}): ${anot.texto}`}
                >
                  <SeiAnotacaoIcon size={16} urgent={anot.prioridade === 'alta'} />
                </button>
              )}

              {prazo && (
                <button
                  type="button"
                  onClick={() => onOpenModal('prazos', [proc.nup])}
                  title={`Prazo (${formatDateBR(prazo.dataLimite)}): ${prazo.descricao}`}
                  className="inline-flex items-center gap-1"
                >
                  <SeiRelogioPrazoIcon
                    size={16}
                    status={getPrazoStatus(prazo.dataLimite, prazo.concluido)}
                  />
                </button>
              )}

              {retAtivo && retStatus && (
                <span
                  title={`Retorno Programado (${retAtivo.unidadeOrigem} -> ${retAtivo.unidadeDestino}) até ${formatDateBR(
                    retAtivo.dataPrazo
                  )}`}
                >
                  <SeiRetornoProgramadoIcon size={16} status={retStatus} />
                </span>
              )}

              {marcador && config.colunasDetalhadas.mostrarMarcador && (
                <button
                  type="button"
                  onClick={() => onOpenModal('marcador', [proc.nup])}
                  className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold border"
                  style={{
                    backgroundColor: isSigiloso ? '#1e293b' : `${marcador.cor}15`,
                    borderColor: marcador.cor,
                    color: isSigiloso ? '#f8fafc' : marcador.cor,
                  }}
                  title={`Marcador: ${marcador.nome}`}
                >
                  <SeiMarcadorIcon size={11} color={marcador.cor} />
                  <span>{marcador.nome}</span>
                </button>
              )}

              {pontoCtrl && config.colunasDetalhadas.mostrarPontoControle && (
                <button
                  type="button"
                  onClick={() => onOpenModal('ponto_controle', [proc.nup])}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium bg-slate-100 text-slate-800 border border-slate-300"
                  title={`Ponto de Controle: ${pontoCtrl.nome}`}
                >
                  <SeiPontoControleIcon size={11} color={pontoCtrl.cor} />
                  <span>{pontoCtrl.nome}</span>
                </button>
              )}

              {atribuido && config.colunasDetalhadas.mostrarAtribuicao && (
                <span
                  className={`text-[11px] font-medium ${
                    isSigiloso ? 'text-amber-300' : 'text-sky-800'
                  }`}
                >
                  ({atribuido})
                </span>
              )}
            </div>

            {/* Visualização detalhada configurável */}
            {visualizacaoDetalhada && (
              <div className={`mt-1 space-y-0.5 text-[11px] ${isSigiloso ? 'text-slate-300' : 'text-slate-600'}`}>
                {config.colunasDetalhadas.mostrarTipo && (
                  <div>
                    <span className="font-semibold">Tipo:</span> {proc.tipo}
                  </div>
                )}
                {config.colunasDetalhadas.mostrarEspecificacao && proc.especificacao && (
                  <div className="truncate" title={proc.especificacao}>
                    <span className="font-semibold">Especificação:</span> {proc.especificacao}
                  </div>
                )}
                {config.colunasDetalhadas.mostrarInteressado && proc.interessados.length > 0 && (
                  <div className="truncate">
                    <span className="font-semibold">Interessado(s):</span> {proc.interessados.join(', ')}
                  </div>
                )}
                {config.colunasDetalhadas.mostrarObservacao && proc.observacao && (
                  <div className="truncate italic">{proc.observacao}</div>
                )}
                {config.colunasDetalhadas.mostrarPrazo && prazo && (
                  <div
                    className={`font-medium ${
                      getPrazoStatus(prazo.dataLimite, prazo.concluido) === 'overdue'
                        ? isSigiloso
                          ? 'text-red-300'
                          : 'text-red-700'
                        : getPrazoStatus(prazo.dataLimite, prazo.concluido) === 'done'
                        ? 'text-blue-600'
                        : isSigiloso
                        ? 'text-amber-300'
                        : 'text-amber-700'
                    }`}
                  >
                    Prazo: {formatDateBR(prazo.dataLimite)} — {prazo.descricao}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Título e Legenda Rápida */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div>
          <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span>Controle de Processos — {unidadeAtual}</span>
            <TipBadge tipId="tab_controle_processos" enabled={modoDicas} />
          </h1>
          <p className="text-xs text-slate-500">
            Selecione um ou mais processos para aplicar ações em lote ou clique no NUP para abrir a árvore.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 font-semibold">
            NUP Vermelho = Não acessado
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 text-sky-300 font-semibold">
            Fundo Escuro = Sigiloso
          </span>
        </div>
      </div>

      {/* Barra dos 11+ Ícones de Ação */}
      <div className="rounded-lg border border-slate-200 bg-white p-2 shadow-sm flex flex-wrap items-center gap-1.5">
        {actionButtons.map((btn) => (
          <div
            key={btn.id}
            className="inline-flex items-center gap-0.5 rounded border border-transparent hover:border-slate-300 hover:bg-slate-100 px-1.5 py-1 transition-colors"
          >
            <button
              type="button"
              onClick={btn.onClick}
              title={btn.label}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-700"
            >
              {btn.icon}
            </button>
            <TipBadge tipId={btn.tipId} enabled={modoDicas} size={12} />
          </div>
        ))}
        {selectedNups.length > 0 && (
          <span className="ml-auto text-xs font-semibold text-sei-petrol bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-full">
            {selectedNups.length} selecionado(s)
          </span>
        )}
      </div>

      {/* Barra de Filtros e Visualização Detalhada */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSomenteAtribuidosAMim((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 border font-medium ${
              somenteAtribuidosAMim
                ? 'bg-sei-petrol text-white border-sei-petrol'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <UserCheck size={13} />
            <span>Ver atribuídos a mim</span>
          </button>

          <div className="inline-flex items-center gap-1">
            <Filter size={13} className="text-slate-500" />
            <select
              aria-label="Ver por marcadores"
              value={filtroMarcador}
              onChange={(e) => setFiltroMarcador(e.target.value)}
              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            >
              <option value="">Ver por marcadores (Todos)</option>
              {marcadores.map((m) => (
                <option key={m.id} value={m.id}>
                  Marcador: {m.nome}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Ver por tipo de processo"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs max-w-[220px]"
          >
            <option value="">Ver por tipo de processo (Todos)</option>
            {tiposDisponiveis.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          {(somenteAtribuidosAMim || filtroMarcador || filtroTipo) && (
            <button
              type="button"
              onClick={() => {
                setSomenteAtribuidosAMim(false);
                setFiltroMarcador('');
                setFiltroTipo('');
              }}
              className="inline-flex items-center gap-1 text-sky-700 hover:underline font-medium"
            >
              <RotateCcw size={12} /> Limpar filtros
            </button>
          )}
        </div>

        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVisualizacaoDetalhada((v) => !v)}
            className={`inline-flex items-center gap-1 rounded px-2.5 py-1 border font-medium ${
              visualizacaoDetalhada
                ? 'bg-sky-100 text-sky-900 border-sky-300'
                : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            <Eye size={13} />
            <span>{visualizacaoDetalhada ? 'Visualização detalhada' : 'Visualização resumida'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowColConfig((v) => !v)}
            className="inline-flex items-center gap-1 rounded px-2 py-1 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
            title="Configurar campos da visualização detalhada"
          >
            <SlidersHorizontal size={13} />
            <span>Configurar</span>
          </button>

          {showColConfig && (
            <div className="absolute right-0 top-9 z-30 w-60 rounded-lg border border-slate-200 bg-white shadow-xl p-3 space-y-1.5">
              <div className="font-bold text-slate-800 border-b pb-1 mb-1">Campos visíveis</div>
              {(
                [
                  ['mostrarTipo', 'Tipo de Processo'],
                  ['mostrarEspecificacao', 'Especificação'],
                  ['mostrarInteressado', 'Interessados'],
                  ['mostrarObservacao', 'Observação'],
                  ['mostrarMarcador', 'Marcador'],
                  ['mostrarPontoControle', 'Ponto de Controle'],
                  ['mostrarAtribuicao', 'Usuário Atribuído'],
                  ['mostrarPrazo', 'Data do Prazo'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.colunasDetalhadas[key]}
                    onChange={(e) =>
                      onUpdateColunasDetalhadas({
                        ...config.colunasDetalhadas,
                        [key]: e.target.checked,
                      })
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Duas Colunas: Recebidos e Gerados */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Recebidos */}
        <section className="rounded-lg border border-slate-300 bg-white shadow-sm overflow-hidden flex flex-col">
          <div className="bg-slate-100 border-b border-slate-300 px-3 py-2 flex items-center justify-between">
            <label className="flex items-center gap-2 font-bold text-slate-800 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={recebidos.length > 0 && recebidos.every((p) => selectedNups.includes(p.nup))}
                onChange={() => toggleSelectColumn(recebidos)}
              />
              <span>Processos Recebidos</span>
            </label>
            <span className="text-[11px] font-bold bg-sei-petrol text-white px-2 py-0.5 rounded-full">
              {recebidos.length}
            </span>
          </div>
          <div className="divide-y divide-slate-200 max-h-[540px] overflow-y-auto">
            {recebidos.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Nenhum processo recebido corresponde aos filtros na unidade {unidadeAtual}.
              </div>
            ) : (
              recebidos.map(renderProcessRow)
            )}
          </div>
        </section>

        {/* Gerados */}
        <section className="rounded-lg border border-slate-300 bg-white shadow-sm overflow-hidden flex flex-col">
          <div className="bg-slate-100 border-b border-slate-300 px-3 py-2 flex items-center justify-between">
            <label className="flex items-center gap-2 font-bold text-slate-800 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={gerados.length > 0 && gerados.every((p) => selectedNups.includes(p.nup))}
                onChange={() => toggleSelectColumn(gerados)}
              />
              <span>Processos Gerados</span>
            </label>
            <span className="text-[11px] font-bold bg-emerald-700 text-white px-2 py-0.5 rounded-full">
              {gerados.length}
            </span>
          </div>
          <div className="divide-y divide-slate-200 max-h-[540px] overflow-y-auto">
            {gerados.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Nenhum processo gerado corresponde aos filtros na unidade {unidadeAtual}.
              </div>
            ) : (
              gerados.map(renderProcessRow)
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
