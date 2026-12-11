import React, { useRef, useState } from 'react';
import {
  Menu,
  Search,
  FolderKanban,
  LayoutDashboard,
  Accessibility,
  Bell,
  UserCircle,
  Settings,
  LogOut,
  Lightbulb,
  Download,
  Upload,
  RotateCcw,
} from 'lucide-react';
import { TemaCor, UnidadeId } from '../../types/sei';
import { UNIDADES_FICTICIAS } from '../../data/seedData';
import { TipBadge } from '../common/TipBadge';

interface TopToolbarProps {
  tema: TemaCor;
  orgao: string;
  usuario: string;
  unidadeAtual: UnidadeId;
  modoDicas: boolean;
  onToggleMenu: () => void;
  onQuickSearch: (query: string) => void;
  onChangeUnidade: (u: UnidadeId) => void;
  onGoControle: () => void;
  onGoPainel: () => void;
  onOpenModal: (modal: 'acessibilidade' | 'novidades' | 'usuario' | 'config') => void;
  onLogout: () => void;
  onToggleModoDicas: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetAmbiente: () => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  tema,
  orgao,
  usuario,
  unidadeAtual,
  modoDicas,
  onToggleMenu,
  onQuickSearch,
  onChangeUnidade,
  onGoControle,
  onGoPainel,
  onOpenModal,
  onLogout,
  onToggleModoDicas,
  onExportJson,
  onImportJson,
  onResetAmbiente,
}) => {
  const [searchText, setSearchText] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const headerBgMap: Record<TemaCor, string> = {
    petrol: 'bg-[#04526B]',
    blue: 'bg-[#1B5E8A]',
    slate: 'bg-slate-800',
    contrast: 'bg-black border-b-2 border-yellow-400',
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(searchText.trim());
  };

  return (
    <header className="no-print sticky top-0 z-30 shadow-md">
      {/* Faixa institucional educativa + controles de backup e Modo Dicas */}
      <div className="bg-amber-50 border-b border-amber-200 px-3 py-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-950">
        <span className="font-medium">
          <strong>SIMULADOR EDUCACIONAL FICTÍCIO</strong> — Ambiente de treinamento baseado no Manual do SEI (dados fictícios sem validade jurídica)
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleModoDicas}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold border transition-colors ${
              modoDicas
                ? 'bg-amber-400 border-amber-600 text-slate-950'
                : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Lightbulb size={12} />
            <span>Modo Dicas: {modoDicas ? 'Ligado' : 'Desligado'}</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1 rounded bg-white hover:bg-slate-100 border border-slate-300 px-2 py-0.5 text-slate-700 font-medium"
            title="Baixar arquivo JSON com todo o progresso de treinamento"
          >
            <Download size={11} />
            <span>Exportar Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 rounded bg-white hover:bg-slate-100 border border-slate-300 px-2 py-0.5 text-slate-700 font-medium"
            title="Restaurar ambiente a partir de um arquivo JSON exportado"
          >
            <Upload size={11} />
            <span>Importar JSON</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                onImportJson(f);
                e.target.value = '';
              }
            }}
          />

          <button
            type="button"
            onClick={onResetAmbiente}
            className="inline-flex items-center gap-1 rounded bg-red-50 hover:bg-red-100 border border-red-200 px-2 py-0.5 text-red-700 font-medium"
            title="Restaurar os 6 processos fictícios e dados iniciais"
          >
            <RotateCcw size={11} />
            <span>Resetar Ambiente</span>
          </button>
        </div>
      </div>

      {/* Barra Principal SEI (10 funções) */}
      <div className={`${headerBgMap[tema]} text-white px-3 py-1.5 flex flex-wrap items-center justify-between gap-2`}>
        {/* Esquerda: 1. Menu Toggle + Brand + 2. Pesquisa Rápida */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleMenu}
              title="Exibir/Ocultar Menu (ALT+F9)"
              className="p-1.5 rounded hover:bg-white/15 transition-colors"
            >
              <Menu size={19} />
            </button>
            <TipBadge tipId="top_menu_toggle" enabled={modoDicas} darkBg />
          </div>

          <div className="flex items-center gap-2 pr-2 border-r border-white/20">
            <span className="font-black text-base tracking-wider">SEI-Treino</span>
            <span className="hidden sm:inline text-[11px] bg-white/15 px-1.5 py-0.5 rounded font-medium">
              {orgao}
            </span>
          </div>

          {/* 2. Pesquisa Rápida */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-1">
            <div className="relative flex items-center">
              <input
                id="sei-quick-search"
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Pesquisar NUP, tipo, interessado..."
                className="w-44 sm:w-56 rounded bg-white text-slate-900 placeholder:text-slate-400 text-xs pl-2.5 pr-7 py-1 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
              <button
                type="submit"
                title="Pesquisa Rápida"
                className="absolute right-1.5 text-slate-500 hover:text-sei-petrol"
              >
                <Search size={14} />
              </button>
            </div>
            <TipBadge tipId="top_pesquisa_rapida" enabled={modoDicas} darkBg />
          </form>
        </div>

        {/* Direita: 3. Unidade + 4..10 Ícones da Barra Superior */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {/* 3. Seleção de Unidade */}
          <div className="flex items-center gap-1">
            <select
              aria-label="Seleção de Unidade"
              value={unidadeAtual}
              onChange={(e) => onChangeUnidade(e.target.value as UnidadeId)}
              className="rounded bg-white/95 text-slate-900 text-xs font-semibold px-2 py-1 focus:outline-none focus:ring-2 focus:ring-amber-300"
            >
              {UNIDADES_FICTICIAS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.id}
                </option>
              ))}
            </select>
            <TipBadge tipId="top_unidade" enabled={modoDicas} darkBg />
          </div>

          {/* 4. Controle de Processos */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onGoControle}
              title="Controle de Processos (ALT+F2)"
              className="p-1.5 rounded hover:bg-white/15 transition-colors flex items-center gap-1 text-xs"
            >
              <FolderKanban size={17} />
              <span className="hidden lg:inline">Controle</span>
            </button>
            <TipBadge tipId="top_controle_processos" enabled={modoDicas} darkBg />
          </div>

          {/* 5. Painel de Controle */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onGoPainel}
              title="Painel de Controle"
              className="p-1.5 rounded hover:bg-white/15 transition-colors flex items-center gap-1 text-xs"
            >
              <LayoutDashboard size={17} />
              <span className="hidden lg:inline">Painel</span>
            </button>
            <TipBadge tipId="top_painel_controle" enabled={modoDicas} darkBg />
          </div>

          {/* 6. Acessibilidade */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onOpenModal('acessibilidade')}
              title="Acessibilidade e Atalhos"
              className="p-1.5 rounded hover:bg-white/15 transition-colors"
            >
              <Accessibility size={17} />
            </button>
            <TipBadge tipId="top_acessibilidade" enabled={modoDicas} darkBg />
          </div>

          {/* 7. Novidades */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onOpenModal('novidades')}
              title="Novidades do Sistema"
              className="p-1.5 rounded hover:bg-white/15 transition-colors relative"
            >
              <Bell size={17} />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-amber-400" />
            </button>
            <TipBadge tipId="top_novidades" enabled={modoDicas} darkBg />
          </div>

          {/* 8. Usuário */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onOpenModal('usuario')}
              title={`Usuário: ${usuario}`}
              className="p-1.5 rounded hover:bg-white/15 transition-colors flex items-center gap-1 text-xs"
            >
              <UserCircle size={17} />
              <span className="hidden md:inline font-medium">{usuario}</span>
            </button>
            <TipBadge tipId="top_usuario" enabled={modoDicas} darkBg />
          </div>

          {/* 9. Configurações do Sistema */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onOpenModal('config')}
              title="Configurações do Sistema"
              className="p-1.5 rounded hover:bg-white/15 transition-colors"
            >
              <Settings size={17} />
            </button>
            <TipBadge tipId="top_configuracoes" enabled={modoDicas} darkBg />
          </div>

          {/* 10. Sair do Sistema */}
          <div className="flex items-center gap-0.5 pl-1 border-l border-white/20">
            <button
              type="button"
              onClick={onLogout}
              title="Sair do Sistema"
              className="p-1.5 rounded hover:bg-red-500/80 transition-colors flex items-center gap-1 text-xs"
            >
              <LogOut size={17} />
              <span className="hidden xl:inline">Sair</span>
            </button>
            <TipBadge tipId="top_sair" enabled={modoDicas} darkBg />
          </div>
        </div>
      </div>
    </header>
  );
};
