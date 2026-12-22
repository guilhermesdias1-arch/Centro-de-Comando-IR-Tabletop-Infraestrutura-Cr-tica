import { Download, Plus, Printer } from 'lucide-react';
import React, { useState } from 'react';
import { SCENARIO_CONTEXT } from '../data/irPlanData';
import { TABLETOP_INJECTIONS } from '../data/tabletopData';
import { ActionItem, ActionPriority, GapCategory, TabletopState } from '../types/ir';
import { ComputedMetrics } from '../utils/metrics';

interface PostExerciseSectionProps {
  state: TabletopState;
  metrics: ComputedMetrics;
  onCycleActionStatus: (actionId: string) => void;
  onAddActionItem: (item: Omit<ActionItem, 'id' | 'status'>) => void;
  onUpdateMeta: (field: keyof TabletopState['exerciseMeta'], value: string) => void;
}

export const PostExerciseSection: React.FC<PostExerciseSectionProps> = ({
  state,
  metrics,
  onCycleActionStatus,
  onAddActionItem,
  onUpdateMeta,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<string>('Todas');
  const [showAddAction, setShowAddAction] = useState<boolean>(false);

  const [newPriority, setNewPriority] = useState<ActionPriority>('P1');
  const [newHorizon, setNewHorizon] = useState<string>('30–60 dias (Curto Prazo)');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<GapCategory>('Tecnologia');
  const [newOwner, setNewOwner] = useState('');
  const [newDeliverable, setNewDeliverable] = useState('');
  const [newKpi, setNewKpi] = useState('');

  const filteredActions =
    priorityFilter === 'Todas'
      ? metrics.allActions
      : metrics.allActions.filter((a) => a.priority === priorityFilter);

  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newOwner.trim()) return;
    onAddActionItem({
      priority: newPriority,
      horizon: newHorizon,
      title: newTitle.trim(),
      category: newCategory,
      owner: newOwner.trim(),
      deliverable: newDeliverable.trim() || 'Entregável técnico validado pelo Comitê de Crise.',
      kpi: newKpi.trim() || 'Evidência auditada em teste de conformidade.',
    });
    setNewTitle('');
    setNewOwner('');
    setNewDeliverable('');
    setNewKpi('');
    setShowAddAction(false);
  };

  const handleExportMarkdown = () => {
    const decisionRows = TABLETOP_INJECTIONS.map((inj) => {
      const notes = state.injectionNotes[inj.id] ? `\n  - Notas: ${state.injectionNotes[inj.id]}` : '';
      const qSummary = inj.questions
        .map((q) => {
          const optId = state.selectedDecisions[q.id];
          const opt = q.options.find((o) => o.id === optId);
          return `  - Decisão (${q.targetRole}): ${opt ? opt.label : 'Não respondida'}`;
        })
        .join('\n');
      return `- **Injeção ${String(inj.index).padStart(2, '0')} (${inj.timestamp}) — ${inj.title}**\n${qSummary}${notes}`;
    }).join('\n');

    const gapRows = metrics.allGaps
      .map(
        (g) =>
          `- **[${g.severity}] (${g.category}) ${g.title}** — Status: ${g.status}\n  - Recomendação: ${g.recommendation}`
      )
      .join('\n');

    const actionRows = metrics.allActions
      .map(
        (a) =>
          `| ${a.priority} | ${a.horizon} | ${a.title} | ${a.owner} | ${a.kpi} | ${a.status} |`
      )
      .join('\n');

    const md = `# Relatório Pós-Exercício Tabletop — ${state.exerciseMeta.exerciseName}

**Organização:** ${state.exerciseMeta.organization}
**Facilitador / Líder de IR:** ${state.exerciseMeta.facilitator}
**Data:** ${state.exerciseMeta.dateLabel}
**Ambiente:** ${SCENARIO_CONTEXT.environment}

## 1. Sumário Executivo & Indicadores Consolidados
- **MTTD Simulado:** ${metrics.mttdSimulatedMin} min
- **MTTR Contenção Inicial:** ${metrics.mttrContainmentMin} min
- **MTTR Recuperação Total:** ${metrics.mttrRecoveryHours} horas
- **% de Playbooks Testados:** ${metrics.playbookCoveragePct}% (${metrics.testedPlaybooksCount}/3 playbooks)
- **Injeções Concluídas:** ${metrics.completedInjectionsCount}/${metrics.totalInjectionsCount}
- **Decisões Ótimas vs. Subótimas:** ${metrics.optimalDecisionsCount} ótimas / ${metrics.suboptimalDecisionsCount} subótimas
- **Gaps Identificados:** ${metrics.allGaps.length} (${metrics.criticalGapsCount} críticos)

## 2. Registro de Decisões do Tabletop (8 Injeções)
${decisionRows}

## 3. Gaps Identificados
${gapRows}

## 4. Plano de Ação Priorizado (P0–P3)
| Prioridade | Horizonte | Ação | Responsável | KPI de Sucesso | Status |
|---|---|---|---|---|---|
${actionRows}
`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-pos-exercicio-${SCENARIO_CONTEXT.exerciseCode.toLowerCase()}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Executive Header & Export Controls */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs font-medium text-slate-500">
              Documento Executivo Pós-Exercício · {SCENARIO_CONTEXT.exerciseCode}
            </p>
            <h2 className="text-2xl font-bold text-slate-900">
              Relatório Pós-Exercício &amp; Plano de Ação Priorizado
            </h2>
            <p className="text-sm text-slate-600">
              Consolidação automática das decisões do simulador Tabletop, indicadores de resposta, lacunas mapeadas e cronograma corretivo P0–P3.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Markdown (.md)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / Salvar PDF</span>
            </button>
          </div>
        </div>

        {/* Editable Exercise Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Organização Avaliada
            </label>
            <input
              type="text"
              value={state.exerciseMeta.organization}
              onChange={(e) => onUpdateMeta('organization', e.target.value)}
              className="w-full px-3 py-1.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Nome do Exercício
            </label>
            <input
              type="text"
              value={state.exerciseMeta.exerciseName}
              onChange={(e) => onUpdateMeta('exerciseName', e.target.value)}
              className="w-full px-3 py-1.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Líder de IR / Facilitador
            </label>
            <input
              type="text"
              value={state.exerciseMeta.facilitator}
              onChange={(e) => onUpdateMeta('facilitator', e.target.value)}
              className="w-full px-3 py-1.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Data de Realização
            </label>
            <input
              type="text"
              value={state.exerciseMeta.dateLabel}
              onChange={(e) => onUpdateMeta('dateLabel', e.target.value)}
              className="w-full px-3 py-1.5 text-sm font-medium font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-md"
            />
          </div>
        </div>

        {/* Executive Summary Readout */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-slate-200">
          <div>
            <p className="text-xs text-slate-500">MTTD Simulado</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {metrics.mttdSimulatedMin} min
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">MTTR Contenção</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {metrics.mttrContainmentMin} min
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Playbooks Testados</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {metrics.playbookCoveragePct}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Decisões Ótimas</p>
            <p className="text-xl font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
              {metrics.optimalDecisionsCount}/{metrics.totalQuestionsCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Gaps Totais</p>
            <p className="text-xl font-bold font-mono tabular-nums text-red-700 mt-0.5">
              {metrics.allGaps.length} ({metrics.criticalGapsCount} crít.)
            </p>
          </div>
        </div>
      </section>

      {/* Decisions Log Summary */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Registro Consolidado das 8 Injeções e Decisões Tomadas
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-[130px]">Momento</th>
                <th className="py-3 px-4 min-w-[200px]">Cenário / Injeção</th>
                <th className="py-3 px-4 min-w-[280px]">Decisão Escolhida</th>
                <th className="py-3 px-4 whitespace-nowrap">Avaliação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {TABLETOP_INJECTIONS.map((inj) => {
                const q = inj.questions[0];
                const optId = q ? state.selectedDecisions[q.id] : undefined;
                const opt = q?.options.find((o) => o.id === optId);
                const note = state.injectionNotes[inj.id];

                return (
                  <tr key={inj.id} className="align-top">
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                      {inj.timestamp.split(' ')[0]}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        {String(inj.index).padStart(2, '0')}. {inj.title}
                      </p>
                      {note && (
                        <p className="text-xs text-slate-500 mt-1">Ata: {note}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {opt ? opt.label : <span className="text-slate-400">Não respondida no simulador</span>}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold whitespace-nowrap">
                      {!opt ? (
                        <span className="text-slate-400">Pendente</span>
                      ) : opt.rating === 'optimal' ? (
                        <span className="text-emerald-700">Recomendada</span>
                      ) : opt.rating === 'acceptable' ? (
                        <span className="text-amber-700">Parcial</span>
                      ) : (
                        <span className="text-red-700">Subótima</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Prioritized Action Plan (P0 - P3) */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Plano de Ação Priorizado (P0 Imediato — P3 Estruturante)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Clique no status de qualquer item para acompanhar execução (Pendente · Em Andamento · Concluído).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {['Todas', 'P0', 'P1', 'P2', 'P3'].map((prio) => (
                <button
                  key={prio}
                  type="button"
                  onClick={() => setPriorityFilter(prio)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    priorityFilter === prio
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {prio}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowAddAction((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nova Ação</span>
            </button>
          </div>
        </div>

        {showAddAction && (
          <form
            onSubmit={handleAddAction}
            className="p-6 bg-slate-50 border-b border-slate-200 space-y-4 no-print"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Prioridade
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => {
                    const p = e.target.value as ActionPriority;
                    setNewPriority(p);
                    setNewHorizon(
                      p === 'P0'
                        ? '0–30 dias (Imediato)'
                        : p === 'P1'
                          ? '30–60 dias (Curto Prazo)'
                          : p === 'P2'
                            ? '60–90 dias (Médio Prazo)'
                            : '90–180 dias (Estruturante)'
                    );
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="P0">P0 (0–30 dias)</option>
                  <option value="P1">P1 (30–60 dias)</option>
                  <option value="P2">P2 (60–90 dias)</option>
                  <option value="P3">P3 (90–180 dias)</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Ação Corretiva / Projeto
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex.: Implantar cofre de senhas break-glass físico nas subestações"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Responsável (Owner)
                </label>
                <input
                  type="text"
                  required
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  placeholder="Ex.: Engenharia OT"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Categoria
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as GapCategory)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="Tecnologia">Tecnologia</option>
                  <option value="OT / SCADA">OT / SCADA</option>
                  <option value="Processo">Processo</option>
                  <option value="Pessoas & Comunicação">Pessoas &amp; Comunicação</option>
                  <option value="LGPD & Regulatório">LGPD &amp; Regulatório</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Entregável Esperado
                </label>
                <input
                  type="text"
                  value={newDeliverable}
                  onChange={(e) => setNewDeliverable(e.target.value)}
                  placeholder="Artefato ou controle implantado..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  KPI de Verificação
                </label>
                <input
                  type="text"
                  value={newKpi}
                  onChange={(e) => setNewKpi(e.target.value)}
                  placeholder="Métrica objetiva de conclusão..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddAction(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                Incluir no Plano
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-[130px]">Prioridade</th>
                <th className="py-3 px-4 min-w-[260px]">Ação &amp; Entregável</th>
                <th className="py-3 px-4 min-w-[150px]">Responsável</th>
                <th className="py-3 px-4 min-w-[200px]">KPI de Conclusão</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredActions.map((act) => {
                const prioColor =
                  act.priority === 'P0'
                    ? 'text-red-700 font-bold'
                    : act.priority === 'P1'
                      ? 'text-amber-700 font-bold'
                      : act.priority === 'P2'
                        ? 'text-blue-700 font-semibold'
                        : 'text-slate-700 font-semibold';

                const statusClass =
                  act.status === 'Concluído'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : act.status === 'Em Andamento'
                      ? 'border-blue-300 bg-blue-50 text-blue-800'
                      : 'border-slate-300 bg-white text-slate-700';

                return (
                  <tr key={act.id} className="align-top hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <span className={`font-mono text-xs ${prioColor}`}>{act.priority}</span>
                      <p className="text-xs text-slate-500 mt-0.5">{act.horizon}</p>
                    </td>
                    <td className="py-3.5 px-4 space-y-1">
                      <p className="font-semibold text-slate-900">{act.title}</p>
                      <p className="text-xs text-slate-600">
                        Entregável: {act.deliverable} · {act.category}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{act.owner}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">{act.kpi}</td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => onCycleActionStatus(act.id)}
                        className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${statusClass}`}
                      >
                        {act.status}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
