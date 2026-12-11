import React from 'react';
import { X, Accessibility, Bell, UserCircle, Settings, CheckCircle2 } from 'lucide-react';
import { AcessoUsuarioLog, ConfigSistema, TemaCor, UnidadeId } from '../../types/sei';
import { USUARIOS_FICTICIOS } from '../../data/seedData';

interface TopBarModalsProps {
  modal: 'acessibilidade' | 'novidades' | 'usuario' | 'config' | null;
  usuario: string;
  orgao: string;
  unidadeAtual: UnidadeId;
  historicoAcessos: AcessoUsuarioLog[];
  config: ConfigSistema;
  onUpdateConfig: (cfg: ConfigSistema) => void;
  onClose: () => void;
}

export const TopBarModals: React.FC<TopBarModalsProps> = ({
  modal,
  usuario,
  orgao,
  unidadeAtual,
  historicoAcessos,
  config,
  onUpdateConfig,
  onClose,
}) => {
  if (!modal) return null;

  const userInfo = USUARIOS_FICTICIOS.find((u) => u.login === usuario);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-xl rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-sei-petrol text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            {modal === 'acessibilidade' && (
              <>
                <Accessibility size={17} /> <span>Acessibilidade e Atalhos do SEI 4.0+</span>
              </>
            )}
            {modal === 'novidades' && (
              <>
                <Bell size={17} /> <span>Novidades do Sistema (Educacional)</span>
              </>
            )}
            {modal === 'usuario' && (
              <>
                <UserCircle size={17} /> <span>Perfil do Usuário e Histórico Fictício</span>
              </>
            )}
            {modal === 'config' && (
              <>
                <Settings size={17} /> <span>Configurações do Sistema</span>
              </>
            )}
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-white/15">
            <X size={17} />
          </button>
        </div>

        <div className="p-4 max-h-[75vh] overflow-y-auto text-xs space-y-4">
          {modal === 'acessibilidade' && (
            <>
              <p className="text-slate-600">
                O SEI 4.0+ oferece atalhos de teclado padronizados para agilizar a navegação e apoiar leitores de tela. Os
                atalhos abaixo estão ativos neste simulador:
              </p>
              <table className="w-full border border-slate-200 text-left">
                <thead className="bg-slate-100 font-bold">
                  <tr>
                    <th className="p-2 border-b">Atalho</th>
                    <th className="p-2 border-b">Função no SEI 4.0+</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-2 font-mono font-bold text-sei-petrol">ALT + F2</td>
                    <td className="p-2">Ir para Controle de Processos</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-mono font-bold text-sei-petrol">ALT + F3</td>
                    <td className="p-2">Focar no campo de Pesquisa Rápida</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-mono font-bold text-sei-petrol">ALT + F9</td>
                    <td className="p-2">Exibir ou Ocultar o Menu Principal lateral</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-mono font-bold text-sei-petrol">CTRL + ALT + S</td>
                    <td className="p-2">Salvar conteúdo no Editor Interno de Documento</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-mono font-bold text-sei-petrol">CTRL + SHIFT + A</td>
                    <td className="p-2">Abrir tela de Assinatura Eletrônica no documento</td>
                  </tr>
                </tbody>
              </table>
            </>
          )}

          {modal === 'novidades' && (
            <div className="space-y-3">
              <div className="rounded border border-sky-200 bg-sky-50 p-3">
                <div className="font-bold text-sky-900">Versão Educacional SEI-Treino 4.0+</div>
                <p className="text-sky-800 mt-1">
                  Todas as 18 abas do Menu Principal, as 10 funções da Barra Superior, as simbologias visuais e o fluxo de
                  2FA estão disponíveis para prática segura e local.
                </p>
              </div>
              <div className="rounded border p-3">
                <div className="font-bold text-slate-800">Dica de Uso: Modo Dicas & Missões</div>
                <p className="text-slate-600 mt-1">
                  Utilize o botão <strong>Modo Dicas: Ligado / Desligado</strong> no topo e o painel retrátil{' '}
                  <strong>Guia Passo a Passo</strong> à direita para cumprir as 5 missões essenciais do servidor.
                </p>
              </div>
            </div>
          )}

          {modal === 'usuario' && (
            <>
              <div className="rounded-lg border bg-slate-50 p-3 space-y-1">
                <div>
                  <strong>Usuário Fictício:</strong> {usuario} ({userInfo?.nome || 'Treinamento'})
                </div>
                <div>
                  <strong>Cargo Simulado:</strong> {userInfo?.cargo || 'Servidor(a)'}
                </div>
                <div>
                  <strong>Órgão / Unidade Atual:</strong> {orgao} / {unidadeAtual}
                </div>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 mb-2">Histórico Recente de Acessos e Ações:</h4>
                <div className="space-y-1.5 max-h-56 overflow-y-auto">
                  {[...historicoAcessos].reverse().slice(0, 20).map((h) => (
                    <div key={h.id} className="rounded border px-2.5 py-1.5 flex justify-between gap-2 bg-white">
                      <div>
                        <span className="font-semibold text-sei-petrol">{h.unidade}</span> — {h.acao}
                      </div>
                      <span className="font-mono text-slate-400 shrink-0">{h.dataHora}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {modal === 'config' && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 mb-2">Esquema de Cores da Barra Superior:</label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['petrol', 'Verde-Petróleo Clássico SEI', 'bg-[#04526B]'],
                      ['blue', 'Azul Institucional', 'bg-[#1B5E8A]'],
                      ['slate', 'Grafite Corporativo', 'bg-slate-800'],
                      ['contrast', 'Alto Contraste (Acessibilidade)', 'bg-black border-2 border-yellow-400'],
                    ] as [TemaCor, string, string][]
                  ).map(([id, label, swatch]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onUpdateConfig({ ...config, tema: id })}
                      className={`flex items-center gap-2 rounded border p-2.5 text-left ${
                        config.tema === id ? 'border-sei-petrol bg-sky-50 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className={`h-4 w-4 rounded-full shrink-0 ${swatch}`} />
                      <span className="flex-1">{label}</span>
                      {config.tema === id && <CheckCircle2 size={14} className="text-sei-petrol" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Página Inicial após o Login:</label>
                <select
                  value={config.paginaInicial}
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      paginaInicial: e.target.value as ConfigSistema['paginaInicial'],
                    })
                  }
                  className="w-full rounded border border-slate-300 px-3 py-2"
                >
                  <option value="controle_processos">Controle de Processos (Padrão SEI)</option>
                  <option value="painel_controle">Painel de Controle (Resumo Executivo)</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2 border-t">
            <button type="button" onClick={onClose} className="px-4 py-1.5 rounded bg-sei-petrol text-white font-semibold">
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
