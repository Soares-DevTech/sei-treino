import React, { useMemo, useState } from 'react';
import { BarChart3, SearchCheck } from 'lucide-react';
import { Marcador, NivelAcesso, Processo, UnidadeId } from '../../types/sei';
import { TIPOS_PROCESSO, UNIDADES_FICTICIAS } from '../../data/seedData';
import { TipBadge } from '../common/TipBadge';
import { formatDateBR } from '../../utils/exportUtils';

/* === ESTATÍSTICAS === */
export const EstatisticasView: React.FC<{
  processos: Processo[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
}> = ({ processos, unidadeAtual, modoDicas }) => {
  const ativos = processos.filter((p) => p.status !== 'anexado');

  const porUnidade = UNIDADES_FICTICIAS.map((u) => ({
    unidade: u.id,
    abertos: ativos.filter((p) => p.unidadesAbertas.includes(u.id)).length,
    gerados: ativos.filter((p) => p.unidadeGeradora === u.id).length,
  }));

  const porTipo = useMemo(() => {
    const map: Record<string, number> = {};
    ativos.forEach((p) => {
      map[p.tipo] = (map[p.tipo] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [ativos]);

  const porNivel: Record<NivelAcesso, number> = {
    Publico: ativos.filter((p) => p.nivelAcesso === 'Publico').length,
    Restrito: ativos.filter((p) => p.nivelAcesso === 'Restrito').length,
    Sigiloso: ativos.filter((p) => p.nivelAcesso === 'Sigiloso').length,
  };

  const totalDocs = ativos.reduce((acc, p) => acc + p.documentos.filter((d) => !d.excluidoParaLixeira).length, 0);
  const totalAssinados = ativos.reduce(
    (acc, p) => acc + p.documentos.filter((d) => !d.excluidoParaLixeira && d.assinado).length,
    0
  );

  // Tempo médio simulado baseado na dataAutuacao
  const tempoMedioDias = useMemo(() => {
    if (ativos.length === 0) return '0.0';
    const now = Date.now();
    const totalDias = ativos.reduce((acc, p) => {
      const dt = new Date(p.dataAutuacao).getTime();
      const diff = Number.isNaN(dt) ? 2 : Math.max(1, Math.round((now - dt) / (1000 * 60 * 60 * 24)));
      return acc + diff;
    }, 0);
    return (totalDias / ativos.length).toFixed(1);
  }, [ativos]);

  const maxUnidade = Math.max(1, ...porUnidade.map((u) => Math.max(u.abertos, u.gerados)));
  const maxTipo = Math.max(1, ...porTipo.map(([, v]) => v));

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <BarChart3 size={20} className="text-indigo-700" />
          <span>Estatísticas e Monitoramento Geral — {unidadeAtual}</span>
          <TipBadge tipId="tab_estatisticas" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Indicadores consolidados por unidade fictícia, tipo de processo, nível de acesso e tempo médio de tramitação.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="rounded-lg border bg-white p-3.5 shadow-sm">
          <span className="text-slate-500 block">Total de Processos Ativos</span>
          <span className="text-2xl font-black text-sei-petrol">{ativos.length}</span>
        </div>
        <div className="rounded-lg border bg-white p-3.5 shadow-sm">
          <span className="text-slate-500 block">Documentos Gerados / Assinados</span>
          <span className="text-2xl font-black text-emerald-700">
            {totalDocs} / {totalAssinados}
          </span>
        </div>
        <div className="rounded-lg border bg-white p-3.5 shadow-sm">
          <span className="text-slate-500 block">Tempo Médio de Permanência</span>
          <span className="text-2xl font-black text-indigo-700">{tempoMedioDias} dias</span>
        </div>
        <div className="rounded-lg border bg-white p-3.5 shadow-sm">
          <span className="text-slate-500 block">Processos Sobrestados</span>
          <span className="text-2xl font-black text-slate-700">
            {ativos.filter((p) => p.status === 'sobrestado').length}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Gráfico por Unidade */}
        <div className="rounded-lg border bg-white p-4 shadow-sm space-y-3 text-xs">
          <h2 className="font-bold text-slate-800 border-b pb-1.5">Processos Abertos vs. Gerados por Unidade</h2>
          <div className="space-y-3">
            {porUnidade.map((u) => (
              <div key={u.unidade} className="space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{u.unidade}</span>
                  <span>
                    Abertos: {u.abertos} | Gerados: {u.gerados}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-sei-petrol rounded"
                      style={{ width: `${(u.abertos / maxUnidade) * 100}%` }}
                    />
                  </div>
                  <div className="h-2 w-full rounded bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded"
                      style={{ width: `${(u.gerados / maxUnidade) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gráfico por Nível de Acesso e Tipo */}
        <div className="rounded-lg border bg-white p-4 shadow-sm space-y-4 text-xs">
          <div>
            <h2 className="font-bold text-slate-800 border-b pb-1.5 mb-2">Por Nível de Acesso</h2>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded bg-emerald-50 border border-emerald-200 p-2.5">
                <div className="text-lg font-black text-emerald-800">{porNivel.Publico}</div>
                <div className="font-semibold text-emerald-700">Públicos</div>
              </div>
              <div className="rounded bg-amber-50 border border-amber-200 p-2.5">
                <div className="text-lg font-black text-amber-800">{porNivel.Restrito}</div>
                <div className="font-semibold text-amber-700">Restritos</div>
              </div>
              <div className="rounded bg-slate-900 text-white p-2.5">
                <div className="text-lg font-black text-sky-300">{porNivel.Sigiloso}</div>
                <div className="font-semibold text-slate-200">Sigilosos</div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-bold text-slate-800 border-b pb-1.5 mb-2">Por Tipo de Processo</h2>
            <div className="space-y-2">
              {porTipo.map(([tipo, count]) => (
                <div key={tipo}>
                  <div className="flex justify-between mb-0.5">
                    <span className="truncate pr-2">{tipo}</span>
                    <span className="font-bold">{count}</span>
                  </div>
                  <div className="h-2 w-full rounded bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded"
                      style={{ width: `${(count / maxTipo) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* === PESQUISA AVANÇADA === */
export const PesquisaAvancadaView: React.FC<{
  processos: Processo[];
  marcadores: Marcador[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  initialQuery?: string;
  onOpenProcesso: (nup: string) => void;
}> = ({ processos, marcadores, unidadeAtual, modoDicas, initialQuery = '', onOpenProcesso }) => {
  const [texto, setTexto] = useState(initialQuery);
  const [unidadeFiltro, setUnidadeFiltro] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState('');
  const [nivelFiltro, setNivelFiltro] = useState('');
  const [marcadorFiltro, setMarcadorFiltro] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  React.useEffect(() => {
    if (initialQuery) setTexto(initialQuery);
  }, [initialQuery]);

  const resultados = useMemo(() => {
    const q = texto.trim().toLowerCase();
    return processos.filter((p) => {
      if (unidadeFiltro && p.unidadeGeradora !== unidadeFiltro && !p.unidadesAbertas.includes(unidadeFiltro as UnidadeId)) {
        return false;
      }
      if (tipoFiltro && p.tipo !== tipoFiltro) return false;
      if (nivelFiltro && p.nivelAcesso !== nivelFiltro) return false;
      if (marcadorFiltro && p.marcadorPorUnidade[unidadeAtual] !== marcadorFiltro) return false;
      if (dataInicio && p.dataAutuacao < dataInicio) return false;
      if (dataFim && p.dataAutuacao > dataFim) return false;
      if (q) {
        const inProc =
          p.nup.toLowerCase().includes(q) ||
          p.tipo.toLowerCase().includes(q) ||
          p.especificacao.toLowerCase().includes(q) ||
          p.interessados.join(' ').toLowerCase().includes(q) ||
          p.observacao.toLowerCase().includes(q);
        const inDocs = p.documentos.some(
          (d) =>
            !d.excluidoParaLixeira &&
            (d.titulo.toLowerCase().includes(q) ||
              d.numeroSei.includes(q) ||
              d.conteudoHtml.toLowerCase().includes(q))
        );
        if (!inProc && !inDocs) return false;
      }
      return true;
    });
  }, [processos, texto, unidadeFiltro, tipoFiltro, nivelFiltro, marcadorFiltro, dataInicio, dataFim, unidadeAtual]);

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <SearchCheck size={20} className="text-sky-800" />
          <span>Pesquisa Avançada</span>
          <TipBadge tipId="tab_pesquisa_avancada" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Combine texto livre, unidade, tipo de processo, marcador, nível de acesso e período de autuação.
        </p>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm grid sm:grid-cols-3 gap-3 text-xs">
        <div className="sm:col-span-3">
          <label className="block font-semibold mb-1">Texto para Pesquisa (NUP, Assunto, Interessado ou Conteúdo dos Documentos):</label>
          <input
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Digite termos de busca..."
            className="w-full rounded border px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Unidade:</label>
          <select value={unidadeFiltro} onChange={(e) => setUnidadeFiltro(e.target.value)} className="w-full rounded border px-2 py-1.5">
            <option value="">Todas as unidades</option>
            {UNIDADES_FICTICIAS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.id}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Tipo de Processo:</label>
          <select value={tipoFiltro} onChange={(e) => setTipoFiltro(e.target.value)} className="w-full rounded border px-2 py-1.5">
            <option value="">Todos os tipos</option>
            {TIPOS_PROCESSO.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Nível de Acesso / Marcador:</label>
          <div className="grid grid-cols-2 gap-1.5">
            <select value={nivelFiltro} onChange={(e) => setNivelFiltro(e.target.value)} className="rounded border px-2 py-1.5">
              <option value="">Nível (Todos)</option>
              <option value="Publico">Público</option>
              <option value="Restrito">Restrito</option>
              <option value="Sigiloso">Sigiloso</option>
            </select>
            <select value={marcadorFiltro} onChange={(e) => setMarcadorFiltro(e.target.value)} className="rounded border px-2 py-1.5">
              <option value="">Marcador</option>
              {marcadores.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block font-semibold mb-1">Data Início:</label>
          <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} className="w-full rounded border px-2 py-1.5" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Data Fim:</label>
          <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} className="w-full rounded border px-2 py-1.5" />
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => {
              setTexto('');
              setUnidadeFiltro('');
              setTipoFiltro('');
              setNivelFiltro('');
              setMarcadorFiltro('');
              setDataInicio('');
              setDataFim('');
            }}
            className="rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 font-semibold"
          >
            Limpar Filtros
          </button>
        </div>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden shadow-sm">
        <div className="bg-slate-100 border-b px-3 py-2 text-xs font-bold text-slate-700">
          Resultados encontrados: {resultados.length}
        </div>
        <div className="divide-y divide-slate-200 text-xs">
          {resultados.length === 0 ? (
            <div className="p-6 text-center text-slate-500">Nenhum processo encontrado com os filtros aplicados.</div>
          ) : (
            resultados.map((p) => (
              <div key={p.id} className="p-3 hover:bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenProcesso(p.nup)}
                    className="font-mono font-bold text-sm text-sky-800 hover:underline"
                  >
                    {p.nup}
                  </button>
                  <div className="font-semibold text-slate-800">{p.especificacao}</div>
                  <div className="text-[11px] text-slate-500">
                    {p.tipo} • Gerado em {p.unidadeGeradora} ({formatDateBR(p.dataAutuacao)}) • Interessados:{' '}
                    {p.interessados.join(', ') || '-'}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-slate-100 border font-semibold">{p.nivelAcesso}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
