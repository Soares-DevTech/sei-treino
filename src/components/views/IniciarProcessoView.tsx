import React, { useState } from 'react';
import { FilePlus2, Plus, X, AlertCircle } from 'lucide-react';
import { Contato, NivelAcesso, UnidadeId } from '../../types/sei';
import { HIPOTESES_LEGAIS, TIPOS_PROCESSO } from '../../data/seedData';
import { TipBadge } from '../common/TipBadge';

interface IniciarProcessoViewProps {
  unidadeAtual: UnidadeId;
  contatos: Contato[];
  modoDicas: boolean;
  relacionarComNup?: string | null;
  onClearRelacionar?: () => void;
  onCreateProcesso: (payload: {
    tipo: string;
    especificacao: string;
    interessados: string[];
    observacao: string;
    nivelAcesso: NivelAcesso;
    hipoteseLegal?: string;
    relacionarComNup?: string;
  }) => void;
}

export const IniciarProcessoView: React.FC<IniciarProcessoViewProps> = ({
  unidadeAtual,
  contatos,
  modoDicas,
  relacionarComNup,
  onClearRelacionar,
  onCreateProcesso,
}) => {
  const [tipo, setTipo] = useState(TIPOS_PROCESSO[0]);
  const [especificacao, setEspecificacao] = useState('');
  const [interessadoInput, setInteressadoInput] = useState('');
  const [interessados, setInteressados] = useState<string[]>([]);
  const [observacao, setObservacao] = useState('');
  const [nivelAcesso, setNivelAcesso] = useState<NivelAcesso>('Publico');
  const [hipoteseLegal, setHipoteseLegal] = useState(HIPOTESES_LEGAIS[0]);
  const [erro, setErro] = useState('');

  const addInteressado = (nome: string) => {
    const trimmed = nome.trim();
    if (!trimmed || interessados.includes(trimmed)) return;
    setInteressados((prev) => [...prev, trimmed]);
    setInteressadoInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!especificacao.trim()) {
      setErro('Informe a Especificação do processo (resumo claro do assunto).');
      return;
    }
    if (nivelAcesso !== 'Publico' && !hipoteseLegal) {
      setErro('Processos Restritos ou Sigilosos exigem Hipótese Legal.');
      return;
    }
    setErro('');
    onCreateProcesso({
      tipo,
      especificacao: especificacao.trim(),
      interessados,
      observacao: observacao.trim(),
      nivelAcesso,
      hipoteseLegal: nivelAcesso !== 'Publico' ? hipoteseLegal : undefined,
      relacionarComNup: relacionarComNup || undefined,
    });
  };

  return (
    <div className="max-w-3xl space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <FilePlus2 size={20} className="text-emerald-700" />
          <span>Iniciar Processo — {unidadeAtual}</span>
          <TipBadge tipId="tab_iniciar_processo" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Autue um novo processo eletrônico fictício seguindo as regras do Manual do SEI 4.0+.
        </p>
      </div>

      {relacionarComNup && (
        <div className="rounded-lg bg-sky-50 border border-sky-200 p-3 flex items-center justify-between text-xs text-sky-900">
          <span>
            Este novo processo será criado já relacionado ao processo <strong>{relacionarComNup}</strong>.
          </span>
          <button type="button" onClick={onClearRelacionar} className="text-sky-700 hover:underline font-semibold">
            Desvincular
          </button>
        </div>
      )}

      {erro && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle size={15} />
          <span>{erro}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">1. Escolha o Tipo do Processo *</label>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-sei-petrol focus:outline-none"
          >
            {TIPOS_PROCESSO.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">2. Especificação *</label>
          <input
            type="text"
            value={especificacao}
            onChange={(e) => setEspecificacao(e.target.value)}
            placeholder="Ex.: Solicitação de material didático para oficina de treinamento"
            className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-sei-petrol focus:outline-none"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            Descreva de forma objetiva o assunto específico deste processo (ajuda muito nas pesquisas futuras).
          </p>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">3. Interessados</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={interessadoInput}
              onChange={(e) => setInteressadoInput(e.target.value)}
              placeholder="Digite o nome fictício e clique em Adicionar"
              className="flex-1 rounded border border-slate-300 px-3 py-1.5"
            />
            <button
              type="button"
              onClick={() => addInteressado(interessadoInput)}
              className="inline-flex items-center gap-1 rounded bg-slate-200 hover:bg-slate-300 px-3 py-1.5 font-semibold text-slate-800"
            >
              <Plus size={14} /> Adicionar
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            <span className="text-[11px] text-slate-500 mr-1">Contatos rápidos:</span>
            {contatos.slice(0, 4).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => addInteressado(c.nome)}
                className="text-[11px] rounded-full bg-slate-100 hover:bg-sky-100 border border-slate-300 px-2 py-0.5 text-slate-700"
              >
                + {c.nome}
              </button>
            ))}
          </div>
          {interessados.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {interessados.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full bg-sky-100 border border-sky-300 px-2.5 py-0.5 font-medium text-sky-900"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => setInteressados((prev) => prev.filter((x) => x !== item))}
                    className="text-sky-700 hover:text-red-600"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">4. Observações desta Unidade</label>
          <textarea
            rows={2}
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            placeholder="Informações complementares visíveis na unidade..."
            className="w-full rounded border border-slate-300 p-2.5"
          />
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-3">
          <label className="block font-bold text-slate-700">5. Nível de Acesso *</label>
          <div className="flex flex-wrap gap-4">
            {(['Publico', 'Restrito', 'Sigiloso'] as NivelAcesso[]).map((n) => (
              <label key={n} className="flex items-center gap-1.5 cursor-pointer font-semibold">
                <input
                  type="radio"
                  name="nivel"
                  checked={nivelAcesso === n}
                  onChange={() => setNivelAcesso(n)}
                />
                <span>{n === 'Publico' ? 'Público' : n}</span>
              </label>
            ))}
          </div>

          {nivelAcesso !== 'Publico' && (
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Hipótese Legal (obrigatória para {nivelAcesso}):
              </label>
              <select
                value={hipoteseLegal}
                onChange={(e) => setHipoteseLegal(e.target.value)}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5"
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

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 text-xs shadow"
          >
            <FilePlus2 size={15} /> Salvar e Gerar NUP
          </button>
        </div>
      </form>
    </div>
  );
};
