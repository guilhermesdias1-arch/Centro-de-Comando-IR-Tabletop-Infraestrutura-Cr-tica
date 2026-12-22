import { AlertTriangle, CheckSquare, ShieldAlert, Square } from 'lucide-react';
import React, { useState } from 'react';
import { PLAYBOOKS } from '../data/playbooksData';

interface PlaybooksSectionProps {
  testedSteps: Record<string, boolean>;
  onToggleStep: (stepId: string) => void;
  onMarkPlaybookTested: (stepIds: string[], value: boolean) => void;
}

export const PlaybooksSection: React.FC<PlaybooksSectionProps> = ({
  testedSteps,
  onToggleStep,
  onMarkPlaybookTested,
}) => {
  const [selectedId, setSelectedId] = useState<string>(PLAYBOOKS[0].id);
  const activePlaybook = PLAYBOOKS.find((p) => p.id === selectedId) ?? PLAYBOOKS[0];

  const stepIds = activePlaybook.steps.map((s) => s.id);
  const testedInActive = stepIds.filter((id) => testedSteps[id]).length;
  const allTestedInActive = testedInActive === stepIds.length;

  return (
    <div className="space-y-6">
      {/* Selector Row */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Playbooks Táticos de Resposta (TI &amp; Infraestrutura Crítica)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Marque as etapas validadas durante o exercício para atualizar automaticamente a cobertura de testes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {PLAYBOOKS.map((pb) => {
            const isSelected = pb.id === activePlaybook.id;
            const doneCount = pb.steps.filter((s) => testedSteps[s.id]).length;
            return (
              <button
                key={pb.id}
                type="button"
                onClick={() => setSelectedId(pb.id)}
                className={`p-5 text-left transition-colors ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className={isSelected ? 'text-slate-300' : 'text-red-700 font-semibold'}>
                    {pb.code} · {pb.severity}
                  </span>
                  <span className={`tabular-nums ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {doneCount}/{pb.steps.length} etapas
                  </span>
                </div>
                <p className="text-sm font-semibold mt-1.5 leading-snug">{pb.title}</p>
                <p className={`text-xs mt-1 line-clamp-2 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  {pb.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Playbook Details */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-mono text-red-700 font-semibold">
              {activePlaybook.code} · Severidade {activePlaybook.severity}
            </p>
            <h3 className="text-xl font-bold text-slate-900">{activePlaybook.title}</h3>
            <p className="text-sm text-slate-600">{activePlaybook.subtitle}</p>
            <p className="text-xs text-slate-500 pt-1">
              MITRE ATT&amp;CK:{' '}
              {activePlaybook.mitreTactics.map((t) => `${t.id} ${t.name}`).join(' · ')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onMarkPlaybookTested(stepIds, !allTestedInActive)}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {allTestedInActive ? 'Desmarcar Teste do Playbook' : 'Marcar Playbook como Testado'}
          </button>
        </div>

        {/* Triggers & Guardrails */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ShieldAlert className="w-4 h-4 text-slate-700" />
              <span>Condições de Disparo (Gatilhos)</span>
            </div>
            <ul className="space-y-2 text-sm text-slate-600">
              {activePlaybook.triggers.map((trigger, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-xs text-slate-400 mt-0.5">{i + 1}.</span>
                  <span>{trigger}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
              <AlertTriangle className="w-4 h-4 text-red-700" />
              <span>Proibições e Salvaguardas Críticas</span>
            </div>
            <ul className="space-y-2 text-sm text-slate-700">
              {activePlaybook.guardrails.map((rule, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-xs text-red-600 mt-0.5">!</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Tactical Steps Table / Interactive Checklist */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">
              Procedimento Tático Sequencial
            </h4>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {testedInActive}/{stepIds.length} etapas validadas
            </span>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {activePlaybook.steps.map((step, index) => {
              const checked = Boolean(testedSteps[step.id]);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onToggleStep(step.id)}
                  className="w-full flex items-start gap-3.5 px-4 py-4 text-left hover:bg-slate-50 transition-colors"
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-xs font-mono text-slate-400 tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-medium text-blue-700">{step.phase}</span>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        SLA: {step.sla}
                      </span>
                      <span className="text-xs text-slate-500">· Responsável: {step.owner}</span>
                    </div>
                    <p
                      className={`text-sm font-semibold ${
                        checked ? 'text-slate-500 line-through' : 'text-slate-900'
                      }`}
                    >
                      {step.action}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">{step.technicalDetail}</p>
                    {step.otSafeNote && (
                      <p className="text-xs text-amber-800 pt-1">
                        Nota de Segurança OT: {step.otSafeNote}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
