import React from 'react';
import {
  Eye,
  BookOpen,
  Layers,
  Users,
  Clock,
  FolderKanban,
  BarChart3,
  Star,
  Contact,
  FilePlus2,
  Trash2,
  Tag,
  LayoutDashboard,
  SearchCheck,
  Flag,
  PauseCircle,
  Hourglass,
  FileText,
} from 'lucide-react';
import { TabId } from '../../types/sei';
import { TipBadge } from '../common/TipBadge';

interface SidebarMenuProps {
  visible: boolean;
  activeTab: TabId;
  modoDicas: boolean;
  onSelectTab: (tab: TabId) => void;
}

const MENU_ITEMS: { id: TabId; label: string; tipId: string; icon: React.ReactNode }[] = [
  { id: 'acompanhamento_especial', label: 'Acompanhamento Especial', tipId: 'tab_acompanhamento_especial', icon: <Eye size={15} className="text-purple-700" /> },
  { id: 'base_conhecimento', label: 'Base de Conhecimento', tipId: 'tab_base_conhecimento', icon: <BookOpen size={15} className="text-teal-700" /> },
  { id: 'blocos', label: 'Blocos (Assinatura/Reunião/Internos)', tipId: 'tab_blocos', icon: <Layers size={15} className="text-amber-700" /> },
  { id: 'contatos', label: 'Contatos', tipId: 'tab_contatos', icon: <Users size={15} className="text-sky-700" /> },
  { id: 'controle_prazos', label: 'Controle de Prazos', tipId: 'tab_controle_prazos', icon: <Clock size={15} className="text-rose-600" /> },
  { id: 'controle_processos', label: 'Controle de Processos', tipId: 'tab_controle_processos', icon: <FolderKanban size={15} className="text-sei-petrol" /> },
  { id: 'estatisticas', label: 'Estatísticas', tipId: 'tab_estatisticas', icon: <BarChart3 size={15} className="text-indigo-700" /> },
  { id: 'favoritos', label: 'Favoritos', tipId: 'tab_favoritos', icon: <Star size={15} className="text-amber-500" /> },
  { id: 'grupos', label: 'Grupos (Contatos/E-mail/Envio)', tipId: 'tab_grupos', icon: <Contact size={15} className="text-cyan-700" /> },
  { id: 'iniciar_processo', label: 'Iniciar Processo', tipId: 'tab_iniciar_processo', icon: <FilePlus2 size={15} className="text-emerald-700" /> },
  { id: 'lixeira', label: 'Lixeira', tipId: 'tab_lixeira', icon: <Trash2 size={15} className="text-slate-600" /> },
  { id: 'marcadores', label: 'Marcadores', tipId: 'tab_marcadores', icon: <Tag size={15} className="text-pink-600" /> },
  { id: 'painel_controle', label: 'Painel de Controle', tipId: 'tab_painel_controle', icon: <LayoutDashboard size={15} className="text-blue-700" /> },
  { id: 'pesquisa_avancada', label: 'Pesquisa Avançada', tipId: 'tab_pesquisa_avancada', icon: <SearchCheck size={15} className="text-sky-800" /> },
  { id: 'pontos_controle', label: 'Pontos de Controle', tipId: 'tab_pontos_controle', icon: <Flag size={15} className="text-emerald-600" /> },
  { id: 'processos_sobrestados', label: 'Processos Sobrestados', tipId: 'tab_processos_sobrestados', icon: <PauseCircle size={15} className="text-slate-700" /> },
  { id: 'retorno_programado', label: 'Retorno Programado', tipId: 'tab_retorno_programado', icon: <Hourglass size={15} className="text-amber-600" /> },
  { id: 'textos_padrao', label: 'Textos Padrão', tipId: 'tab_textos_padrao', icon: <FileText size={15} className="text-violet-700" /> },
];

export const SidebarMenu: React.FC<SidebarMenuProps> = ({
  visible,
  activeTab,
  modoDicas,
  onSelectTab,
}) => {
  if (!visible) return null;

  return (
    <aside className="no-print w-64 shrink-0 bg-[#EFEFEF] border-r border-slate-300 flex flex-col h-full overflow-y-auto select-none">
      <div className="px-3 py-2 border-b border-slate-300 bg-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-600">
        Menu Principal (Ordem Alfabética)
      </div>
      <nav className="py-1 flex-1">
        {MENU_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <div
              key={item.id}
              className={`flex items-center justify-between px-2.5 py-1.5 border-b border-slate-200/70 transition-colors ${
                isActive
                  ? 'bg-sky-100 border-l-4 border-l-sei-petrol font-semibold text-sei-petrolDark'
                  : 'hover:bg-slate-200/70 text-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="flex items-center gap-2 text-left text-xs flex-1 min-w-0 py-0.5"
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </button>
              <TipBadge tipId={item.tipId} enabled={modoDicas} size={13} className="ml-1 shrink-0" />
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
