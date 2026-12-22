import { CheckSquare, ShieldCheck, Square } from 'lucide-react';
import React, { useState } from 'react';
import {
  IR_PHASES,
  RACI_MATRIX,
  RACI_ROLES,
  SCENARIO_CONTEXT,
} from '../data/irPlanData';
import { RaciValue } from '../types/ir';

interface IRPlanSectionProps {
  checkedPhaseActions: Record<string, boolean>;
  onTogglePhaseAction: (actionId: string) => void;
}

const RACI_LEGEND: { code: RaciValue; label: string; desc: string }[] = [
  { code: 'R', label: 'Responsável', desc: 'Executa a atividade técnica ou operacional' },
  { code: 'A', label: 'Aprovador (Accountable)', desc: 'Autoridade final e prestação de contas' },
  { code: 'C', label: 'Consultado', desc: 'Fornece parecer técnico, OT ou jurídico antes da decisão' },
  { code: 'I', label: 'Informado', desc: 'Recebe atualização estruturada após execução' },
];

export const IRPlanSection: React.FC<IRPlanSectionProps> = ({
  checkedPhaseActions,
  onTogglePhaseAction,
}) => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(IR_PHASES[0].id);
  const [raciFilterPhase, setRaciFilterPhase] = useState<string>('Todas');

  const activePhase = IR_PHASES.find((p) => p.id === selectedPhaseId) ?? IR_PHASES[0];
  const phasesList = ['Todas', ...Array.from(new Set(RACI_MATRIX.map((r) => r.phase)))];
  const filteredRaci =
    raciFilterPhase === 'Todas'
      ? RACI_MATRIX
      : RACI_MATRIX.filter((r) => r.phase === raciFilterPhase);

  const totalActions = IR_PHASES.reduce((acc, p) => acc + p.keyActions.length, 0);
  const completedActions = IR_PHASES.reduce(
    (acc, p) => acc + p.keyActions.filter((a) => checkedPhaseActions[a.id]).length,
    0
  );

  return (
    <div className="space-y-8">
      {/* Context Banner */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-medium text-slate-500">
              {SCENARIO_CONTEXT.exerciseCode} · {SCENARIO_CONTEXT.sector}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
              Plano Corporativo de Resposta a Incidentes (TI &amp; Infraestrutura Crítica OT)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {SCENARIO_CONTEXT.environment}
            </p>
            <p className="text-xs text-slate-500 pt-1">
              Referências: {SCENARIO_CONTEXT.complianceFrameworks.join(' · ')}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6">
            <div>
              <p className="text-xs text-slate-500">Fases do Ciclo</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                06
              </p>
              <p className="text-xs text-slate-500 mt-0.5">NIST SP 800-61r3</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Controles Validados</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                {completedActions}/{totalActions}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">Checklist operacional</p>
            </div>
          </div>
        </div>

        {/* Clean Purdue TI/OT Boundary Architecture Diagram (Inline SVG) */}
        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Arquitetura de Fronteira TI–OT e Ponto de Isolamento (Modo Ilha)
            </h3>
            <span className="text-xs text-slate-500">
              Modelo Purdue · Corte lógico/físico na DMZ Industrial (Nível 3.5)
            </span>
          </div>
          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 920 120"
              className="w-full min-w-[680px] h-auto"
              role="img"
              aria-label="Diagrama de segmentação TI e OT segundo o modelo Purdue"
            >
              <rect x="4" y="14" width="235" height="92" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
              <text x="18" y="38" fontSize="11" fontWeight="600" fill="#475569">
                NÍVEL 4–5 · TI CORPORATIVO
              </text>
              <text x="18" y="58" fontSize="12" fontWeight="600" fill="#0F172A">
                AD / Entra ID / ERP / Faturamento
              </text>
              <text x="18" y="78" fontSize="11" fill="#B91C1C">
                Zona sob ataque ransomware (.meridlock)
              </text>
              <text x="18" y="94" fontSize="10" fill="#64748B">
                Contenção EDR + Quarentena VLAN
              </text>

              <line x1="239" y1="60" x2="294" y2="60" stroke="#DC2626" strokeWidth="2" strokeDasharray="4 3" />
              <polygon points="294,60 286,55 286,65" fill="#DC2626" />

              <rect x="296" y="14" width="278" height="92" rx="6" fill="#FEF2F2" stroke="#FCA5A5" />
              <text x="310" y="38" fontSize="11" fontWeight="600" fill="#991B1B">
                NÍVEL 3.5 · DMZ INDUSTRIAL (KILL-SWITCH)
              </text>
              <text x="310" y="58" fontSize="12" fontWeight="600" fill="#0F172A">
                Jump-Host · Historiador OT · Proxy
              </text>
              <text x="310" y="78" fontSize="11" fill="#991B1B">
                Corte obrigatório em SEV-1 (Modo Ilha)
              </text>
              <text x="310" y="94" fontSize="10" fill="#7F1D1D">
                Reconexão somente após Erradicação + Data Diode
              </text>

              <line x1="574" y1="60" x2="629" y2="60" stroke="#94A3B8" strokeWidth="2" />
              <polygon points="629,60 621,55 621,65" fill="#94A3B8" />

              <rect x="631" y="14" width="285" height="92" rx="6" fill="#F0FDF4" stroke="#86EFAC" />
              <text x="645" y="38" fontSize="11" fontWeight="600" fill="#166534">
                NÍVEL 0–3 · INFRAESTRUTURA CRÍTICA OT
              </text>
              <text x="645" y="58" fontSize="12" fontWeight="600" fill="#0F172A">
                SCADA · CLPs · Relés · Subestações
              </text>
              <text x="645" y="78" fontSize="11" fill="#166534">
                Operação física autônoma preservada
              </text>
              <text x="645" y="94" fontSize="10" fill="#15803D">
                Proibido scanner ativo · Contas break-glass locais
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* 6-Phase Lifecycle Selector & Detail */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Ciclo de Vida de Resposta a Incidentes (6 Fases)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Selecione uma fase para inspecionar critérios, ações TI/OT e marcar verificações concluídas.
            </p>
          </div>
        </div>

        {/* Phase Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-b border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {IR_PHASES.map((phase) => {
            const isSelected = phase.id === activePhase.id;
            const phaseDone = phase.keyActions.filter((a) => checkedPhaseActions[a.id]).length;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => setSelectedPhaseId(phase.id)}
                className={`px-4 py-3 text-left transition-colors ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isSelected ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {phase.number}
                  </span>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {phaseDone}/{phase.keyActions.length}
                  </span>
                </div>
                <p className="text-sm font-semibold mt-1 truncate">{phase.title}</p>
              </button>
            );
          })}
        </div>

        {/* Phase Content */}
        <div className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="space-y-1 max-w-3xl">
              <p className="text-xs font-mono text-slate-500">
                Fase {activePhase.number} · SLA Alvo: {activePhase.slaTarget}
              </p>
              <h4 className="text-xl font-bold text-slate-900">{activePhase.title}</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{activePhase.objective}</p>
            </div>
          </div>

          {/* Entry & Exit Criteria */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-slate-700">Critérios de Entrada</h5>
              <ul className="space-y-1.5 text-sm text-slate-600">
                {activePhase.entryCriteria.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-xs text-slate-400 mt-0.5">{idx + 1}.</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-slate-700">Critérios de Saída</h5>
              <ul className="space-y-1.5 text-sm text-slate-600">
                {activePhase.exitCriteria.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-xs text-slate-400 mt-0.5">{idx + 1}.</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Key Actions Checklist */}
          <div className="space-y-3 pt-2">
            <h5 className="text-sm font-semibold text-slate-900">
              Ações Operacionais da Fase
            </h5>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {activePhase.keyActions.map((action) => {
                const checked = Boolean(checkedPhaseActions[action.id]);
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => onTogglePhaseAction(action.id)}
                    className="w-full flex items-start gap-3.5 px-4 py-3.5 text-left hover:bg-slate-50 transition-colors"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            checked ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {action.title}
                        </span>
                        <span className="text-xs text-slate-500">· Frente {action.domain}</span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">{action.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Forensic Guardrails */}
          <div className="pt-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-2">
              <ShieldCheck className="w-4 h-4 text-slate-700" />
              <span>Salvaguardas Forenses e de Continuidade OT</span>
            </div>
            <ul className="space-y-1.5 text-sm text-slate-600">
              {activePhase.forensicGuardrails.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-slate-400 mt-0.5">—</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* RACI Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Matriz RACI — Papéis e Responsabilidades
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Governança integrada entre CSIRT, Engenharia OT, Privacidade (DPO), Jurídico e Alta Direção.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {phasesList.map((phaseName) => (
              <button
                key={phaseName}
                type="button"
                onClick={() => setRaciFilterPhase(phaseName)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  raciFilterPhase === phaseName
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {phaseName}
              </button>
            ))}
          </div>
        </div>

        {/* RACI Legend */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
          {RACI_LEGEND.map((item) => (
            <div key={item.code} className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-slate-900">{item.code}</span>
              <span>= {item.label}:</span>
              <span className="text-slate-500">{item.desc}</span>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-white">
                <th className="py-3 px-4 min-w-[110px]">Fase</th>
                <th className="py-3 px-4 min-w-[260px]">Atividade Crítica</th>
                {RACI_ROLES.map((role) => (
                  <th
                    key={role.id}
                    className="py-3 px-2.5 text-center whitespace-nowrap"
                    title={`${role.title} (${role.department})`}
                  >
                    {role.shortTitle}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredRaci.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 text-xs font-medium text-slate-500 whitespace-nowrap">
                    {row.phase}
                  </td>
                  <td className="py-3 px-4 text-slate-900">{row.activity}</td>
                  {RACI_ROLES.map((role) => {
                    const val = row.assignments[role.id];
                    const colorClass =
                      val === 'A'
                        ? 'text-red-700 font-bold'
                        : val === 'R'
                          ? 'text-blue-700 font-bold'
                          : val === 'C'
                            ? 'text-amber-700 font-semibold'
                            : 'text-slate-400 font-normal';
                    return (
                      <td
                        key={role.id}
                        className={`py-3 px-2.5 text-center font-mono text-xs ${colorClass}`}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
