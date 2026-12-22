import { Menu, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CommunicationSection } from './components/CommunicationSection';
import { IRPlanSection } from './components/IRPlanSection';
import { MetricsSection } from './components/MetricsSection';
import { PlaybooksSection } from './components/PlaybooksSection';
import { PostExerciseSection } from './components/PostExerciseSection';
import { Sidebar } from './components/Sidebar';
import { TabletopSection } from './components/TabletopSection';
import { SCENARIO_CONTEXT } from './data/irPlanData';
import { ActionItem, IdentifiedGap, SectionId, TabletopState } from './types/ir';
import { computeExerciseMetrics } from './utils/metrics';

const STORAGE_KEY = 'meridional_ir_tabletop_v1';

const INITIAL_STATE: TabletopState = {
  checkedPhaseActions: {},
  testedPlaybookSteps: {},
  selectedDecisions: {},
  injectionNotes: {},
  completedInjections: {},
  customGaps: [],
  gapStatuses: {},
  actionStatuses: {},
  customActions: [],
  exerciseMeta: {
    organization: SCENARIO_CONTEXT.organization,
    exerciseName: 'Exercício Tabletop — Ransomware & Infraestrutura Crítica',
    facilitator: 'Líder de Resposta a Incidentes (CSIRT)',
    dateLabel: '18/12/2026',
  },
};

const SECTION_LABELS: Record<SectionId, string> = {
  'ir-plan': '01. Plano de IR & Matriz RACI',
  escalation: '02. Escalonamento & Comunicação (ANPD/LGPD)',
  playbooks: '03. Playbooks Operacionais',
  tabletop: '04. Simulador Tabletop (8 Injeções)',
  metrics: '05. Métricas & Gaps Identificados',
  report: '06. Relatório Pós-Exercício & Plano de Ação',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('ir-plan');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [state, setState] = useState<TabletopState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_STATE, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const metrics = useMemo(() => computeExerciseMetrics(state), [state]);

  const handleTogglePhaseAction = (actionId: string) => {
    setState((prev) => ({
      ...prev,
      checkedPhaseActions: {
        ...prev.checkedPhaseActions,
        [actionId]: !prev.checkedPhaseActions[actionId],
      },
    }));
  };

  const handleTogglePlaybookStep = (stepId: string) => {
    setState((prev) => ({
      ...prev,
      testedPlaybookSteps: {
        ...prev.testedPlaybookSteps,
        [stepId]: !prev.testedPlaybookSteps[stepId],
      },
    }));
  };

  const handleMarkPlaybookTested = (stepIds: string[], value: boolean) => {
    setState((prev) => {
      const nextSteps = { ...prev.testedPlaybookSteps };
      stepIds.forEach((id) => {
        nextSteps[id] = value;
      });
      return {
        ...prev,
        testedPlaybookSteps: nextSteps,
      };
    });
  };

  const handleSelectDecision = (questionId: string, optionId: string) => {
    setState((prev) => ({
      ...prev,
      selectedDecisions: {
        ...prev.selectedDecisions,
        [questionId]: optionId,
      },
    }));
  };

  const handleUpdateNote = (injectionId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      injectionNotes: {
        ...prev.injectionNotes,
        [injectionId]: note,
      },
    }));
  };

  const handleToggleCompleteInjection = (injectionId: string) => {
    setState((prev) => ({
      ...prev,
      completedInjections: {
        ...prev.completedInjections,
        [injectionId]: !prev.completedInjections[injectionId],
      },
    }));
  };

  const handleToggleGapStatus = (gapId: string) => {
    setState((prev) => {
      const currentGap = metrics.allGaps.find((g) => g.id === gapId);
      const nextStatus = currentGap?.status === 'Mitigado' ? 'Aberto' : 'Mitigado';
      return {
        ...prev,
        gapStatuses: {
          ...prev.gapStatuses,
          [gapId]: nextStatus,
        },
      };
    });
  };

  const handleAddCustomGap = (gap: Omit<IdentifiedGap, 'id' | 'status' | 'source'>) => {
    const created: IdentifiedGap = {
      ...gap,
      id: `gap-custom-${Date.now()}`,
      source: 'Registro Manual (Líder IR)',
      status: 'Aberto',
    };
    setState((prev) => ({
      ...prev,
      customGaps: [created, ...prev.customGaps],
    }));
  };

  const handleCycleActionStatus = (actionId: string) => {
    const current = metrics.allActions.find((a) => a.id === actionId)?.status ?? 'Pendente';
    const next: ActionItem['status'] =
      current === 'Pendente'
        ? 'Em Andamento'
        : current === 'Em Andamento'
          ? 'Concluído'
          : 'Pendente';
    setState((prev) => ({
      ...prev,
      actionStatuses: {
        ...prev.actionStatuses,
        [actionId]: next,
      },
    }));
  };

  const handleAddActionItem = (item: Omit<ActionItem, 'id' | 'status'>) => {
    const created: ActionItem = {
      ...item,
      id: `act-custom-${Date.now()}`,
      status: 'Pendente',
    };
    setState((prev) => ({
      ...prev,
      customActions: [...prev.customActions, created],
    }));
  };

  const handleUpdateMeta = (field: keyof TabletopState['exerciseMeta'], value: string) => {
    setState((prev) => ({
      ...prev,
      exerciseMeta: {
        ...prev.exerciseMeta,
        [field]: value,
      },
    }));
  };

  const handleResetSimulation = () => {
    setState(INITIAL_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        metrics={metrics}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1-2 single-line actions on right */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Abrir navegação"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                Plano IR &amp; Tabletop
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleResetSimulation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar Exercício</span>
            </button>
            {activeSection !== 'tabletop' && (
              <button
                type="button"
                onClick={() => setActiveSection('tabletop')}
                className="px-4 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Abrir Simulador Tabletop
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1240px] w-full mx-auto">
          {activeSection === 'ir-plan' && (
            <IRPlanSection
              checkedPhaseActions={state.checkedPhaseActions}
              onTogglePhaseAction={handleTogglePhaseAction}
            />
          )}

          {activeSection === 'escalation' && <CommunicationSection />}

          {activeSection === 'playbooks' && (
            <PlaybooksSection
              testedSteps={state.testedPlaybookSteps}
              onToggleStep={handleTogglePlaybookStep}
              onMarkPlaybookTested={handleMarkPlaybookTested}
            />
          )}

          {activeSection === 'tabletop' && (
            <TabletopSection
              selectedDecisions={state.selectedDecisions}
              injectionNotes={state.injectionNotes}
              completedInjections={state.completedInjections}
              onSelectDecision={handleSelectDecision}
              onUpdateNote={handleUpdateNote}
              onToggleCompleteInjection={handleToggleCompleteInjection}
              onNavigateSection={setActiveSection}
            />
          )}

          {activeSection === 'metrics' && (
            <MetricsSection
              metrics={metrics}
              onToggleGapStatus={handleToggleGapStatus}
              onAddCustomGap={handleAddCustomGap}
            />
          )}

          {activeSection === 'report' && (
            <PostExerciseSection
              state={state}
              metrics={metrics}
              onCycleActionStatus={handleCycleActionStatus}
              onAddActionItem={handleAddActionItem}
              onUpdateMeta={handleUpdateMeta}
            />
          )}
        </main>
      </div>
    </div>
  );
}
