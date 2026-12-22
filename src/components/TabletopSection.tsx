import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Info,
  XCircle,
} from 'lucide-react';
import React, { useState } from 'react';
import { PLAYBOOKS } from '../data/playbooksData';
import { TABLETOP_INJECTIONS } from '../data/tabletopData';
import { SectionId } from '../types/ir';

interface TabletopSectionProps {
  selectedDecisions: Record<string, string>;
  injectionNotes: Record<string, string>;
  completedInjections: Record<string, boolean>;
  onSelectDecision: (questionId: string, optionId: string) => void;
  onUpdateNote: (injectionId: string, note: string) => void;
  onToggleCompleteInjection: (injectionId: string) => void;
  onNavigateSection: (section: SectionId) => void;
}

export const TabletopSection: React.FC<TabletopSectionProps> = ({
  selectedDecisions,
  injectionNotes,
  completedInjections,
  onSelectDecision,
  onUpdateNote,
  onToggleCompleteInjection,
  onNavigateSection,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const current = TABLETOP_INJECTIONS[activeIndex] ?? TABLETOP_INJECTIONS[0];
  const relatedPlaybook = PLAYBOOKS.find((p) => p.id === current.relatedPlaybook);

  const isCompleted =
    Boolean(completedInjections[current.id]) ||
    current.questions.every((q) => Boolean(selectedDecisions[q.id]));

  return (
    <div className="space-y-6">
      {/* Timeline Stepper */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Roteiro Tabletop — Operação Blackout Meridional (8 Injeções)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Conduza a evolução cronológica do incidente, registre decisões da equipe e observe o impacto imediato em MTTD, MTTR e Gaps.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
            Injeção {String(current.index).padStart(2, '0')} de{' '}
            {String(TABLETOP_INJECTIONS.length).padStart(2, '0')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {TABLETOP_INJECTIONS.map((inj, idx) => {
            const active = idx === activeIndex;
            const answered = inj.questions.every((q) => Boolean(selectedDecisions[q.id]));
            const done = Boolean(completedInjections[inj.id]) || answered;
            return (
              <button
                key={inj.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-3 py-3 text-left transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : done
                      ? 'bg-emerald-50/60 text-slate-900 hover:bg-emerald-50'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    #{String(inj.index).padStart(2, '0')}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      active
                        ? 'text-slate-300'
                        : done
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {done ? 'Feita' : 'Pendente'}
                  </span>
                </div>
                <p className="text-xs font-mono mt-1 truncate">
                  {inj.timestamp.split(' ')[0]}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Injection Card */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-red-700 tabular-nums">
                {current.timestamp}
              </span>
              <span>·</span>
              <span>Fase: {current.phaseTag}</span>
              {relatedPlaybook && (
                <>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('playbooks')}
                    className="text-blue-700 hover:underline font-medium"
                  >
                    Playbook Vinculado: {relatedPlaybook.code}
                  </button>
                </>
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              Injeção {String(current.index).padStart(2, '0')}: {current.title}
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed pt-1">{current.briefing}</p>
          </div>

          <button
            type="button"
            onClick={() => onToggleCompleteInjection(current.id)}
            className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {isCompleted ? 'Injeção Concluída' : 'Marcar como Concluída'}
          </button>
        </div>

        {/* Technical Artifact & Impacted Assets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              {current.technicalArtifactTitle}
            </p>
            <pre className="p-4 bg-slate-950 text-slate-100 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
              {current.technicalArtifact}
            </pre>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Ativos e Processos sob Risco</p>
            <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg text-sm">
              {current.impactedAssets.map((asset, i) => (
                <li key={i} className="px-3.5 py-2.5 text-slate-700">
                  {asset}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Decision Questions */}
        <div className="space-y-5 pt-2">
          {current.questions.map((question) => {
            const selectedOptionId = selectedDecisions[question.id];
            const selectedOption = question.options.find((o) => o.id === selectedOptionId);

            return (
              <div key={question.id} className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <h4 className="text-base font-semibold text-slate-900">{question.prompt}</h4>
                  <span className="text-xs text-slate-500 shrink-0">
                    Decisor: {question.targetRole}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {question.options.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectDecision(question.id, opt.id)}
                        className={`w-full flex items-start gap-3 p-4 rounded-lg border text-left transition-colors ${
                          isSelected
                            ? opt.rating === 'optimal'
                              ? 'border-emerald-600 bg-emerald-50/60'
                              : opt.rating === 'acceptable'
                                ? 'border-amber-600 bg-amber-50/60'
                                : 'border-red-600 bg-red-50/60'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <CircleDot
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isSelected ? 'text-slate-900' : 'text-slate-300'
                          }`}
                        />
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium text-slate-900">{opt.label}</p>
                          <p className="text-xs text-slate-500">{opt.rationale}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedOption && (
                  <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        {selectedOption.rating === 'optimal' ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span className="text-emerald-800">
                              Decisão Recomendada pelo Líder de IR
                            </span>
                          </>
                        ) : selectedOption.rating === 'acceptable' ? (
                          <>
                            <Info className="w-4 h-4 text-amber-700" />
                            <span className="text-amber-800">
                              Decisão Parcial / Aceitável com Ressalvas
                            </span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-red-700" />
                            <span className="text-red-800">
                              Decisão Crítica Subótima — Gap Registrado
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-600">
                        <span>
                          MTTD: {selectedOption.mttdDeltaMin >= 0 ? '+' : ''}
                          {selectedOption.mttdDeltaMin} min
                        </span>
                        <span>·</span>
                        <span>
                          MTTR: {selectedOption.mttrDeltaMin >= 0 ? '+' : ''}
                          {selectedOption.mttrDeltaMin} min
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {selectedOption.feedback}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Facilitator / Team Notes */}
        <div className="pt-4 border-t border-slate-200 space-y-2">
          <label
            htmlFor={`note-${current.id}`}
            className="block text-xs font-semibold text-slate-700"
          >
            Observações e Registro de Ata do Exercício (Injeção {String(current.index).padStart(2, '0')})
          </label>
          <textarea
            id={`note-${current.id}`}
            rows={3}
            value={injectionNotes[current.id] ?? ''}
            onChange={(e) => onUpdateNote(current.id, e.target.value)}
            placeholder="Registre divergências entre áreas (TI, OT, Jurídico, DPO), dúvidas de contato ou bloqueios observados nesta injeção..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        {/* Prev / Next Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Injeção Anterior</span>
          </button>

          {activeIndex < TABLETOP_INJECTIONS.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => Math.min(TABLETOP_INJECTIONS.length - 1, prev + 1))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <span>Próxima Injeção</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigateSection('metrics')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <span>Analisar Métricas e Gaps</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
