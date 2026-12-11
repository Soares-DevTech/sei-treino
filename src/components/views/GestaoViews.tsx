import React, { useState } from 'react';
import {
  BookOpen,
  Layers,
  Users,
  Star,
  Contact,
  Trash2,
  Tag,
  FileText,
  Plus,
  RotateCcw,
  CheckCircle2,
  Send,
  Download,
} from 'lucide-react';
import {
  BaseConhecimentoItem,
  BlocoItem,
  Contato,
  FavoritoItem,
  GrupoItem,
  Marcador,
  Processo,
  TextoPadrao,
  UnidadeId,
} from '../../types/sei';
import { TIPOS_PROCESSO, UNIDADES_FICTICIAS } from '../../data/seedData';
import { TipBadge } from '../common/TipBadge';
import { SeiMarcadorIcon } from '../icons/SeiIcons';
import { stripHtml } from '../../utils/exportUtils';

/* === 1. BASE DE CONHECIMENTO === */
export const BaseConhecimentoView: React.FC<{
  itens: BaseConhecimentoItem[];
  modoDicas: boolean;
  onAddBase: (item: Omit<BaseConhecimentoItem, 'id' | 'atualizadoEm'>) => void;
}> = ({ itens, modoDicas, onAddBase }) => {
  const [tipo, setTipo] = useState(TIPOS_PROCESSO[0]);
  const [titulo, setTitulo] = useState('');
  const [orientacoes, setOrientacoes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !orientacoes.trim()) return;
    onAddBase({
      tipoProcesso: tipo,
      titulo: titulo.trim(),
      orientacoes: orientacoes.trim(),
      documentosSugeridos: ['Despacho', 'Nota Técnica'],
    });
    setTitulo('');
    setOrientacoes('');
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <BookOpen size={20} className="text-teal-700" />
          <span>Base de Conhecimento</span>
          <TipBadge tipId="tab_base_conhecimento" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Orientações normativas e documentos-modelo recomendados por Tipo de Processo.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-3">
          {itens.map((b) => (
            <div key={b.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-teal-50 text-teal-900 border border-teal-200 px-2 py-0.5 font-bold">
                  {b.tipoProcesso}
                </span>
                <span className="text-[11px] text-slate-400">Atualizado em {b.atualizadoEm}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-800">{b.titulo}</h3>
              <pre className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed bg-slate-50 p-2.5 rounded border">
                {b.orientacoes}
              </pre>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-slate-500 font-semibold">Modelos sugeridos:</span>
                {b.documentosSugeridos.map((d) => (
                  <span key={d} className="bg-slate-100 border px-2 py-0.5 rounded text-[11px]">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-4 shadow-sm space-y-3 text-xs h-fit">
          <h3 className="font-bold text-slate-800 border-b pb-1.5">Nova Orientação (Treino)</h3>
          <div>
            <label className="block font-semibold mb-1">Tipo de Processo:</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="w-full rounded border px-2 py-1.5">
              {TIPOS_PROCESSO.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Título:</label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full rounded border px-2.5 py-1.5"
              placeholder="Ex.: Checklist de instrução..."
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Passo a passo / Orientações:</label>
            <textarea
              rows={4}
              value={orientacoes}
              onChange={(e) => setOrientacoes(e.target.value)}
              className="w-full rounded border p-2"
            />
          </div>
          <button type="submit" className="w-full rounded bg-teal-700 hover:bg-teal-800 text-white font-semibold py-2">
            Publicar na Base
          </button>
        </form>
      </div>
    </div>
  );
};

/* === 2. BLOCOS (ASSINATURA, REUNIÃO E INTERNOS) === */
export const BlocosView: React.FC<{
  blocos: BlocoItem[];
  processos: Processo[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onCreateBloco: (tipo: BlocoItem['tipo'], descricao: string, unidadeDisp?: UnidadeId) => void;
  onDisponibilizarBloco: (blocoId: string) => void;
  onAssinarBlocoEmLote: (blocoId: string) => void;
  onOpenProcesso: (nup: string) => void;
}> = ({
  blocos,
  processos,
  unidadeAtual,
  modoDicas,
  onCreateBloco,
  onDisponibilizarBloco,
  onAssinarBlocoEmLote,
  onOpenProcesso,
}) => {
  const [tipoFiltro, setTipoFiltro] = useState<'Todos' | BlocoItem['tipo']>('Todos');
  const [novoTipo, setNovoTipo] = useState<BlocoItem['tipo']>('Assinatura');
  const [novaDesc, setNovaDesc] = useState('');
  const [unidadeDisp, setUnidadeDisp] = useState<UnidadeId>('TESTE-JUR');

  const visiveis = blocos.filter((b) => {
    const matchUnidade = b.unidadeCriadora === unidadeAtual || b.unidadesDisponibilizadas.includes(unidadeAtual);
    const matchTipo = tipoFiltro === 'Todos' || b.tipo === tipoFiltro;
    return matchUnidade && matchTipo;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaDesc.trim()) return;
    onCreateBloco(novoTipo, novaDesc.trim(), novoTipo === 'Assinatura' ? unidadeDisp : undefined);
    setNovaDesc('');
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Layers size={20} className="text-amber-700" />
            <span>Blocos (Assinatura, Reunião e Internos)</span>
            <TipBadge tipId="tab_blocos" enabled={modoDicas} />
          </h1>
          <p className="text-xs text-slate-500">
            Organize documentos para assinatura em lote (inclusive de outras unidades) ou pautas de reunião.
          </p>
        </div>
        <div className="flex gap-1 text-xs">
          {(['Todos', 'Assinatura', 'Reuniao', 'Interno'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTipoFiltro(t)}
              className={`px-2.5 py-1 rounded border font-semibold ${
                tipoFiltro === t ? 'bg-sei-petrol text-white border-sei-petrol' : 'bg-white text-slate-700'
              }`}
            >
              {t === 'Reuniao' ? 'Reunião' : t}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-3.5 shadow-sm grid sm:grid-cols-4 gap-2 text-xs items-end">
        <div>
          <label className="block font-semibold mb-1">Tipo de Bloco:</label>
          <select
            value={novoTipo}
            onChange={(e) => setNovoTipo(e.target.value as BlocoItem['tipo'])}
            className="w-full rounded border px-2 py-1.5"
          >
            <option value="Assinatura">Bloco de Assinatura</option>
            <option value="Reuniao">Bloco de Reunião</option>
            <option value="Interno">Bloco Interno</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Descrição:</label>
          <input
            type="text"
            value={novaDesc}
            onChange={(e) => setNovaDesc(e.target.value)}
            placeholder="Ex.: Minutas para assinatura conjunta"
            className="w-full rounded border px-2.5 py-1.5"
          />
        </div>
        {novoTipo === 'Assinatura' ? (
          <div>
            <label className="block font-semibold mb-1">Disponibilizar para:</label>
            <select
              value={unidadeDisp}
              onChange={(e) => setUnidadeDisp(e.target.value as UnidadeId)}
              className="w-full rounded border px-2 py-1.5"
            >
              {UNIDADES_FICTICIAS.filter((u) => u.id !== unidadeAtual).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.id}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="text-[11px] text-slate-500 pb-1.5">Bloco restrito à unidade {unidadeAtual}</div>
        )}
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded bg-sei-petrol text-white font-semibold py-1.5 px-3">
          <Plus size={14} /> Novo Bloco
        </button>
      </form>

      <div className="space-y-3">
        {visiveis.map((b) => (
          <div key={b.id} className="rounded-lg border bg-white p-4 shadow-sm text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm text-sei-petrol">Bloco #{b.numero}</span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">{b.tipo}</span>
                <span className="px-2 py-0.5 rounded bg-slate-100 border font-medium">{b.estado}</span>
              </div>
              <div className="flex items-center gap-2">
                {b.tipo === 'Assinatura' && b.estado === 'Aberto' && b.unidadeCriadora === unidadeAtual && (
                  <button
                    type="button"
                    onClick={() => onDisponibilizarBloco(b.id)}
                    className="inline-flex items-center gap-1 rounded bg-sky-700 hover:bg-sky-800 text-white px-2.5 py-1 font-semibold"
                  >
                    <Send size={12} /> Disponibilizar
                  </button>
                )}
                {b.tipo === 'Assinatura' && (
                  <button
                    type="button"
                    onClick={() => onAssinarBlocoEmLote(b.id)}
                    className="inline-flex items-center gap-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 font-semibold"
                  >
                    <CheckCircle2 size={12} /> Assinar Documentos em Lote
                  </button>
                )}
              </div>
            </div>
            <p className="font-semibold text-slate-800">{b.descricao}</p>
            <p className="text-slate-500">
              Criado por <strong>{b.unidadeCriadora}</strong> em {b.dataCriacao}
              {b.unidadesDisponibilizadas.length > 0 && ` • Disponibilizado para: ${b.unidadesDisponibilizadas.join(', ')}`}
            </p>
            <div className="pt-2 border-t flex flex-wrap gap-2 items-center">
              <span className="font-semibold text-slate-600">Processos incluídos:</span>
              {b.processosNups.length === 0 ? (
                <span className="text-slate-400">Nenhum processo incluído ainda</span>
              ) : (
                b.processosNups.map((nup) => {
                  const p = processos.find((x) => x.nup === nup);
                  return (
                    <button
                      key={nup}
                      type="button"
                      onClick={() => onOpenProcesso(nup)}
                      className="font-mono bg-slate-100 hover:bg-sky-100 border px-2 py-0.5 rounded text-sky-800"
                    >
                      {nup} {p ? `(${p.documentos.filter((d) => !d.assinado && !d.externo).length} rasc.)` : ''}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* === 3. CONTATOS === */
export const ContatosView: React.FC<{
  contatos: Contato[];
  modoDicas: boolean;
  onAddContato: (c: Omit<Contato, 'id'>) => void;
  onDeleteContato: (id: string) => void;
}> = ({ contatos, modoDicas, onAddContato, onDeleteContato }) => {
  const [busca, setBusca] = useState('');
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<Contato['tipo']>('Pessoa Fisica');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cidadeUf, setCidadeUf] = useState('Brasília/DF');

  const filtrados = contatos.filter(
    (c) =>
      c.nome.toLowerCase().includes(busca.toLowerCase()) ||
      c.email.toLowerCase().includes(busca.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    onAddContato({
      nome: nome.trim(),
      tipo,
      email: email.trim() || 'contato@exemplo-treino.invalid',
      telefone: telefone.trim() || '(00) 90000-0000',
      cidadeUf: cidadeUf.trim() || 'Brasília/DF',
    });
    setNome('');
    setEmail('');
    setTelefone('');
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Users size={20} className="text-sky-700" />
          <span>Contatos (Interessados e Destinatários Fictícios)</span>
          <TipBadge tipId="tab_contatos" enabled={modoDicas} />
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-3.5 shadow-sm grid sm:grid-cols-5 gap-2 text-xs items-end">
        <div>
          <label className="block font-semibold mb-1">Nome Completo / Razão Social:</label>
          <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full rounded border px-2.5 py-1.5" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Natureza:</label>
          <select value={tipo} onChange={(e) => setTipo(e.target.value as Contato['tipo'])} className="w-full rounded border px-2 py-1.5">
            <option value="Pessoa Fisica">Pessoa Física</option>
            <option value="Pessoa Juridica">Pessoa Jurídica</option>
            <option value="Orgao Publico (Ficticio)">Órgão Público (Fictício)</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">E-mail Fictício:</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded border px-2.5 py-1.5" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Cidade/UF:</label>
          <input type="text" value={cidadeUf} onChange={(e) => setCidadeUf(e.target.value)} className="w-full rounded border px-2.5 py-1.5" />
        </div>
        <button type="submit" className="rounded bg-sei-petrol text-white font-semibold py-1.5 px-3">
          + Cadastrar Contato
        </button>
      </form>

      <input
        type="text"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Filtrar contatos por nome ou e-mail..."
        className="w-full max-w-sm rounded border bg-white px-3 py-1.5 text-xs"
      />

      <div className="rounded-lg border bg-white overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 border-b font-bold text-slate-700">
            <tr>
              <th className="p-2.5">Nome</th>
              <th className="p-2.5">Tipo</th>
              <th className="p-2.5">E-mail</th>
              <th className="p-2.5">Cidade/UF</th>
              <th className="p-2.5 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtrados.map((c) => (
              <tr key={c.id}>
                <td className="p-2.5 font-semibold text-slate-800">{c.nome}</td>
                <td className="p-2.5">{c.tipo}</td>
                <td className="p-2.5 font-mono text-slate-600">{c.email}</td>
                <td className="p-2.5">{c.cidadeUf}</td>
                <td className="p-2.5 text-right">
                  <button type="button" onClick={() => onDeleteContato(c.id)} className="text-red-600 hover:underline">
                    Remover
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* === 4. FAVORITOS === */
export const FavoritosView: React.FC<{
  favoritos: FavoritoItem[];
  modoDicas: boolean;
  onOpenProcesso: (nup: string) => void;
  onRemoveFavorito: (id: string) => void;
}> = ({ favoritos, modoDicas, onOpenProcesso, onRemoveFavorito }) => (
  <div className="space-y-4">
    <div className="border-b border-slate-200 pb-2">
      <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
        <Star size={20} className="text-amber-500" />
        <span>Favoritos</span>
        <TipBadge tipId="tab_favoritos" enabled={modoDicas} />
      </h1>
      <p className="text-xs text-slate-500">Processos favoritos e modelos de documentos salvos para reutilização.</p>
    </div>

    <div className="grid md:grid-cols-2 gap-3">
      {favoritos.length === 0 ? (
        <p className="text-xs text-slate-500">Nenhum favorito salvo ainda.</p>
      ) : (
        favoritos.map((f) => (
          <div key={f.id} className="rounded-lg border bg-white p-3.5 shadow-sm text-xs flex items-start justify-between gap-3">
            <div>
              <span className="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-semibold mb-1">
                {f.tipo === 'processo' ? 'Processo Favorito' : `Modelo: ${f.tipoDocumento}`}
              </span>
              {f.nup ? (
                <button
                  type="button"
                  onClick={() => onOpenProcesso(f.nup!)}
                  className="block font-mono font-bold text-sky-800 hover:underline text-sm"
                >
                  {f.nup}
                </button>
              ) : null}
              <p className="font-semibold text-slate-800">{f.titulo}</p>
              <p className="text-[11px] text-slate-400 mt-1">Salvo em {f.dataFavoritado}</p>
            </div>
            <button type="button" onClick={() => onRemoveFavorito(f.id)} className="text-red-600 hover:underline">
              Remover
            </button>
          </div>
        ))
      )}
    </div>
  </div>
);

/* === 5. GRUPOS (CONTATOS, E-MAIL E ENVIO) === */
export const GruposView: React.FC<{
  grupos: GrupoItem[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onAddGrupo: (nome: string, categoria: GrupoItem['categoria'], membros: string[]) => void;
  onDeleteGrupo: (id: string) => void;
}> = ({ grupos, unidadeAtual, modoDicas, onAddGrupo, onDeleteGrupo }) => {
  const [nome, setNome] = useState('');
  const [cat, setCat] = useState<GrupoItem['categoria']>('Envio');
  const [membrosTxt, setMembrosTxt] = useState('TESTE-RH, TESTE-FIN');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    const membros = membrosTxt
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onAddGrupo(nome.trim(), cat, membros);
    setNome('');
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Contact size={20} className="text-cyan-700" />
          <span>Grupos (Contatos, E-mail e Envio) — {unidadeAtual}</span>
          <TipBadge tipId="tab_grupos" enabled={modoDicas} />
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-3.5 shadow-sm grid sm:grid-cols-4 gap-2 text-xs items-end">
        <div>
          <label className="block font-semibold mb-1">Nome do Grupo:</label>
          <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full rounded border px-2.5 py-1.5" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Categoria:</label>
          <select value={cat} onChange={(e) => setCat(e.target.value as GrupoItem['categoria'])} className="w-full rounded border px-2 py-1.5">
            <option value="Envio">Grupo de Envio (Unidades)</option>
            <option value="E-mail">Grupo de E-mail</option>
            <option value="Contatos">Grupo de Contatos</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Membros (separados por vírgula):</label>
          <input type="text" value={membrosTxt} onChange={(e) => setMembrosTxt(e.target.value)} className="w-full rounded border px-2.5 py-1.5" />
        </div>
        <button type="submit" className="rounded bg-sei-petrol text-white font-semibold py-1.5 px-3">
          + Criar Grupo
        </button>
      </form>

      <div className="grid md:grid-cols-3 gap-3">
        {grupos.map((g) => (
          <div key={g.id} className="rounded-lg border bg-white p-3.5 shadow-sm text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-cyan-50 text-cyan-900 border border-cyan-200 font-bold">
                {g.categoria}
              </span>
              <button type="button" onClick={() => onDeleteGrupo(g.id)} className="text-red-600 hover:underline">
                Excluir
              </button>
            </div>
            <h3 className="font-bold text-slate-800">{g.nome}</h3>
            <div className="flex flex-wrap gap-1">
              {g.membros.map((m) => (
                <span key={m} className="bg-slate-100 border px-2 py-0.5 rounded text-[11px]">
                  {m}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* === 6. LIXEIRA === */
export const LixeiraView: React.FC<{
  processos: Processo[];
  modoDicas: boolean;
  onRestaurarDocumento: (nup: string, docId: string) => void;
}> = ({ processos, modoDicas, onRestaurarDocumento }) => {
  const excluidos = processos.flatMap((p) =>
    p.documentos
      .filter((d) => d.excluidoParaLixeira)
      .map((d) => ({ nup: p.nup, doc: d }))
  );

  const downloadDraftTxt = (nup: string, titulo: string, numeroSei: string, html: string) => {
    const content = `SEI-TREINO (LIXEIRA) — Processo ${nup}\nSEI nº ${numeroSei} — ${titulo}\n\n${stripHtml(html)}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lixeira_${numeroSei}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Trash2 size={20} className="text-slate-600" />
          <span>Lixeira de Documentos</span>
          <TipBadge tipId="tab_lixeira" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Recupere minutas excluídas ou realize o download temporário do conteúdo.
        </p>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 border-b font-bold text-slate-700">
            <tr>
              <th className="p-2.5">Documento</th>
              <th className="p-2.5">Processo (NUP)</th>
              <th className="p-2.5">Data Exclusão</th>
              <th className="p-2.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {excluidos.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-slate-500">
                  A Lixeira está vazia. Exclua um rascunho não assinado na Tela do Processo para vê-lo aqui.
                </td>
              </tr>
            ) : (
              excluidos.map(({ nup, doc }) => (
                <tr key={doc.id}>
                  <td className="p-2.5 font-semibold">
                    {doc.tipo} ({doc.numeroSei}) — {doc.titulo}
                  </td>
                  <td className="p-2.5 font-mono">{nup}</td>
                  <td className="p-2.5">{doc.dataExclusao || '-'}</td>
                  <td className="p-2.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => downloadDraftTxt(nup, doc.titulo, doc.numeroSei, doc.conteudoHtml)}
                      className="inline-flex items-center gap-1 rounded border px-2 py-1 hover:bg-slate-100"
                    >
                      <Download size={12} /> Baixar TXT
                    </button>
                    <button
                      type="button"
                      onClick={() => onRestaurarDocumento(nup, doc.id)}
                      className="inline-flex items-center gap-1 rounded bg-emerald-700 text-white px-2.5 py-1 font-semibold"
                    >
                      <RotateCcw size={12} /> Restaurar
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

/* === 7. MARCADORES === */
export const MarcadoresView: React.FC<{
  marcadores: Marcador[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onAddMarcador: (nome: string, cor: string, descricao: string) => void;
  onDeleteMarcador: (id: string) => void;
}> = ({ marcadores, unidadeAtual, modoDicas, onAddMarcador, onDeleteMarcador }) => {
  const [nome, setNome] = useState('');
  const [cor, setCor] = useState('#7C3AED');
  const [desc, setDesc] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    onAddMarcador(nome.trim(), cor, desc.trim());
    setNome('');
    setDesc('');
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Tag size={20} className="text-pink-600" />
          <span>Marcadores — {unidadeAtual}</span>
          <TipBadge tipId="tab_marcadores" enabled={modoDicas} />
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-3.5 shadow-sm grid sm:grid-cols-4 gap-2 text-xs items-end">
        <div>
          <label className="block font-semibold mb-1">Nome da Etiqueta:</label>
          <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full rounded border px-2.5 py-1.5" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Descrição:</label>
          <input type="text" value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded border px-2.5 py-1.5" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Cor:</label>
          <input type="color" value={cor} onChange={(e) => setCor(e.target.value)} className="h-8 w-16 rounded border" />
        </div>
        <button type="submit" className="rounded bg-sei-petrol text-white font-semibold py-1.5 px-3">
          + Criar Marcador
        </button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {marcadores.map((m) => (
          <div key={m.id} className="rounded-lg border bg-white p-3.5 shadow-sm text-xs flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <SeiMarcadorIcon size={17} color={m.cor} />
                <span>{m.nome}</span>
              </div>
              <p className="text-slate-500 mt-1">{m.descricao || 'Sem descrição'}</p>
            </div>
            <button type="button" onClick={() => onDeleteMarcador(m.id)} className="text-red-600 hover:underline">
              Excluir
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* === 8. TEXTOS PADRÃO === */
export const TextosPadraoView: React.FC<{
  textosPadrao: TextoPadrao[];
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onAddTextoPadrao: (nome: string, descricao: string, conteudoHtml: string) => void;
  onDeleteTextoPadrao: (id: string) => void;
}> = ({ textosPadrao, unidadeAtual, modoDicas, onAddTextoPadrao, onDeleteTextoPadrao }) => {
  const [nome, setNome] = useState('');
  const [desc, setDesc] = useState('');
  const [conteudo, setConteudo] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !conteudo.trim()) return;
    onAddTextoPadrao(nome.trim(), desc.trim(), `<p>${conteudo.trim().replace(/\n/g, '</p><p>')}</p>`);
    setNome('');
    setDesc('');
    setConteudo('');
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-2">
        <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <FileText size={20} className="text-violet-700" />
          <span>Textos Padrão (AutoTextos) — {unidadeAtual}</span>
          <TipBadge tipId="tab_textos_padrao" enabled={modoDicas} />
        </h1>
        <p className="text-xs text-slate-500">
          Crie trechos padronizados que ficam disponíveis com 1 clique no Editor Interno de documentos.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-3">
          {textosPadrao.map((tp) => (
            <div key={tp.id} className="rounded-lg border bg-white p-4 shadow-sm text-xs space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-800">{tp.nome}</h3>
                <button type="button" onClick={() => onDeleteTextoPadrao(tp.id)} className="text-red-600 hover:underline">
                  Excluir
                </button>
              </div>
              <p className="text-slate-500">{tp.descricao}</p>
              <div
                className="rounded border bg-slate-50 p-3 text-slate-700 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: tp.conteudoHtml }}
              />
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-4 shadow-sm space-y-3 text-xs h-fit">
          <h3 className="font-bold text-slate-800 border-b pb-1.5">Novo Texto Padrão</h3>
          <div>
            <label className="block font-semibold mb-1">Nome / Atalho:</label>
            <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full rounded border px-2.5 py-1.5" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Descrição:</label>
            <input type="text" value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded border px-2.5 py-1.5" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Conteúdo do Texto:</label>
            <textarea rows={5} value={conteudo} onChange={(e) => setConteudo(e.target.value)} className="w-full rounded border p-2" />
          </div>
          <button type="submit" className="w-full rounded bg-violet-700 hover:bg-violet-800 text-white font-semibold py-2">
            Salvar Texto Padrão
          </button>
        </form>
      </div>
    </div>
  );
};
