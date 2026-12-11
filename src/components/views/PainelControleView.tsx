import React from 'react';
import {
  LayoutDashboard,
  Inbox,
  UserCheck,
  AlertTriangle,
  Hourglass,
  PauseCircle,
  Flag,
  ArrowRight,
} from 'lucide-react';
import { PontoControle, Processo, RetornoProgramado, TabId, UnidadeId } from '../../types/sei';
import { TipBadge } from '../common/TipBadge';
import { formatDateBR, getPrazoStatus, todayISO } from '../../utils/exportUtils';

interface PainelControleViewProps {
  processos: Processo[];
  retornos: RetornoProgramado[];
  pontosControle: PontoControle[];
  unidadeAtual: UnidadeId;
  usuarioAtual: string;
  modoDicas: boolean;
  onOpenProcesso: (nup: string) => void;
  onNavigateTab: (tab: TabId) => void;
}

export const PainelControleView: React.FC<PainelControleViewProps> = ({
  processos,
  retornos,
  pontosControle,
  unidadeAtual,
  usuarioAtual,
  modoDicas,
  onOpenProcesso,
  onNavigateTab,
}) => {
  const abertosUnidade = processos.filter(
    (p) => p.status !== 'anexado' && p.unidadesAbertas.includes(unidadeAtual)
  );
  const naoAcessados = abertosUnidade.filter((p) => p.visualizadoPorUnidade[unidadeAtual] === false);
  const atribuidosAMim = abertosUnidade.filter((p) => p.atribuidoPorUnidade[unidadeAtual] === usuarioAtual);
  const prazosCriticos = abertosUnidade.filter((p) => {
    const pr = p.prazoPorUnidade[unidadeAtual];
    return pr && !pr.concluido;
  });
  const sobrestados = abertosUnidade.filter((p) => p.status === 'sobrestado');
  const retornosAtivos = retornos.filter(
    (r) => !r.devolvido && (r.unidadeOrigem === unidadeAtual || r.unidadeDestino === unidadeAtual)
  );
  const today = todayISO();

  const cards = [
    {
      title: 'Abertos na Unidade',
      value: abertosUnidade.length,
      sub: `${naoAcessados.length} não acessado(s)`,
      color: 'border-sky-500 bg-sky-50 text-sky-900',
      icon: <Inbox size={20} className="text-sky-700" />,
      tab: 'controle_processos' as TabId,
    },
    {
      title: 'Atribuídos a Mim',
      value: atribuidosAMim.length,
      sub: `Usuário: ${usuarioAtual}`,
      color: 'border-indigo-500 bg-indigo-50 text-indigo-900',
      icon: <UserCheck size={20} className="text-indigo-700" />,
      tab: 'controle_processos' as TabId,
    },
    {
      title: 'Prazos em Aberto',
      value: prazosCriticos.length,
      sub: `${
        prazosCriticos.filter((p) => {
          const pr = p.prazoPorUnidade[unidadeAtual]!;
          return getPrazoStatus(pr.dataLimite, pr.concluido) === 'overdue';
        }).length
      } vencido(s)`,
      color: 'border-red-500 bg-red-50 text-red-900',
      icon: <AlertTriangle size={20} className="text-red-600" />,
      tab: 'controle_prazos' as TabId,
    },
    {
      title: 'Retornos Programados',
      value: retornosAtivos.length,
      sub: `${retornosAtivos.filter((r) => r.dataPrazo < today).length} em atraso`,
      color: 'border-amber-500 bg-amber-50 text-amber-900',
      icon: <Hourglass size={20} className="text-amber-600" />,
      tab: 'retorno_programado' as TabId,
    },
    {
      title: 'Processos Sobrestados',
      value: sobrestados.length,
      sub: 'Aguardando condição',
      color: 'border-slate-500 bg-slate-100 text-slate-900',
      icon: <PauseCircle size={20} className="text-slate-700" />,
      tab: 'processos_sobrestados' as TabId,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <LayoutDashboard size={20} className="text-blue-700" />
          <span>Painel de Controle — {unidadeAtual}</span>
          <TipBadge tipId="tab_painel_controle" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Resumo executivo para monitoramento diário de entradas, prazos críticos, atribuições e retornos.
        </p>
      </div>

      {/* Cards de Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {cards.map((c) => (
          <button
            key={c.title}
            type="button"
            onClick={() => onNavigateTab(c.tab)}
            className={`text-left rounded-lg border-l-4 border border-slate-200 p-3.5 shadow-sm hover:shadow transition-all ${c.color}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold">{c.title}</span>
              {c.icon}
            </div>
            <div className="text-2xl font-black">{c.value}</div>
            <div className="text-[11px] opacity-80 mt-0.5 flex items-center justify-between">
              <span>{c.sub}</span>
              <ArrowRight size={12} />
            </div>
          </button>
        ))}
      </div>

      {/* Listas Rápidas de Atenção */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="font-bold text-xs uppercase tracking-wide text-slate-700">
              Prazos Críticos e Não Acessados
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('controle_prazos')}
              className="text-xs text-sky-700 hover:underline font-semibold"
            >
              Ver todos
            </button>
          </div>
          {naoAcessados.length === 0 && prazosCriticos.length === 0 ? (
            <p className="text-xs text-slate-500 py-3">Nenhuma pendência crítica no momento.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {naoAcessados.map((p) => (
                <div key={`un-${p.id}`} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProcesso(p.nup)}
                      className="font-mono font-bold text-red-600 hover:underline"
                    >
                      {p.nup}
                    </button>
                    <p className="text-[11px] text-slate-600">Novo processo recebido não visualizado</p>
                  </div>
                  <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded">
                    NÃO ACESSADO
                  </span>
                </div>
              ))}
              {prazosCriticos.map((p) => {
                const pr = p.prazoPorUnidade[unidadeAtual]!;
                const st = getPrazoStatus(pr.dataLimite, pr.concluido);
                return (
                  <div key={`pr-${p.id}`} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenProcesso(p.nup)}
                        className="font-mono font-bold text-slate-800 hover:underline"
                      >
                        {p.nup}
                      </button>
                      <p className="text-[11px] text-slate-600">{pr.descricao}</p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        st === 'overdue'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {st === 'overdue' ? 'VENCIDO' : 'A VENCER'} ({formatDateBR(pr.dataLimite)})
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pontos de Controle por Etapa */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="font-bold text-xs uppercase tracking-wide text-slate-700 flex items-center gap-1.5">
              <Flag size={14} className="text-emerald-600" />
              <span>Distribuição por Pontos de Controle</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('pontos_controle')}
              className="text-xs text-sky-700 hover:underline font-semibold"
            >
              Gerenciar
            </button>
          </div>
          <div className="space-y-2 text-xs pt-1">
            {pontosControle.map((pc) => {
              const count = abertosUnidade.filter((p) => p.pontoControlePorUnidade[unidadeAtual] === pc.id).length;
              return (
                <div key={pc.id} className="flex items-center justify-between rounded bg-slate-50 px-3 py-2 border">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: pc.cor }} />
                    <span className="font-medium text-slate-800">{pc.nome}</span>
                  </div>
                  <span className="font-bold text-slate-700">{count} processo(s)</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
