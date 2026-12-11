import React, { useState } from 'react';
import { X, AlertTriangle, CheckCircle2, Copy } from 'lucide-react';
import {
  BlocoItem,
  GrupoItem,
  Marcador,
  PontoControle,
  Processo,
  UnidadeId,
} from '../../types/sei';
import { UNIDADES_FICTICIAS, USUARIOS_FICTICIOS } from '../../data/seedData';
import { todayISO } from '../../utils/exportUtils';

export type ProcessModalType =
  | 'enviar'
  | 'andamento'
  | 'atribuir'
  | 'bloco'
  | 'sobrestar'
  | 'anotacoes'
  | 'acompanhamento'
  | 'marcador'
  | 'ponto_controle'
  | 'prazos'
  | 'anexar'
  | 'relacionar'
  | 'email'
  | 'acesso_externo'
  | null;

interface ProcessActionModalsProps {
  modalType: ProcessModalType;
  targetNups: string[];
  unidadeAtual: UnidadeId;
  processos: Processo[];
  blocos: BlocoItem[];
  grupos: GrupoItem[];
  marcadores: Marcador[];
  pontosControle: PontoControle[];
  onClose: () => void;
  onEnviar: (opts: {
    nups: string[];
    unidadesDestino: UnidadeId[];
    manterAberto: boolean;
    definirRetorno: boolean;
    dataRetorno: string;
  }) => void;
  onAtualizarAndamento: (nups: string[], descricao: string) => void;
  onAtribuir: (nups: string[], usuario: string) => void;
  onIncluirBloco: (nups: string[], blocoId: string) => void;
  onSobrestar: (nups: string[], motivo: string) => void;
  onSalvarAnotacao: (nups: string[], texto: string, prioridade: 'normal' | 'alta', remover?: boolean) => void;
  onSalvarAcompanhamento: (nups: string[], grupo: string, observacao: string) => void;
  onDefinirMarcador: (nups: string[], marcadorId: string) => void;
  onDefinirPontoControle: (nups: string[], pcId: string) => void;
  onSalvarPrazo: (nups: string[], dataLimite: string, descricao: string, concluido: boolean, remover?: boolean) => void;
  onAnexarProcesso: (nupPrincipal: string, nupAnexado: string) => void;
  onRelacionarProcesso: (nupOrigem: string, nupDestino: string, remover?: boolean) => void;
  onEnviarEmailSimulado: (nup: string, destinatario: string, assunto: string, mensagem: string, gerarDoc: boolean) => void;
  onGerarAcessoExterno: (nup: string, destinatario: string) => void;
}

export const ProcessActionModals: React.FC<ProcessActionModalsProps> = ({
  modalType,
  targetNups,
  unidadeAtual,
  processos,
  blocos,
  grupos,
  marcadores,
  pontosControle,
  onClose,
  onEnviar,
  onAtualizarAndamento,
  onAtribuir,
  onIncluirBloco,
  onSobrestar,
  onSalvarAnotacao,
  onSalvarAcompanhamento,
  onDefinirMarcador,
  onDefinirPontoControle,
  onSalvarPrazo,
  onAnexarProcesso,
  onRelacionarProcesso,
  onEnviarEmailSimulado,
  onGerarAcessoExterno,
}) => {
  const firstProc = processos.find((p) => p.nup === targetNups[0]);

  const [unidadesDest, setUnidadesDest] = useState<UnidadeId[]>(() => {
    const firstOther = UNIDADES_FICTICIAS.find((u) => u.id !== unidadeAtual)?.id;
    return firstOther ? [firstOther] : [];
  });
  const [manterAberto, setManterAberto] = useState(false);
  const [definirRetorno, setDefinirRetorno] = useState(false);
  const [dataRetorno, setDataRetorno] = useState(todayISO());

  const [textoAndamento, setTextoAndamento] = useState('');
  const [usuarioAtribuir, setUsuarioAtribuir] = useState(
    firstProc?.atribuidoPorUnidade[unidadeAtual] || 'servidor.treino'
  );
  const [blocoSel, setBlocoSel] = useState(blocos[0]?.id || '');
  const [motivoSobrestamento, setMotivoSobrestamento] = useState('');

  const existingAnot = firstProc?.anotacaoPorUnidade[unidadeAtual];
  const [anotTexto, setAnotTexto] = useState(existingAnot?.texto || '');
  const [anotPrio, setAnotPrio] = useState<'normal' | 'alta'>(existingAnot?.prioridade || 'normal');

  const [acompGrupo, setAcompGrupo] = useState('Geral');
  const [acompObs, setAcompObs] = useState('');

  const [marcadorSel, setMarcadorSel] = useState(firstProc?.marcadorPorUnidade[unidadeAtual] || '');
  const [pcSel, setPcSel] = useState(firstProc?.pontoControlePorUnidade[unidadeAtual] || '');

  const existingPrazo = firstProc?.prazoPorUnidade[unidadeAtual];
  const [prazoData, setPrazoData] = useState(existingPrazo?.dataLimite || todayISO());
  const [prazoDesc, setPrazoDesc] = useState(existingPrazo?.descricao || '');
  const [prazoConcluido, setPrazoConcluido] = useState(existingPrazo?.concluido || false);

  const outrosProcessos = processos.filter((p) => p.nup !== targetNups[0] && p.status !== 'anexado');
  const [nupSecundario, setNupSecundario] = useState(outrosProcessos[0]?.nup || '');
  const [confirmAnexar, setConfirmAnexar] = useState(false);

  const [emailDest, setEmailDest] = useState('contato@alpha-treino.invalid');
  const [emailAssunto, setEmailAssunto] = useState(`Comunicação referente ao processo ${targetNups[0] || ''}`);
  const [emailMsg, setEmailMsg] = useState('Prezado(a), encaminhamos informações sobre o andamento do processo fictício em referência.');
  const [emailGerarDoc, setEmailGerarDoc] = useState(true);

  const [acessoDest, setAcessoDest] = useState('usuario.externo@exemplo-treino.invalid');

  if (!modalType) return null;

  const toggleUnidadeDest = (u: UnidadeId) => {
    setUnidadesDest((prev) => (prev.includes(u) ? prev.filter((x) => x !== u) : [...prev, u]));
  };

  const aplicarGrupoEnvio = (grupoId: string) => {
    const grp = grupos.find((g) => g.id === grupoId);
    if (!grp) return;
    const valid = grp.membros.filter((m) =>
      UNIDADES_FICTICIAS.some((u) => u.id === m && u.id !== unidadeAtual)
    ) as UnidadeId[];
    setUnidadesDest(valid);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-sei-petrol text-white px-4 py-3 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm">
              {modalType === 'enviar' && 'Enviar Processo'}
              {modalType === 'andamento' && 'Atualizar Andamento'}
              {modalType === 'atribuir' && 'Atribuir Processo'}
              {modalType === 'bloco' && 'Incluir Processo em Bloco'}
              {modalType === 'sobrestar' && 'Sobrestar Processo'}
              {modalType === 'anotacoes' && 'Anotações Internas (Post-it)'}
              {modalType === 'acompanhamento' && 'Acompanhamento Especial'}
              {modalType === 'marcador' && 'Gerenciar Marcador da Unidade'}
              {modalType === 'ponto_controle' && 'Definir Ponto de Controle'}
              {modalType === 'prazos' && 'Controle de Prazos'}
              {modalType === 'anexar' && 'Anexar Processo (Ação Irreversível)'}
              {modalType === 'relacionar' && 'Relacionamento de Processos'}
              {modalType === 'email' && 'Enviar E-mail (Simulado)'}
              {modalType === 'acesso_externo' && 'Gerenciar Acesso Externo (Simulado)'}
            </h3>
            <p className="text-[11px] text-sky-100">
              {targetNups.length > 1
                ? `${targetNups.length} processos selecionados`
                : `Processo: ${targetNups[0]}`}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-white/15">
            <X size={17} />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          {/* ENVIAR */}
          {modalType === 'enviar' && (
            <>
              <div className="rounded bg-amber-50 border border-amber-200 p-2.5 text-amber-900">
                <strong>Regra do Manual SEI 4.0+:</strong> Ao enviar um processo, ele é fechado na sua unidade atual
                (sai do Controle de Processos), a menos que você marque <em>"Manter processo aberto na unidade atual"</em>.
              </div>

              {grupos.filter((g) => g.categoria === 'Envio').length > 0 && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Grupo de Envio (opcional):</label>
                  <select
                    defaultValue=""
                    onChange={(e) => e.target.value && aplicarGrupoEnvio(e.target.value)}
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  >
                    <option value="">-- Selecionar grupo de unidades --</option>
                    {grupos
                      .filter((g) => g.categoria === 'Envio')
                      .map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nome} ({g.membros.join(', ')})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Unidades Destinatárias:</label>
                <div className="space-y-1.5 border border-slate-200 rounded p-2.5 bg-slate-50">
                  {UNIDADES_FICTICIAS.filter((u) => u.id !== unidadeAtual).map((u) => (
                    <label key={u.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={unidadesDest.includes(u.id)}
                        onChange={() => toggleUnidadeDest(u.id)}
                        className="rounded text-sei-petrol"
                      />
                      <span className="font-medium text-slate-800">{u.nome}</span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={manterAberto}
                  onChange={(e) => setManterAberto(e.target.checked)}
                />
                <span>Manter processo aberto na unidade atual ({unidadeAtual})</span>
              </label>

              <div className="border-t border-slate-200 pt-3 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={definirRetorno}
                    onChange={(e) => setDefinirRetorno(e.target.checked)}
                  />
                  <span>Definir Retorno Programado (prazo para devolução pela unidade destino)</span>
                </label>
                {definirRetorno && (
                  <div className="pl-6">
                    <label className="block text-slate-600 mb-1">Data prevista de retorno:</label>
                    <input
                      type="date"
                      value={dataRetorno}
                      onChange={(e) => setDataRetorno(e.target.value)}
                      className="rounded border border-slate-300 px-2.5 py-1.5"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={unidadesDest.length === 0}
                  onClick={() => {
                    onEnviar({
                      nups: targetNups,
                      unidadesDestino: unidadesDest,
                      manterAberto,
                      definirRetorno,
                      dataRetorno,
                    });
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-semibold"
                >
                  Enviar Processo
                </button>
              </div>
            </>
          )}

          {/* ATUALIZAR ANDAMENTO */}
          {modalType === 'andamento' && (
            <>
              <p className="text-slate-600">
                Registra um evento informativo no histórico <strong>Consultar Andamento</strong> do processo.
              </p>
              <textarea
                rows={4}
                value={textoAndamento}
                onChange={(e) => setTextoAndamento(e.target.value)}
                placeholder="Descreva a providência realizada..."
                className="w-full rounded border border-slate-300 p-2.5"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!textoAndamento.trim()}
                  onClick={() => {
                    onAtualizarAndamento(targetNups, textoAndamento.trim());
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold disabled:opacity-50"
                >
                  Salvar Andamento
                </button>
              </div>
            </>
          )}

          {/* ATRIBUIR */}
          {modalType === 'atribuir' && (
            <>
              <label className="block font-semibold text-slate-700">Atribuir processo(s) para:</label>
              <select
                value={usuarioAtribuir}
                onChange={(e) => setUsuarioAtribuir(e.target.value)}
                className="w-full rounded border border-slate-300 px-2.5 py-2"
              >
                <option value="">-- Remover atribuição --</option>
                {USUARIOS_FICTICIOS.map((u) => (
                  <option key={u.login} value={u.login}>
                    {u.login} — {u.nome}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAtribuir(targetNups, usuarioAtribuir);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                >
                  Confirmar Atribuição
                </button>
              </div>
            </>
          )}

          {/* INCLUIR EM BLOCO */}
          {modalType === 'bloco' && (
            <>
              <label className="block font-semibold text-slate-700">Selecione o Bloco de destino:</label>
              {blocos.length === 0 ? (
                <p className="text-amber-700">Nenhum bloco criado ainda. Crie um bloco na aba Blocos do menu.</p>
              ) : (
                <select
                  value={blocoSel}
                  onChange={(e) => setBlocoSel(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2.5 py-2"
                >
                  {blocos.map((b) => (
                    <option key={b.id} value={b.id}>
                      Bloco {b.numero} [{b.tipo}] — {b.descricao}
                    </option>
                  ))}
                </select>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!blocoSel}
                  onClick={() => {
                    onIncluirBloco(targetNups, blocoSel);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold disabled:opacity-50"
                >
                  Incluir no Bloco
                </button>
              </div>
            </>
          )}

          {/* SOBRESTAR */}
          {modalType === 'sobrestar' && (
            <>
              <div className="rounded bg-slate-100 border border-slate-300 p-2.5 text-slate-700">
                O sobrestamento suspende temporariamente o andamento do processo até que a condição informada seja resolvida.
              </div>
              <label className="block font-semibold text-slate-700">Motivo do Sobrestamento (obrigatório):</label>
              <textarea
                rows={3}
                value={motivoSobrestamento}
                onChange={(e) => setMotivoSobrestamento(e.target.value)}
                placeholder="Ex.: Aguardando entrega de parecer técnico externo..."
                className="w-full rounded border border-slate-300 p-2.5"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!motivoSobrestamento.trim()}
                  onClick={() => {
                    onSobrestar(targetNups, motivoSobrestamento.trim());
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-slate-800 text-white font-semibold disabled:opacity-50"
                >
                  Sobrestar Processo
                </button>
              </div>
            </>
          )}

          {/* ANOTAÇÕES */}
          {modalType === 'anotacoes' && (
            <>
              <div className="rounded bg-amber-50 border border-amber-200 p-2.5 text-amber-900">
                <strong>Anotações internas não ficam visíveis para outras unidades.</strong> Funcionam como um lembrete
                exclusivo da unidade {unidadeAtual}.
              </div>
              <textarea
                rows={3}
                value={anotTexto}
                onChange={(e) => setAnotTexto(e.target.value)}
                placeholder="Texto da anotação (post-it)..."
                className="w-full rounded border border-slate-300 p-2.5"
              />
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="prio"
                    checked={anotPrio === 'normal'}
                    onChange={() => setAnotPrio('normal')}
                  />
                  <span className="px-2 py-0.5 rounded bg-yellow-200 text-yellow-900 font-semibold">
                    Normal (Post-it Amarelo)
                  </span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="prio"
                    checked={anotPrio === 'alta'}
                    onChange={() => setAnotPrio('alta')}
                  />
                  <span className="px-2 py-0.5 rounded bg-red-200 text-red-900 font-semibold">
                    Prioridade Alta (Post-it Vermelho)
                  </span>
                </label>
              </div>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onSalvarAnotacao(targetNups, '', 'normal', true);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50"
                >
                  Remover Anotação
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={!anotTexto.trim()}
                    onClick={() => {
                      onSalvarAnotacao(targetNups, anotTexto.trim(), anotPrio, false);
                      onClose();
                    }}
                    className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold disabled:opacity-50"
                  >
                    Salvar Anotação
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ACOMPANHAMENTO ESPECIAL */}
          {modalType === 'acompanhamento' && (
            <>
              <label className="block font-semibold text-slate-700">Grupo de Acompanhamento:</label>
              <input
                type="text"
                value={acompGrupo}
                onChange={(e) => setAcompGrupo(e.target.value)}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5"
              />
              <label className="block font-semibold text-slate-700">Observação de Monitoramento:</label>
              <textarea
                rows={3}
                value={acompObs}
                onChange={(e) => setAcompObs(e.target.value)}
                placeholder="Por que este processo deve ser acompanhado mesmo após sair da unidade?"
                className="w-full rounded border border-slate-300 p-2.5"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSalvarAcompanhamento(targetNups, acompGrupo.trim() || 'Geral', acompObs.trim());
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-purple-700 hover:bg-purple-800 text-white font-semibold"
                >
                  Incluir em Acompanhamento
                </button>
              </div>
            </>
          )}

          {/* MARCADOR */}
          {modalType === 'marcador' && (
            <>
              <label className="block font-semibold text-slate-700">Escolha o Marcador da unidade:</label>
              <select
                value={marcadorSel}
                onChange={(e) => setMarcadorSel(e.target.value)}
                className="w-full rounded border border-slate-300 px-2.5 py-2"
              >
                <option value="">-- Sem Marcador (Remover) --</option>
                {marcadores.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDefinirMarcador(targetNups, marcadorSel);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                >
                  Aplicar Marcador
                </button>
              </div>
            </>
          )}

          {/* PONTO DE CONTROLE */}
          {modalType === 'ponto_controle' && (
            <>
              <label className="block font-semibold text-slate-700">Selecione a etapa (Ponto de Controle):</label>
              <select
                value={pcSel}
                onChange={(e) => setPcSel(e.target.value)}
                className="w-full rounded border border-slate-300 px-2.5 py-2"
              >
                <option value="">-- Sem Ponto de Controle --</option>
                {pontosControle.map((pc) => (
                  <option key={pc.id} value={pc.id}>
                    {pc.nome}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDefinirPontoControle(targetNups, pcSel);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                >
                  Aplicar Ponto de Controle
                </button>
              </div>
            </>
          )}

          {/* PRAZOS */}
          {modalType === 'prazos' && (
            <>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Data Limite:</label>
                <input
                  type="date"
                  value={prazoData}
                  onChange={(e) => setPrazoData(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Descrição do Prazo:</label>
                <input
                  type="text"
                  value={prazoDesc}
                  onChange={(e) => setPrazoDesc(e.target.value)}
                  placeholder="Ex.: Elaborar parecer ou resposta final"
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={prazoConcluido}
                  onChange={(e) => setPrazoConcluido(e.target.checked)}
                />
                <span>Marcar prazo como concluído (relógio azul)</span>
              </label>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onSalvarPrazo(targetNups, prazoData, prazoDesc, prazoConcluido, true);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50"
                >
                  Remover Prazo
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSalvarPrazo(targetNups, prazoData, prazoDesc || 'Prazo da unidade', prazoConcluido, false);
                      onClose();
                    }}
                    className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                  >
                    Salvar Prazo
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ANEXAR PROCESSO */}
          {modalType === 'anexar' && (
            <>
              <div className="rounded-lg bg-red-50 border border-red-300 p-3 text-red-900 flex gap-2.5">
                <AlertTriangle size={20} className="text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">ATENÇÃO: Anexar processo é uma ação IRREVERSÍVEL!</p>
                  <p className="mt-1">
                    O processo secundário selecionado será encerrado definitivamente e seus documentos passarão a fazer
                    parte do processo principal <strong>{targetNups[0]}</strong>.
                  </p>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Selecione o Processo que será ANEXADO (incorporado) a {targetNups[0]}:
                </label>
                <select
                  value={nupSecundario}
                  onChange={(e) => setNupSecundario(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2.5 py-2"
                >
                  {outrosProcessos.map((p) => (
                    <option key={p.id} value={p.nup}>
                      {p.nup} — {p.especificacao}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-red-800">
                <input
                  type="checkbox"
                  checked={confirmAnexar}
                  onChange={(e) => setConfirmAnexar(e.target.checked)}
                />
                <span>Estou ciente de que a anexação é irreversível</span>
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!confirmAnexar || !nupSecundario}
                  onClick={() => {
                    onAnexarProcesso(targetNups[0], nupSecundario);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-red-700 hover:bg-red-800 disabled:opacity-50 text-white font-semibold"
                >
                  Confirmar Anexação
                </button>
              </div>
            </>
          )}

          {/* RELACIONAR */}
          {modalType === 'relacionar' && (
            <>
              <p className="text-slate-600">
                Relacione outro processo para consulta cruzada (ação reversível; os processos continuam independentes).
              </p>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Processo para relacionar:</label>
                <select
                  value={nupSecundario}
                  onChange={(e) => setNupSecundario(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2.5 py-2"
                >
                  {outrosProcessos.map((p) => (
                    <option key={p.id} value={p.nup}>
                      {p.nup} — {p.especificacao}
                    </option>
                  ))}
                </select>
              </div>
              {firstProc && firstProc.processosRelacionados.length > 0 && (
                <div className="border-t border-slate-200 pt-2">
                  <span className="font-semibold text-slate-700 block mb-1">Relacionamentos atuais:</span>
                  <div className="space-y-1">
                    {firstProc.processosRelacionados.map((r) => (
                      <div key={r} className="flex items-center justify-between bg-slate-50 px-2 py-1 rounded border">
                        <span className="font-mono">{r}</span>
                        <button
                          type="button"
                          onClick={() => onRelacionarProcesso(firstProc.nup, r, true)}
                          className="text-red-600 hover:underline"
                        >
                          Desvincular
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Fechar
                </button>
                <button
                  type="button"
                  disabled={!nupSecundario}
                  onClick={() => {
                    onRelacionarProcesso(targetNups[0], nupSecundario, false);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                >
                  Adicionar Relacionamento
                </button>
              </div>
            </>
          )}

          {/* ENVIAR EMAIL SIMULADO */}
          {modalType === 'email' && (
            <>
              <div className="rounded bg-sky-50 border border-sky-200 p-2 text-sky-900">
                Simulação educacional: nenhum e-mail real é disparado pela rede.
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Para (e-mail fictício):</label>
                <input
                  type="text"
                  value={emailDest}
                  onChange={(e) => setEmailDest(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assunto:</label>
                <input
                  type="text"
                  value={emailAssunto}
                  onChange={(e) => setEmailAssunto(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mensagem:</label>
                <textarea
                  rows={4}
                  value={emailMsg}
                  onChange={(e) => setEmailMsg(e.target.value)}
                  className="w-full rounded border border-slate-300 p-2.5"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailGerarDoc}
                  onChange={(e) => setEmailGerarDoc(e.target.checked)}
                />
                <span>Registrar correspondência na árvore do processo como documento</span>
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onEnviarEmailSimulado(targetNups[0], emailDest, emailAssunto, emailMsg, emailGerarDoc);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                >
                  Simular Envio de E-mail
                </button>
              </div>
            </>
          )}

          {/* ACESSO EXTERNO SIMULADO */}
          {modalType === 'acesso_externo' && (
            <>
              <p className="text-slate-600">
                Gera um link fictício de visualização externa para treinamento sobre disponibilização de acesso a
                interessados externos.
              </p>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Destinatário Externo (fictício):</label>
                <input
                  type="text"
                  value={acessoDest}
                  onChange={(e) => setAcessoDest(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              {firstProc?.acessoExternoLink && (
                <div className="rounded bg-emerald-50 border border-emerald-200 p-2.5 space-y-1">
                  <div className="flex items-center gap-1 font-semibold text-emerald-800">
                    <CheckCircle2 size={14} /> Link Simulado Gerado:
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white px-2 py-1 rounded border font-mono text-[11px]">
                    <span className="truncate">{firstProc.acessoExternoLink}</span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(firstProc.acessoExternoLink || '')}
                      className="text-sky-700 shrink-0"
                    >
                      <Copy size={13} />
                    </button>
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="px-3 py-1.5 rounded border border-slate-300">
                  Fechar
                </button>
                <button
                  type="button"
                  onClick={() => onGerarAcessoExterno(targetNups[0], acessoDest)}
                  className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold"
                >
                  Gerar Link Simulado
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
