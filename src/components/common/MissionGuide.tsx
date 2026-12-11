import React from 'react';
import { CheckCircle2, Circle, ChevronRight, ChevronLeft, Compass, Trophy, RotateCcw } from 'lucide-react';
import { MissoesProgresso, TabId } from '../../types/sei';

interface MissionGuideProps {
  missoes: MissoesProgresso;
  open: boolean;
  onToggleOpen: () => void;
  onNavigateTab: (tab: TabId) => void;
  onResetMissoes: () => void;
}

export const MissionGuide: React.FC<MissionGuideProps> = ({
  missoes,
  open,
  onToggleOpen,
  onNavigateTab,
  onResetMissoes,
}) => {
  const steps = [
    {
      key: 'criarProcesso' as const,
      num: 1,
      title: 'Criar processo',
      desc: 'Acesse "Iniciar Processo", escolha um Tipo de Processo, informe a Especificação e clique em Salvar.',
      tab: 'iniciar_processo' as TabId,
      cta: 'Ir para Iniciar Processo',
    },
    {
      key: 'incluirDocumento' as const,
      num: 2,
      title: 'Incluir documento',
      desc: 'Abra um processo (ex.: o que você criou) e clique em "Incluir Documento" para gerar um Despacho ou Documento Externo.',
      tab: 'controle_processos' as TabId,
      cta: 'Abrir Controle de Processos',
    },
    {
      key: 'assinarDocumento' as const,
      num: 3,
      title: 'Assinar documento',
      desc: 'No rascunho criado (ou na Nota Técnica 0000004), clique na caneta Assinar (CTRL+SHIFT+A) usando a senha fictícia 123456.',
      tab: 'controle_processos' as TabId,
      cta: 'Localizar Rascunho',
    },
    {
      key: 'tramitarProcesso' as const,
      num: 4,
      title: 'Tramitar processo',
      desc: 'No Controle de Processos, selecione um processo e clique em Enviar Processo (pasta com seta verde) para outra unidade (ex.: TESTE-JUR).',
      tab: 'controle_processos' as TabId,
      cta: 'Ir para Controle de Processos',
    },
    {
      key: 'monitorarPrazosAndamento' as const,
      num: 5,
      title: 'Monitorar prazos e andamento',
      desc: 'Consulte a aba "Controle de Prazos", "Retorno Programado" ou clique em "Consultar Andamento" dentro de um processo.',
      tab: 'controle_prazos' as TabId,
      cta: 'Ver Controle de Prazos',
    },
  ];

  const completedCount = steps.filter((s) => missoes[s.key]).length;
  const pct = Math.round((completedCount / steps.length) * 100);

  if (!open) {
    return (
      <button
        type="button"
        onClick={onToggleOpen}
        title="Expandir Guia Passo a Passo"
        className="no-print fixed right-0 top-32 z-40 flex items-center gap-1.5 rounded-l-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-2.5 py-2.5 shadow-lg border border-r-0 border-amber-600 text-xs transition-all"
      >
        <ChevronLeft size={15} />
        <Compass size={15} />
        <span className="hidden sm:inline">Guia ({completedCount}/5)</span>
      </button>
    );
  }

  return (
    <aside className="no-print w-72 shrink-0 border-l border-slate-200 bg-white flex flex-col h-full shadow-inner">
      <div className="flex items-center justify-between bg-amber-50 border-b border-amber-200 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Compass size={17} className="text-amber-700" />
          <div>
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Guia Passo a Passo</h3>
            <p className="text-[11px] text-amber-800">Missões práticas automáticas</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleOpen}
          className="p-1 rounded hover:bg-amber-200/70 text-amber-900"
          title="Recolher Guia"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="p-3 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-slate-700">Progresso do Treino</span>
          <span className="font-bold text-sei-petrol">
            {completedCount}/{steps.length} ({pct}%)
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        {completedCount === steps.length && (
          <div className="mt-2 flex items-center gap-1.5 rounded bg-emerald-50 border border-emerald-200 px-2 py-1.5 text-[11px] font-medium text-emerald-800">
            <Trophy size={14} className="text-emerald-600 shrink-0" />
            <span>Parabéns! Todas as 5 missões foram concluídas!</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {steps.map((step) => {
          const done = missoes[step.key];
          return (
            <div
              key={step.key}
              className={`rounded-lg border p-2.5 transition-colors ${
                done ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-white hover:border-sky-300'
              }`}
            >
              <div className="flex items-start gap-2">
                {done ? (
                  <CheckCircle2 size={17} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle size={17} className="text-slate-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-xs font-bold ${done ? 'text-emerald-900 line-through' : 'text-slate-800'}`}>
                      {step.num}. {step.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-snug">{step.desc}</p>
                  {!done && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab(step.tab)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:text-sky-900 hover:underline"
                    >
                      <span>{step.cta}</span>
                      <ChevronRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
        <span className="text-[11px] text-slate-500">Avança automaticamente</span>
        <button
          type="button"
          onClick={onResetMissoes}
          className="inline-flex items-center gap-1 text-[11px] text-slate-600 hover:text-slate-900 font-medium px-2 py-1 rounded hover:bg-slate-200"
        >
          <RotateCcw size={12} />
          Reiniciar missões
        </button>
      </div>
    </aside>
  );
};
