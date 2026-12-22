import { Check, Copy } from 'lucide-react';
import React, { useState } from 'react';
import { COMMUNICATION_MATRIX, ESCALATION_TIERS } from '../data/irPlanData';

export const CommunicationSection: React.FC = () => {
  const [selectedAudience, setSelectedAudience] = useState<string>('Todos');
  const [activeTemplateId, setActiveTemplateId] = useState<string>(COMMUNICATION_MATRIX[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const audiences = ['Todos', 'Interno', 'Clientes', 'ANPD / LGPD', 'Imprensa', 'Setorial / CERT'];

  const filteredStakeholders =
    selectedAudience === 'Todos'
      ? COMMUNICATION_MATRIX
      : COMMUNICATION_MATRIX.filter((c) => c.audience === selectedAudience);

  const activeTemplate =
    COMMUNICATION_MATRIX.find((c) => c.id === activeTemplateId) ?? COMMUNICATION_MATRIX[0];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback ignored if clipboard is restricted
    }
  };

  return (
    <div className="space-y-8">
      {/* Escalation Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            Matriz de Escalonamento e Severidade (TI &amp; Infraestrutura Crítica)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Critérios objetivos de acionamento da Sala de Crise e isolamento preventivo da fronteira OT.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-[110px]">Nível</th>
                <th className="py-3 px-4 min-w-[240px]">Critérios Técnicos e de Negócio</th>
                <th className="py-3 px-4 min-w-[200px]">Postura OT / SCADA</th>
                <th className="py-3 px-4 whitespace-nowrap">SLA Triagem</th>
                <th className="py-3 px-4 whitespace-nowrap">SLA Sala Crise</th>
                <th className="py-3 px-4 min-w-[210px]">Destinatários de Escalonamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {ESCALATION_TIERS.map((tier) => {
                const levelColor =
                  tier.level === 'SEV-1'
                    ? 'text-red-700 font-bold'
                    : tier.level === 'SEV-2'
                      ? 'text-amber-700 font-bold'
                      : tier.level === 'SEV-3'
                        ? 'text-blue-700 font-semibold'
                        : 'text-slate-600 font-medium';

                return (
                  <tr key={tier.level} className="hover:bg-slate-50 align-top">
                    <td className="py-3.5 px-4">
                      <span className={`font-mono text-xs ${levelColor}`}>{tier.level}</span>
                      <p className="text-xs text-slate-500 mt-0.5">{tier.label.split('—')[0]}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 leading-relaxed">{tier.criteria}</td>
                    <td className="py-3.5 px-4 text-slate-700">{tier.otImpact}</td>
                    <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                      {tier.acknowledgeSla}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                      {tier.warRoomSla}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {tier.escalateTo.join(' · ')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Stakeholder Communication Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Matriz de Comunicação (Interno, Clientes, ANPD/LGPD e Imprensa)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Prazos legais (Resolução CD/ANPD nº 15/2024), canais out-of-band, aprovadores e minutas oficiais.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {audiences.map((aud) => (
              <button
                key={aud}
                type="button"
                onClick={() => setSelectedAudience(aud)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedAudience === aud
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {aud}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredStakeholders.map((item) => (
            <div key={item.id} className="p-6 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-blue-700">
                    {item.audience} · SLA: {item.legalOrContractSla}
                  </p>
                  <h4 className="text-base font-semibold text-slate-900 mt-0.5">
                    {item.targetGroup}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTemplateId(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    activeTemplateId === item.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Ver Minuta de Comunicado
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm pt-1">
                <div>
                  <p className="text-xs font-medium text-slate-500">Gatilho de Acionamento</p>
                  <p className="text-slate-700 mt-1">{item.triggerCondition}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Canal Autorizado</p>
                  <p className="text-slate-700 mt-1">{item.primaryChannel}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Responsável &amp; Aprovador</p>
                  <p className="text-slate-700 mt-1">
                    Execução: {item.owner} · Aprovação: {item.approver}
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <p className="text-xs font-medium text-slate-500 mb-1">
                  Elementos Obrigatórios na Mensagem
                </p>
                <ul className="space-y-1 text-sm text-slate-600">
                  {item.mandatoryElements.map((el, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-slate-400">—</span>
                      <span>{el}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Copyable Templates Panel */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Minuta Pré-Aprovada · {activeTemplate.audience}
            </p>
            <h3 className="text-base font-semibold text-slate-900 mt-0.5">
              {activeTemplate.templateTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(activeTemplate.id, activeTemplate.templateBody)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {copiedId === activeTemplate.id ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar Minuta</span>
              </>
            )}
          </button>
        </div>

        <pre className="p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto">
          {activeTemplate.templateBody}
        </pre>
      </section>
    </div>
  );
};
