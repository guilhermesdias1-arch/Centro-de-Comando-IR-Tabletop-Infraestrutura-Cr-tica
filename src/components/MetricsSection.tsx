import { Plus } from 'lucide-react';
import React, { useState } from 'react';
import { METRIC_BASELINES } from '../data/tabletopData';
import { GapCategory, IdentifiedGap } from '../types/ir';
import { ComputedMetrics } from '../utils/metrics';

interface MetricsSectionProps {
  metrics: ComputedMetrics;
  onToggleGapStatus: (gapId: string) => void;
  onAddCustomGap: (gap: Omit<IdentifiedGap, 'id' | 'status' | 'source'>) => void;
}

export const MetricsSection: React.FC<MetricsSectionProps> = ({
  metrics,
  onToggleGapStatus,
  onAddCustomGap,
}) => {
  const [severityFilter, setSeverityFilter] = useState<string>('Todas');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<GapCategory>('Processo');
  const [newSeverity, setNewSeverity] = useState<'Crítico' | 'Alto' | 'Médio'>('Alto');
  const [newDescription, setNewDescription] = useState('');
  const [newRecommendation, setNewRecommendation] = useState('');

  const filteredGaps = metrics.allGaps.filter((gap) => {
    const matchSeverity = severityFilter === 'Todas' || gap.severity === severityFilter;
    const matchCategory = categoryFilter === 'Todas' || gap.category === categoryFilter;
    return matchSeverity && matchCategory;
  });

  const handleSubmitGap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newRecommendation.trim()) return;
    onAddCustomGap({
      title: newTitle.trim(),
      category: newCategory,
      severity: newSeverity,
      description: newDescription.trim() || 'Gap registrado manualmente durante revisão do exercício.',
      impact: 'Impacto operacional ou regulatório identificado pela liderança de IR.',
      recommendation: newRecommendation.trim(),
    });
    setNewTitle('');
    setNewDescription('');
    setNewRecommendation('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">MTTD (Tempo Médio de Detecção)</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.mttdSimulatedMin} min
          </p>
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            Meta: ≤ {METRIC_BASELINES.mttdTargetMin} min · Base: {METRIC_BASELINES.mttdBaselineMin} min
          </p>
        </div>

        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">MTTR (Contenção Inicial)</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.mttrContainmentMin} min
          </p>
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            Meta: ≤ {METRIC_BASELINES.mttrContainmentTargetMin} min · Recup. Total: {metrics.mttrRecoveryHours}h
          </p>
        </div>

        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">% de Playbooks Testados</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.playbookCoveragePct}%
          </p>
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            {metrics.testedPlaybooksCount}/{METRIC_BASELINES.totalPlaybooks} playbooks ·{' '}
            {metrics.totalPlaybookStepsTested}/{metrics.totalPlaybookSteps} etapas
          </p>
        </div>

        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Gaps Identificados</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-red-700">
            {metrics.allGaps.length}
          </p>
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            {metrics.criticalGapsCount} críticos · {metrics.openGapsCount} abertos
          </p>
        </div>
      </section>

      {/* Benchmark Comparison Table */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            Comparativo de Indicadores: Baseline vs. Simulação Tabletop vs. Meta Corporativa
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Os valores simulados ajustam-se automaticamente conforme as decisões tomadas nas 8 injeções e etapas testadas nos 3 playbooks.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Indicador (KPI)</th>
                <th className="py-3 px-4 text-right">Baseline Atual</th>
                <th className="py-3 px-4 text-right">Resultado Tabletop</th>
                <th className="py-3 px-4 text-right">Meta Pós-Remediação</th>
                <th className="py-3 px-4">Interpretação Executiva</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">
                  MTTD — Detecção de Anomalia DMZ / AD
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                  {METRIC_BASELINES.mttdBaselineMin} min
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {metrics.mttdSimulatedMin} min
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                  ≤ {METRIC_BASELINES.mttdTargetMin} min
                </td>
                <td className="py-3 px-4 text-slate-600">
                  {metrics.mttdSimulatedMin <= METRIC_BASELINES.mttdTargetMin
                    ? 'Dentro da meta alvo'
                    : 'Requer correlação automática DCSync/DMZ no SIEM'}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">
                  MTTR — Contenção Inicial &amp; Modo Ilha OT
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                  {METRIC_BASELINES.mttrContainmentBaselineMin} min
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {metrics.mttrContainmentMin} min
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                  ≤ {METRIC_BASELINES.mttrContainmentTargetMin} min
                </td>
                <td className="py-3 px-4 text-slate-600">
                  {metrics.mttrContainmentMin <= METRIC_BASELINES.mttrContainmentTargetMin
                    ? 'Contenção ágil com proteção física OT'
                    : 'Gargalo em mobilização out-of-band e chaveamento DMZ'}
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">
                  MTTR — Recuperação Completa Tier-0 + ERP
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                  {METRIC_BASELINES.mttrFullRecoveryBaselineHours} h
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {metrics.mttrRecoveryHours} h
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                  ≤ {METRIC_BASELINES.mttrFullRecoveryTargetHours} h
                </td>
                <td className="py-3 px-4 text-slate-600">
                  Dependente do isolamento do backup primário e velocidade do cofre imutável
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">
                  Cobertura de Testes de Playbooks (PB-01 a PB-03)
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">0%</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {metrics.playbookCoveragePct}%
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                  100%
                </td>
                <td className="py-3 px-4 text-slate-600">
                  {metrics.injectionsAnsweredCount}/{metrics.totalQuestionsCount} decisões no tabletop ·{' '}
                  {metrics.totalPlaybookStepsTested}/{metrics.totalPlaybookSteps} etapas validadas
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Gaps Identified Register */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Registro de Gaps Identificados
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Lacunas estruturais do cenário combinadas com falhas reveladas durante as escolhas do Tabletop.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filtrar por severidade"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700"
            >
              <option value="Todas">Todas Severidades</option>
              <option value="Crítico">Crítico</option>
              <option value="Alto">Alto</option>
              <option value="Médio">Médio</option>
            </select>
            <select
              aria-label="Filtrar por categoria"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700"
            >
              <option value="Todas">Todas Categorias</option>
              <option value="Tecnologia">Tecnologia</option>
              <option value="OT / SCADA">OT / SCADA</option>
              <option value="Processo">Processo</option>
              <option value="Pessoas & Comunicação">Pessoas &amp; Comunicação</option>
              <option value="LGPD & Regulatório">LGPD &amp; Regulatório</option>
            </select>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar Gap</span>
            </button>
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleSubmitGap}
            className="p-6 bg-slate-50 border-b border-slate-200 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Título do Gap
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex.: Falta de acesso offline ao inventário OT"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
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
                  Severidade
                </label>
                <select
                  value={newSeverity}
                  onChange={(e) =>
                    setNewSeverity(e.target.value as 'Crítico' | 'Alto' | 'Médio')
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="Crítico">Crítico</option>
                  <option value="Alto">Alto</option>
                  <option value="Médio">Médio</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Descrição Observada
                </label>
                <input
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Contexto técnico ou organizacional..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Recomendação Corretiva
                </label>
                <input
                  type="text"
                  required
                  value={newRecommendation}
                  onChange={(e) => setNewRecommendation(e.target.value)}
                  placeholder="Ação recomendada..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                Adicionar ao Registro
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-200">
          {filteredGaps.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Nenhum gap corresponde aos filtros selecionados.
            </div>
          ) : (
            filteredGaps.map((gap) => {
              const sevColor =
                gap.severity === 'Crítico'
                  ? 'text-red-700 font-semibold'
                  : gap.severity === 'Alto'
                    ? 'text-amber-700 font-semibold'
                    : 'text-slate-700 font-medium';
              return (
                <div
                  key={gap.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 hover:bg-slate-50"
                >
                  <div className="space-y-1.5 max-w-4xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={sevColor}>{gap.severity}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-600">{gap.category}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-500">Origem: {gap.source}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900">{gap.title}</h4>
                    <p className="text-sm text-slate-600">{gap.description}</p>
                    <p className="text-xs text-slate-700 pt-0.5">
                      <span className="font-semibold">Ação recomendada:</span> {gap.recommendation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleGapStatus(gap.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      gap.status === 'Mitigado'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {gap.status === 'Mitigado' ? 'Status: Mitigado' : 'Status: Aberto'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
