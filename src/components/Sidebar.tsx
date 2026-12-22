import {
  Activity,
  BookOpen,
  ClipboardCheck,
  FileText,
  Megaphone,
  ShieldAlert,
  X,
} from 'lucide-react';
import React from 'react';
import { SectionId } from '../types/ir';
import { ComputedMetrics } from '../utils/metrics';

interface SidebarProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  metrics: ComputedMetrics;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: SectionId;
  index: string;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'ir-plan',
    index: '01',
    label: 'Plano de IR & RACI',
    sublabel: '6 fases e responsabilidades',
    icon: ShieldAlert,
  },
  {
    id: 'escalation',
    index: '02',
    label: 'Escalonamento & LGPD',
    sublabel: 'Comunicação e ANPD',
    icon: Megaphone,
  },
  {
    id: 'playbooks',
    index: '03',
    label: 'Playbooks (3)',
    sublabel: 'Ransomware, ID e Exfiltração',
    icon: BookOpen,
  },
  {
    id: 'tabletop',
    index: '04',
    label: 'Simulador Tabletop',
    sublabel: '8 injeções cronológicas',
    icon: ClipboardCheck,
  },
  {
    id: 'metrics',
    index: '05',
    label: 'Métricas & Gaps',
    sublabel: 'MTTD, MTTR e lacunas',
    icon: Activity,
  },
  {
    id: 'report',
    index: '06',
    label: 'Relatório Pós-Exercício',
    sublabel: 'Plano de ação P0–P3',
    icon: FileText,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  metrics,
  mobileOpen,
  onCloseMobile,
}) => {
  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div>
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">Comando CSIRT · Infra Crítica</p>
            <h1 className="text-base font-bold tracking-tight text-slate-900 mt-0.5">
              Grupo Meridional
            </h1>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-2 text-slate-500 hover:text-slate-900 rounded-md"
            aria-label="Fechar menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="px-3 py-4 space-y-1" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate">{item.label}</span>
                    <span
                      className={`text-xs font-mono tabular-nums shrink-0 ${
                        isActive ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      {item.index}
                    </span>
                  </div>
                  <p
                    className={`text-xs truncate mt-0.5 ${
                      isActive ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {item.sublabel}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="px-5 py-4 border-t border-slate-200 space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Injeções concluídas</span>
          <span className="font-mono font-semibold tabular-nums text-slate-900">
            {metrics.completedInjectionsCount}/{metrics.totalInjectionsCount}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Playbooks testados</span>
          <span className="font-mono font-semibold tabular-nums text-slate-900">
            {metrics.playbookCoveragePct}%
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Gaps abertos</span>
          <span className="font-mono font-semibold tabular-nums text-red-700">
            {metrics.openGapsCount} ({metrics.criticalGapsCount} críticos)
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[272px] max-w-full h-full z-10">{navContent}</div>
        </div>
      )}
    </>
  );
};
