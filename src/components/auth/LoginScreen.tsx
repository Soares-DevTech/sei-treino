import React, { useState } from 'react';
import { ShieldCheck, KeyRound, Building2, UserCheck, Info, ArrowRight, CheckCircle2 } from 'lucide-react';
import { USUARIOS_FICTICIOS } from '../../data/seedData';

interface LoginScreenProps {
  onLoginSuccess: (usuario: string, orgao: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [orgao, setOrgao] = useState('ORGAO-TREINO');
  const [usuario, setUsuario] = useState('servidor.treino');
  const [senha, setSenha] = useState('123456');
  const [codigo2FA, setCodigo2FA] = useState('');
  const [codigoEsperado, setCodigoEsperado] = useState('123456');
  const [erro, setErro] = useState('');

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario.trim() || !senha.trim()) {
      setErro('Informe o usuário e a senha fictícia de treinamento.');
      return;
    }
    setErro('');
    setStep('2fa');
  };

  const handle2FASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (codigo2FA.trim() !== codigoEsperado) {
      setErro(`Código 2FA inválido. Para fins didáticos, utilize o código ${codigoEsperado}.`);
      return;
    }
    setErro('');
    onLoginSuccess(usuario, orgao);
  };

  const gerarCodigoSimulado = () => {
    const novo = String(Math.floor(100000 + Math.random() * 900000));
    setCodigoEsperado(novo);
    setCodigo2FA(novo);
    setErro('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      {/* Faixa institucional educativa */}
      <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-center text-xs font-medium text-amber-950">
        SIMULADOR EDUCACIONAL FICTÍCIO — Ambiente de treinamento baseado no Manual do SEI (dados fictícios sem validade jurídica)
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Painel Informativo Esquerdo */}
          <div className="bg-sei-petrol text-white p-7 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold mb-5">
                <ShieldCheck size={15} className="text-amber-300" />
                <span>Simulador SEI 4.0+ (Uso Educacional)</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight mb-2">SEI-Treino</h1>
              <p className="text-sm text-sky-100 leading-relaxed mb-6">
                Simulador prático de Processo Eletrônico voltado para servidores e estudantes treinarem criação,
                instrução, assinatura, tramitação e monitoramento sem riscos reais.
              </p>

              <div className="space-y-3 text-xs text-sky-50 bg-white/10 rounded-lg p-4 border border-white/15">
                <h2 className="font-bold text-amber-200 flex items-center gap-1.5 text-sm">
                  <Info size={15} />
                  <span>Como funciona o Acesso no Manual SEI 4.0+</span>
                </h2>
                <ul className="space-y-2 list-disc list-inside leading-relaxed">
                  <li>
                    <strong>Seleção de Órgão:</strong> O usuário escolhe o órgão ao qual pertence antes de autenticar.
                  </li>
                  <li>
                    <strong>Autenticação em 2 Fatores (2FA):</strong> Após usuário e senha, o SEI 4.0+ solicita um código
                    temporário (TOTP via aplicativo autenticador) para reforçar a segurança.
                  </li>
                  <li>
                    <strong>Dados 100% Locais:</strong> Todas as operações ficam salvas apenas no navegador (
                    <code>localStorage</code>).
                  </li>
                </ul>
              </div>
            </div>

            <p className="text-[11px] text-sky-200/90 mt-6 pt-4 border-t border-white/15">
              Sem conexão com APIs governamentais reais • Sem brasões oficiais • Sem dados pessoais reais.
            </p>
          </div>

          {/* Formulário Direito */}
          <div className="p-7 flex flex-col justify-center">
            {step === 'credentials' ? (
              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Acesso ao Sistema (Fictício)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Etapa 1 de 2 — Informe suas credenciais fictícias de treino
                  </p>
                </div>

                {erro && (
                  <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                    {erro}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Órgão Fictício
                  </label>
                  <div className="relative">
                    <Building2 size={15} className="absolute left-3 top-2.5 text-slate-400" />
                    <select
                      value={orgao}
                      onChange={(e) => setOrgao(e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-sei-petrol focus:outline-none focus:ring-1 focus:ring-sei-petrol"
                    >
                      <option value="ORGAO-TREINO">ORGAO-TREINO — Órgão Simulado de Capacitação</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Usuário Fictício
                  </label>
                  <div className="relative">
                    <UserCheck size={15} className="absolute left-3 top-2.5 text-slate-400" />
                    <select
                      value={usuario}
                      onChange={(e) => setUsuario(e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-sei-petrol focus:outline-none focus:ring-1 focus:ring-sei-petrol"
                    >
                      {USUARIOS_FICTICIOS.map((u) => (
                        <option key={u.login} value={u.login}>
                          {u.login} — {u.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Senha de Treinamento
                  </label>
                  <div className="relative">
                    <KeyRound size={15} className="absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="password"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      placeholder="Digite qualquer senha ou 123456"
                      className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-sei-petrol focus:outline-none focus:ring-1 focus:ring-sei-petrol"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Senha padrão sugerida para treino e assinatura eletrônica: <code>123456</code>
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-sei-petrol hover:bg-sei-petrolDark text-white font-semibold py-2.5 px-4 text-sm transition-colors"
                >
                  <span>Avançar para 2FA Simulado</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              <form onSubmit={handle2FASubmit} className="space-y-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    <CheckCircle2 size={12} /> Etapa 1 concluída ({usuario})
                  </span>
                  <h2 className="text-lg font-bold text-slate-800 mt-2">
                    Autenticação em Dois Fatores (2FA)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Etapa 2 de 2 — Simulação didática do código TOTP conforme Manual SEI 4.0+
                  </p>
                </div>

                <div className="rounded-lg bg-sky-50 border border-sky-200 p-3 text-xs text-sky-900 space-y-1.5">
                  <p className="font-semibold">Explicação Didática do 2FA no SEI:</p>
                  <p>
                    No sistema real, o código de 6 dígitos é gerado a cada 30 segundos por um aplicativo autenticador.
                    Aqui no simulador, digite <strong>{codigoEsperado}</strong> ou clique no botão abaixo para preencher automaticamente.
                  </p>
                  <button
                    type="button"
                    onClick={gerarCodigoSimulado}
                    className="inline-flex items-center gap-1 rounded bg-sky-700 hover:bg-sky-800 text-white px-2.5 py-1 text-[11px] font-semibold"
                  >
                    Gerar e Preencher Código Simulado
                  </button>
                </div>

                {erro && (
                  <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                    {erro}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Código de Verificação (6 dígitos)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={codigo2FA}
                    onChange={(e) => setCodigo2FA(e.target.value)}
                    placeholder={`Ex.: ${codigoEsperado}`}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-center text-lg font-mono tracking-[0.35em] focus:border-sei-petrol focus:outline-none focus:ring-1 focus:ring-sei-petrol"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('credentials');
                      setErro('');
                    }}
                    className="rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium py-2.5 px-4 text-sm"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 px-4 text-sm transition-colors"
                  >
                    <span>Entrar no SEI-Treino</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <footer className="bg-white border-t border-slate-200 px-4 py-2 text-center text-[11px] text-slate-500">
        SIMULADOR EDUCACIONAL FICTÍCIO — Ambiente de treinamento baseado no Manual do SEI (dados fictícios sem validade jurídica)
      </footer>
    </div>
  );
};
