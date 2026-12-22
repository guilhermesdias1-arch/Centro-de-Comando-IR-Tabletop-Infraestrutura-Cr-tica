import { PLAYBOOKS } from '../data/playbooksData';
import {
  INITIAL_ACTION_PLAN,
  INITIAL_GAPS,
  METRIC_BASELINES,
  TABLETOP_INJECTIONS,
} from '../data/tabletopData';
import { ActionItem, IdentifiedGap, TabletopState } from '../types/ir';

export interface ComputedMetrics {
  mttdSimulatedMin: number;
  mttdDeltaFromBaseline: number;
  mttrContainmentMin: number;
  mttrDeltaFromBaseline: number;
  mttrRecoveryHours: number;
  injectionsAnsweredCount: number;
  totalQuestionsCount: number;
  completedInjectionsCount: number;
  totalInjectionsCount: number;
  optimalDecisionsCount: number;
  suboptimalDecisionsCount: number;
  playbookCoveragePct: number;
  testedPlaybooksCount: number;
  totalPlaybookStepsTested: number;
  totalPlaybookSteps: number;
  allGaps: IdentifiedGap[];
  criticalGapsCount: number;
  openGapsCount: number;
  allActions: ActionItem[];
}

export function computeExerciseMetrics(state: TabletopState): ComputedMetrics {
  let mttdDelta = 0;
  let mttrDelta = 0;
  let answeredCount = 0;
  let totalQuestions = 0;
  let optimalCount = 0;
  let suboptimalCount = 0;

  const dynamicGaps: IdentifiedGap[] = [];
  const coveredPlaybooks = new Set<string>();

  TABLETOP_INJECTIONS.forEach((inj) => {
    inj.questions.forEach((q) => {
      totalQuestions += 1;
      const selectedOptId = state.selectedDecisions[q.id];
      if (selectedOptId) {
        answeredCount += 1;
        coveredPlaybooks.add(inj.relatedPlaybook);
        const opt = q.options.find((o) => o.id === selectedOptId);
        if (opt) {
          mttdDelta += opt.mttdDeltaMin;
          mttrDelta += opt.mttrDeltaMin;
          if (opt.rating === 'optimal') optimalCount += 1;
          if (opt.rating === 'suboptimal') suboptimalCount += 1;
          if (opt.generatedGap) {
            dynamicGaps.push({
              id: `gap-dyn-${q.id}-${opt.id}`,
              title: opt.generatedGap.title,
              category: opt.generatedGap.category,
              severity: opt.generatedGap.severity,
              source: `Decisão no Tabletop (Injeção ${String(inj.index).padStart(2, '0')})`,
              description: `Decisão selecionada ("${opt.label}") gerou risco adicional durante a simulação.`,
              impact: opt.feedback,
              recommendation: opt.generatedGap.recommendation,
              status: state.gapStatuses[`gap-dyn-${q.id}-${opt.id}`] ?? 'Aberto',
            });
          }
        }
      }
    });
  });

  // Also count playbooks whose steps were explicitly tested in Playbooks section
  let totalSteps = 0;
  let testedSteps = 0;
  PLAYBOOKS.forEach((pb) => {
    let pbHasTestedStep = false;
    pb.steps.forEach((s) => {
      totalSteps += 1;
      if (state.testedPlaybookSteps[s.id]) {
        testedSteps += 1;
        pbHasTestedStep = true;
      }
    });
    if (pbHasTestedStep) {
      coveredPlaybooks.add(pb.id);
    }
  });

  const completedInjectionsCount = TABLETOP_INJECTIONS.filter(
    (inj) => state.completedInjections[inj.id] || inj.questions.every((q) => Boolean(state.selectedDecisions[q.id]))
  ).length;

  const mttdSimulatedMin = Math.max(8, METRIC_BASELINES.mttdBaselineMin + mttdDelta);
  const mttrContainmentMin = Math.max(15, METRIC_BASELINES.mttrContainmentBaselineMin + mttrDelta);
  const mttrRecoveryHours = Math.max(
    18,
    Math.round(METRIC_BASELINES.mttrFullRecoveryBaselineHours + mttrDelta / 12)
  );

  // Playbook coverage blends playbook-level scenario exercise (70%) + step verification (30%)
  // When no user interaction has happened yet, reflects 0% exercised until steps or injections are tested.
  const pbRatio = coveredPlaybooks.size / PLAYBOOKS.length;
  const stepRatio = totalSteps > 0 ? testedSteps / totalSteps : 0;
  const playbookCoveragePct =
    answeredCount === 0 && testedSteps === 0
      ? 0
      : Math.min(100, Math.round((pbRatio * 0.7 + stepRatio * 0.3) * 100));

  const baseGapsWithStatus = INITIAL_GAPS.map((g) => ({
    ...g,
    status: state.gapStatuses[g.id] ?? g.status,
  }));
  const customGapsWithStatus = state.customGaps.map((g) => ({
    ...g,
    status: state.gapStatuses[g.id] ?? g.status,
  }));

  const allGaps = [...baseGapsWithStatus, ...dynamicGaps, ...customGapsWithStatus];
  const criticalGapsCount = allGaps.filter((g) => g.severity === 'Crítico').length;
  const openGapsCount = allGaps.filter((g) => g.status === 'Aberto').length;

  const allActions: ActionItem[] = [
    ...INITIAL_ACTION_PLAN.map((act) => ({
      ...act,
      status: state.actionStatuses[act.id] ?? act.status,
    })),
    ...state.customActions.map((act) => ({
      ...act,
      status: state.actionStatuses[act.id] ?? act.status,
    })),
  ];

  return {
    mttdSimulatedMin,
    mttdDeltaFromBaseline: mttdSimulatedMin - METRIC_BASELINES.mttdBaselineMin,
    mttrContainmentMin,
    mttrDeltaFromBaseline: mttrContainmentMin - METRIC_BASELINES.mttrContainmentBaselineMin,
    mttrRecoveryHours,
    injectionsAnsweredCount: answeredCount,
    totalQuestionsCount: totalQuestions,
    completedInjectionsCount,
    totalInjectionsCount: TABLETOP_INJECTIONS.length,
    optimalDecisionsCount: optimalCount,
    suboptimalDecisionsCount: suboptimalCount,
    playbookCoveragePct,
    testedPlaybooksCount: coveredPlaybooks.size,
    totalPlaybookStepsTested: testedSteps,
    totalPlaybookSteps: totalSteps,
    allGaps,
    criticalGapsCount,
    openGapsCount,
    allActions,
  };
}
