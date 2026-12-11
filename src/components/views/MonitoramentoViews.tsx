import React, { useState } from 'react';
import { Eye, Clock, Hourglass, PauseCircle, Flag, Plus, Trash2, CheckCircle2, Play } from 'lucide-react';
import {
  AcompanhamentoEspecialItem,
  PontoControle,
  Processo,
  RetornoProgramado,
  UnidadeId,
} from '../../types/sei';
import {
  SeiPontoControleIcon,
  SeiRelogioPrazoIcon,
  SeiRetornoProgramadoIcon,
} from '../icons/SeiIcons';
import { TipBadge } from '../common/TipBadge';
import { formatDateBR, getPrazoStatus, todayISO } from '../../utils/exportUtils';

/* === 1. ACOMPANHAMENTO ESPECIAL === */
export const AcompanhamentoEspecialView: React.FC<{
  acompanhamentos: AcompanhamentoEspecialItem[];
  processos: Processo[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onOpenProcesso: (nup: string) => void;
  onRemoverAcompanhamento: (id: string) => void;
}> = ({ acompanhamentos, processos, unidadeAtual, modoDicas, onOpenProcesso, onRemoverAcompanhamento }) => {
  const lista = acompanhamentos.filter((a) => a.unidadeCadastro === unidadeAtual);

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Eye size={20} className="text-purple-700" />
          <span>Acompanhamento Especial — {unidadeAtual}</span>
          <TipBadge tipId="tab_acompanhamento_especial" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Monitore processos estratégicos mesmo após tramitarem para outras unidades.
        </p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 border-b text-slate-700 font-bold">
            <tr>
              <th className="p-2.5">Processo (NUP)</th>
              <th className="p-2.5">Grupo</th>
              <th className="p-2.5">Observação</th>
              <th className="p-2.5">Localização Atual</th>
              <th className="p-2.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {lista.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-500">
                  Nenhum processo em Acompanhamento Especial nesta unidade.
                </td>
              </tr>
            ) : (
              lista.map((item) => {
                const proc = processos.find((p) => p.nup === item.nup);
                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="p-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenProcesso(item.nup)}
                        className="font-mono font-bold text-sky-800 hover:underline"
                      >
                        {item.nup}
                      </button>
                      {proc && <div className="text-[11px] text-slate-500">{proc.tipo}</div>}
                    </td>
                    <td className="p-2.5">
                      <span className="rounded-full bg-purple-100 text-purple-900 px-2 py-0.5 font-semibold">
                        {item.grupo}
                      </span>
                    </td>
                    <td className="p-2.5 text-slate-700">{item.observacao || '-'}</td>
                    <td className="p-2.5 font-semibold text-slate-700">
                      {proc ? proc.unidadesAbertas.join(', ') || 'Concluído' : '-'}
                    </td>
                    <td className="p-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoverAcompanhamento(item.id)}
                        className="text-red-600 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 size={13} /> Remover
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* === 2. CONTROLE DE PRAZOS === */
export const ControlePrazosView: React.FC<{
  processos: Processo[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onOpenProcesso: (nup: string) => void;
  onTogglePrazoConcluido: (nup: string) => void;
}> = ({ processos, unidadeAtual, modoDicas, onOpenProcesso, onTogglePrazoConcluido }) => {
  const comPrazo = processos.filter((p) => p.prazoPorUnidade[unidadeAtual]);

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Clock size={20} className="text-rose-600" />
            <span>Controle de Prazos — {unidadeAtual}</span>
            <TipBadge tipId="tab_controle_prazos" enabled={modoDicas} />
          </h1>
          <p className="text-xs text-slate-500">
            Visão consolidada dos prazos internos da unidade (Amarelo: a vencer | Vermelho: vencido | Azul: concluído).
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1">
            <SeiRelogioPrazoIcon size={15} status="warning" /> A vencer
          </span>
          <span className="inline-flex items-center gap-1">
            <SeiRelogioPrazoIcon size={15} status="overdue" /> Vencido
          </span>
          <span className="inline-flex items-center gap-1">
            <SeiRelogioPrazoIcon size={15} status="done" /> Concluído
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 border-b text-slate-700 font-bold">
            <tr>
              <th className="p-2.5">Status</th>
              <th className="p-2.5">Processo</th>
              <th className="p-2.5">Descrição do Prazo</th>
              <th className="p-2.5">Data Limite</th>
              <th className="p-2.5">Responsável</th>
              <th className="p-2.5 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {comPrazo.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  Nenhum prazo definido para esta unidade.
                </td>
              </tr>
            ) : (
              comPrazo.map((p) => {
                const pr = p.prazoPorUnidade[unidadeAtual]!;
                const status = getPrazoStatus(pr.dataLimite, pr.concluido);
                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="p-2.5">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <SeiRelogioPrazoIcon size={17} status={status} />
                        {status === 'done' ? 'Concluído' : status === 'overdue' ? 'Vencido' : 'A vencer'}
                      </span>
                    </td>
                    <td className="p-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenProcesso(p.nup)}
                        className="font-mono font-bold text-sky-800 hover:underline"
                      >
                        {p.nup}
                      </button>
                      <div className="text-[11px] text-slate-500">{p.tipo}</div>
                    </td>
                    <td className="p-2.5">{pr.descricao}</td>
                    <td className="p-2.5 font-mono font-semibold">{formatDateBR(pr.dataLimite)}</td>
                    <td className="p-2.5">{pr.responsavel}</td>
                    <td className="p-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onTogglePrazoConcluido(p.nup)}
                        className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-semibold border ${
                          pr.concluido
                            ? 'bg-slate-100 text-slate-700 border-slate-300'
                            : 'bg-blue-600 text-white border-blue-700 hover:bg-blue-700'
                        }`}
                      >
                        <CheckCircle2 size={13} />
                        <span>{pr.concluido ? 'Reabrir' : 'Concluir Prazo'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* === 3. RETORNO PROGRAMADO === */
export const RetornoProgramadoView: React.FC<{
  retornos: RetornoProgramado[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onOpenProcesso: (nup: string) => void;
  onMarcarDevolvido: (id: string) => void;
}> = ({ retornos, unidadeAtual, modoDicas, onOpenProcesso, onMarcarDevolvido }) => {
  const today = todayISO();
  const paraDevolucao = retornos.filter((r) => r.unidadeDestino === unidadeAtual);
  const aguardandoRetorno = retornos.filter((r) => r.unidadeOrigem === unidadeAtual);

  const renderStatus = (r: RetornoProgramado) => {
    const st: 'done' | 'overdue' | 'warning' = r.devolvido
      ? 'done'
      : r.dataPrazo < today
      ? 'overdue'
      : 'warning';
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold">
        <SeiRetornoProgramadoIcon size={17} status={st} />
        {st === 'done' ? 'Devolvido' : st === 'overdue' ? 'Atrasado' : 'No Prazo'}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Hourglass size={20} className="text-amber-600" />
          <span>Retorno Programado — {unidadeAtual}</span>
          <TipBadge tipId="tab_retorno_programado" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Controle de processos enviados com expectativa de devolução e processos recebidos com prazo para retorno.
        </p>
      </div>

      {/* Para Devolução pela Unidade Atual */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="bg-amber-50 border-b border-amber-200 px-3 py-2 font-bold text-xs text-amber-950">
          Processos para Devolução por {unidadeAtual} ({paraDevolucao.length})
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b text-slate-700">
            <tr>
              <th className="p-2.5">Situação</th>
              <th className="p-2.5">Processo</th>
              <th className="p-2.5">Unidade Solicitante</th>
              <th className="p-2.5">Prazo</th>
              <th className="p-2.5">Observação</th>
              <th className="p-2.5 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {paraDevolucao.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-4 text-center text-slate-500">
                  Nenhum processo aguardando devolução por esta unidade.
                </td>
              </tr>
            ) : (
              paraDevolucao.map((r) => (
                <tr key={r.id}>
                  <td className="p-2.5">{renderStatus(r)}</td>
                  <td className="p-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenProcesso(r.nup)}
                      className="font-mono font-bold text-sky-800 hover:underline"
                    >
                      {r.nup}
                    </button>
                  </td>
                  <td className="p-2.5 font-semibold">{r.unidadeOrigem}</td>
                  <td className="p-2.5 font-mono">{formatDateBR(r.dataPrazo)}</td>
                  <td className="p-2.5">{r.observacao || '-'}</td>
                  <td className="p-2.5 text-right">
                    {!r.devolvido && (
                      <button
                        type="button"
                        onClick={() => onMarcarDevolvido(r.id)}
                        className="rounded bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 font-semibold"
                      >
                        Registrar Devolução
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {/* Aguardando Retorno de Outras Unidades */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="bg-sky-50 border-b border-sky-200 px-3 py-2 font-bold text-xs text-sky-950">
          Aguardando Retorno de Outras Unidades ({aguardandoRetorno.length})
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b text-slate-700">
            <tr>
              <th className="p-2.5">Situação</th>
              <th className="p-2.5">Processo</th>
              <th className="p-2.5">Unidade Destino</th>
              <th className="p-2.5">Prazo</th>
              <th className="p-2.5">Observação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {aguardandoRetorno.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-4 text-center text-slate-500">
                  Nenhum processo enviado com Retorno Programado ativo.
                </td>
              </tr>
            ) : (
              aguardandoRetorno.map((r) => (
                <tr key={r.id}>
                  <td className="p-2.5">{renderStatus(r)}</td>
                  <td className="p-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenProcesso(r.nup)}
                      className="font-mono font-bold text-sky-800 hover:underline"
                    >
                      {r.nup}
                    </button>
                  </td>
                  <td className="p-2.5 font-semibold">{r.unidadeDestino}</td>
                  <td className="p-2.5 font-mono">{formatDateBR(r.dataPrazo)}</td>
                  <td className="p-2.5">{r.observacao || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
};

/* === 4. PROCESSOS SOBRESTADOS === */
export const ProcessosSobrestadosView: React.FC<{
  processos: Processo[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onOpenProcesso: (nup: string) => void;
  onRemoverSobrestamento: (nup: string) => void;
}> = ({ processos, unidadeAtual, modoDicas, onOpenProcesso, onRemoverSobrestamento }) => {
  const sobrestados = processos.filter(
    (p) => p.status === 'sobrestado' && p.unidadesAbertas.includes(unidadeAtual)
  );

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <PauseCircle size={20} className="text-slate-700" />
          <span>Processos Sobrestados — {unidadeAtual}</span>
          <TipBadge tipId="tab_processos_sobrestados" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Processos suspensos temporariamente aguardando cumprimento de condição externa.
        </p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 border-b font-bold text-slate-700">
            <tr>
              <th className="p-2.5">Processo</th>
              <th className="p-2.5">Motivo do Sobrestamento</th>
              <th className="p-2.5">Data</th>
              <th className="p-2.5 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {sobrestados.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-slate-500">
                  Nenhum processo sobrestado nesta unidade.
                </td>
              </tr>
            ) : (
              sobrestados.map((p) => (
                <tr key={p.id}>
                  <td className="p-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenProcesso(p.nup)}
                      className="font-mono font-bold text-sky-800 hover:underline"
                    >
                      {p.nup}
                    </button>
                    <div className="text-[11px] text-slate-500">{p.especificacao}</div>
                  </td>
                  <td className="p-2.5 text-slate-700">{p.motivoSobrestamento || '-'}</td>
                  <td className="p-2.5 font-mono">{p.dataSobrestamento || '-'}</td>
                  <td className="p-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onRemoverSobrestamento(p.nup)}
                      className="inline-flex items-center gap-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 font-semibold"
                    >
                      <Play size={12} /> Remover Sobrestamento
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* === 5. PONTOS DE CONTROLE === */
export const PontosControleView: React.FC<{
  pontosControle: PontoControle[];
  processos: Processo[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onAddPontoControle: (nome: string, cor: string, descricao: string) => void;
  onDeletePontoControle: (id: string) => void;
  onOpenProcesso: (nup: string) => void;
}> = ({
  pontosControle,
  processos,
  unidadeAtual,
  modoDicas,
  onAddPontoControle,
  onDeletePontoControle,
  onOpenProcesso,
}) => {
  const [nome, setNome] = useState('');
  const [cor, setCor] = useState('#0EA5E9');
  const [desc, setDesc] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    onAddPontoControle(nome.trim(), cor, desc.trim());
    setNome('');
    setDesc('');
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Flag size={20} className="text-emerald-600" />
          <span>Pontos de Controle — {unidadeAtual}</span>
          <TipBadge tipId="tab_pontos_controle" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Configure marcos de acompanhamento das etapas internas dos processos.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-3.5 shadow-sm grid sm:grid-cols-4 gap-2 text-xs items-end">
        <div>
          <label className="block font-semibold mb-1">Nome da Etapa:</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Aguardando Conferência"
            className="w-full rounded border px-2.5 py-1.5"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Descrição:</label>
          <input
            type="text"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Objetivo do marco..."
            className="w-full rounded border px-2.5 py-1.5"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Cor da Bandeira:</label>
          <input type="color" value={cor} onChange={(e) => setCor(e.target.value)} className="h-8 w-16 rounded border" />
        </div>
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded bg-sei-petrol text-white font-semibold py-1.5 px-3">
          <Plus size={14} /> Criar Ponto de Controle
        </button>
      </form>

      <div className="grid md:grid-cols-2 gap-3">
        {pontosControle.map((pc) => {
          const procs = processos.filter(
            (p) => p.unidadesAbertas.includes(unidadeAtual) && p.pontoControlePorUnidade[unidadeAtual] === pc.id
          );
          return (
            <div key={pc.id} className="rounded-lg border bg-white p-3.5 shadow-sm text-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                  <SeiPontoControleIcon size={17} color={pc.cor} />
                  <span>{pc.nome}</span>
                </div>
                <button type="button" onClick={() => onDeletePontoControle(pc.id)} className="text-red-600 hover:underline">
                  Excluir
                </button>
              </div>
              <p className="text-slate-500">{pc.descricao}</p>
              <div className="pt-1 border-t">
                <span className="font-semibold text-slate-600">{procs.length} processo(s) nesta etapa:</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {procs.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onOpenProcesso(p.nup)}
                      className="font-mono text-[11px] bg-slate-100 hover:bg-sky-100 px-2 py-0.5 rounded border text-sky-800"
                    >
                      {p.nup}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
