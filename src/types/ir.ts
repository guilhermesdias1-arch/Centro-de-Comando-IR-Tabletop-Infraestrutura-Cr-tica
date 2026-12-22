export type SectionId =
  | 'ir-plan'
  | 'escalation'
  | 'playbooks'
  | 'tabletop'
  | 'metrics'
  | 'report';

export type RaciValue = 'R' | 'A' | 'C' | 'I';

export type SeverityLevel = 'SEV-1' | 'SEV-2' | 'SEV-3' | 'SEV-4';

export interface IRPhase {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  slaTarget: string;
  objective: string;
  entryCriteria: string[];
  exitCriteria: string[];
  keyActions: {
    id: string;
    domain: 'TI' | 'OT' | 'Governança';
    title: string;
    detail: string;
  }[];
  forensicGuardrails: string[];
}

export interface RaciRole {
  id: string;
  title: string;
  shortTitle: string;
  department: string;
}

export interface RaciRow {
  id: string;
  phase: string;
  activity: string;
  assignments: Record<string, RaciValue>;
}

export interface EscalationTier {
  level: SeverityLevel;
  label: string;
  criteria: string;
  otImpact: string;
  acknowledgeSla: string;
  warRoomSla: string;
  escalateTo: string[];
}

export interface CommunicationStakeholder {
  id: string;
  audience: 'Interno' | 'Clientes' | 'ANPD / LGPD' | 'Imprensa' | 'Setorial / CERT';
  targetGroup: string;
  triggerCondition: string;
  legalOrContractSla: string;
  primaryChannel: string;
  owner: string;
  approver: string;
  mandatoryElements: string[];
  templateTitle: string;
  templateBody: string;
}

export interface PlaybookStep {
  id: string;
  phase: 'Detecção' | 'Contenção' | 'Erradicação' | 'Recuperação';
  sla: string;
  owner: string;
  action: string;
  technicalDetail: string;
  otSafeNote?: string;
}

export interface Playbook {
  id: 'pb-ransomware' | 'pb-identity' | 'pb-exfiltration';
  code: string;
  title: string;
  subtitle: string;
  severity: SeverityLevel;
  mitreTactics: { id: string; name: string }[];
  triggers: string[];
  guardrails: string[];
  steps: PlaybookStep[];
}

export interface DecisionOption {
  id: string;
  label: string;
  rationale: string;
  rating: 'optimal' | 'acceptable' | 'suboptimal';
  mttdDeltaMin: number;
  mttrDeltaMin: number;
  feedback: string;
  generatedGap?: {
    title: string;
    category: GapCategory;
    severity: 'Crítico' | 'Alto' | 'Médio';
    recommendation: string;
  };
}

export interface DecisionQuestion {
  id: string;
  prompt: string;
  targetRole: string;
  options: DecisionOption[];
}

export interface TabletopInjection {
  id: string;
  index: number;
  timestamp: string;
  title: string;
  phaseTag: string;
  relatedPlaybook: 'pb-ransomware' | 'pb-identity' | 'pb-exfiltration';
  briefing: string;
  technicalArtifactTitle: string;
  technicalArtifact: string;
  impactedAssets: string[];
  questions: DecisionQuestion[];
}

export type GapCategory = 'Tecnologia' | 'Processo' | 'Pessoas & Comunicação' | 'LGPD & Regulatório' | 'OT / SCADA';

export interface IdentifiedGap {
  id: string;
  title: string;
  category: GapCategory;
  severity: 'Crítico' | 'Alto' | 'Médio';
  source: string;
  description: string;
  impact: string;
  recommendation: string;
  status: 'Aberto' | 'Mitigado';
}

export type ActionPriority = 'P0' | 'P1' | 'P2' | 'P3';

export interface ActionItem {
  id: string;
  priority: ActionPriority;
  horizon: string;
  title: string;
  category: GapCategory;
  owner: string;
  deliverable: string;
  kpi: string;
  status: 'Pendente' | 'Em Andamento' | 'Concluído';
}

export interface TabletopState {
  checkedPhaseActions: Record<string, boolean>;
  testedPlaybookSteps: Record<string, boolean>;
  selectedDecisions: Record<string, string>;
  injectionNotes: Record<string, string>;
  completedInjections: Record<string, boolean>;
  customGaps: IdentifiedGap[];
  gapStatuses: Record<string, 'Aberto' | 'Mitigado'>;
  actionStatuses: Record<string, 'Pendente' | 'Em Andamento' | 'Concluído'>;
  customActions: ActionItem[];
  exerciseMeta: {
    organization: string;
    exerciseName: string;
    facilitator: string;
    dateLabel: string;
  };
}
