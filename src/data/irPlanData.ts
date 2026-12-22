import {
  CommunicationStakeholder,
  EscalationTier,
  IRPhase,
  RaciRole,
  RaciRow,
} from '../types/ir';

export const SCENARIO_CONTEXT = {
  organization: 'Grupo Meridional Energia & Infraestrutura S.A.',
  sector: 'Geração/Transmissão de Energia e Saneamento Industrial (Infraestrutura Crítica)',
  environment: 'Ambiente Híbrido: TI Corporativo (AD/Entra ID, ERP, Faturamento) + DMZ Industrial (Purdue Nível 3.5) + Rede OT/SCADA (Subestações e Plantas)',
  exerciseCode: 'TTX-MERIDIONAL-2026',
  complianceFrameworks: ['NIST SP 800-61r3', 'ISO/IEC 27035', 'IEC 62443', 'LGPD Art. 48 (ANPD)', 'ONS / Rotina Cibernética'],
};

export const IR_PHASES: IRPhase[] = [
  {
    id: 'preparacao',
    number: '01',
    title: 'Preparação',
    subtitle: 'Prontidão técnica TI/OT, backups imutáveis e autoridade pré-aprovada',
    slaTarget: 'Contínuo (Ciclo Trimestral)',
    objective:
      'Garantir visibilidade unificada (EDR/SIEM/NDR OT), segmentação rígida entre TI corporativo e plantas críticas, cópias de recuperação offline/imutáveis e cadeias de decisão pré-autorizadas para isolamento emergencial.',
    entryCriteria: [
      'Inventário atualizado de ativos críticos TI e OT (Níveis 0–4 do modelo Purdue).',
      'Contatos 24x7 validados de CSIRT, Engenharia OT, DPO, Jurídico e Provedor Forense.',
    ],
    exitCriteria: [
      'Testes trimestrais de restauração em sandbox concluídos com RTO/RPO validados.',
      'Jump-hosts e contas break-glass armazenados em cofre PAM com MFA resistente a phishing (FIDO2).',
    ],
    keyActions: [
      {
        id: 'prep-1',
        domain: 'OT',
        title: 'Validar Kill-Switch da DMZ Industrial (Nível 3.5)',
        detail:
          'Documentar procedimento físico e lógico de desconexão da fronteira TI-OT sem interromper a operação autônoma local de CLPs e relés de proteção.',
      },
      {
        id: 'prep-2',
        domain: 'TI',
        title: 'Imutabilidade e Isolamento de Backups (Regra 3-2-1-1-0)',
        detail:
          'Separar credenciais do plano de backup do Active Directory corporativo e manter repositório Object Lock / air-gapped para Active Directory, ERP e Historiador OT.',
      },
      {
        id: 'prep-3',
        domain: 'Governança',
        title: 'Retainer Forense, Kit Out-of-Band e Procurações ANPD',
        detail:
          'Manter canal de crise criptografado fora da infraestrutura corporativa (Signal/Teams tenant isolado) e minutas pré-aprovadas para comunicação regulatória.',
      },
    ],
    forensicGuardrails: [
      'Habilitar auditoria avançada do AD (Event IDs 4662, 4768, 4769, 4776, 4624/4625) com retenção mínima de 180 dias em SIEM externo.',
      'Manter imagens Golden Image validadas offline para reconstrução rápida de Controladores de Domínio e servidores HMIs.',
    ],
  },
  {
    id: 'deteccao',
    number: '02',
    title: 'Detecção e Análise',
    subtitle: 'Triagem de IOCs, correlação de identidade e verificação de escopo TI/OT',
    slaTarget: 'MTTD Meta ≤ 15 min (Crítico)',
    objective:
      'Confirmar rapidamente a veracidade do incidente, determinar o vetor de entrada inicial, identificar comprometimento de identidade privilegiada ou exfiltração e classificar a severidade sem destruir evidências voláteis.',
    entryCriteria: [
      'Alerta de alta fidelidade em EDR, SIEM, NDR passivo OT ou relato operacional anômalo.',
    ],
    exitCriteria: [
      'Severidade declarada (SEV-1 a SEV-4), Comandante de Incidentes designado e escopo inicial TI vs. OT mapeado.',
      'Linha do tempo preliminar (Paciente Zero, contas comprometidas e fluxos de egresso) documentada.',
    ],
    keyActions: [
      {
        id: 'det-1',
        domain: 'TI',
        title: 'Correlacionar Telemetria EDR, AD e Proxy/Firewall de Egress',
        detail:
          'Cruzar execuções suspeitas (PsExec, Rclone, Mimikatz, vssadmin) com logins anômalos, alterações de GPO e picos de tráfego DNS/HTTPS.',
      },
      {
        id: 'det-2',
        domain: 'OT',
        title: 'Inspecionar Telemetria Passiva da DMZ e Historiador OT',
        detail:
          'Verificar sessões RDP/SSH ativas originadas da TI para o Nível 3/3.5 sem reiniciar equipamentos de campo ou rodar scanners ativos na rede OT.',
      },
      {
        id: 'det-3',
        domain: 'Governança',
        title: 'Acionar Sala de Crise e Classificar Risco LGPD',
        detail:
          'Avaliar imediatamente se sistemas com dados pessoais de clientes, colaboradores ou contratos regulatórios estão sob risco de acesso ou exfiltração.',
      },
    ],
    forensicGuardrails: [
      'Proibido desligar ou formatar servidores comprometidos antes da coleta de dump de memória RAM e snapshot forense isolado.',
      'Registrar hash SHA-256 de todas as amostras de binários, notas de resgate e logs coletados com carimbo de data/hora UTC.',
    ],
  },
  {
    id: 'contencao',
    number: '03',
    title: 'Contenção',
    subtitle: 'Isolamento cirúrgico TI, proteção imediata do perímetro OT e bloqueio de C2',
    slaTarget: 'Contenção Inicial ≤ 30 min',
    objective:
      'Interromper a propagação lateral do ransomware e o vazamento ativo de dados, priorizando a integridade física e operacional da infraestrutura crítica (modo ilha seguro em OT).',
    entryCriteria: [
      'Confirmação de atividade maliciosa ativa, abuso de credencial privilegiada ou criptografia em curso.',
    ],
    exitCriteria: [
      'Fronteira TI-OT logicamente isolada na DMZ Industrial; hosts infectados em quarentena de rede; canais C2 bloqueados.',
      'Contas comprometidas e tokens ativos revogados sem bloquear contas operacionais de segurança de planta (break-glass OT).',
    ],
    keyActions: [
      {
        id: 'cont-1',
        domain: 'OT',
        title: 'Executar Isolamento Controlado na DMZ Industrial (Modo Ilha OT)',
        detail:
          'Bloquear todo tráfego bidirecional entre TI (Nível 4) e OT (Nível 3), mantendo plantas em operação autônoma segura com supervisão local.',
      },
      {
        id: 'cont-2',
        domain: 'TI',
        title: 'Quarentena em Massa via EDR e Bloqueio de Movimentação Lateral',
        detail:
          'Isolar endpoints/servidores afetados, bloquear SMB/WinRM/WMI inter-VLAN temporariamente e desativar VPNs corporativas suspeitas.',
      },
      {
        id: 'cont-3',
        domain: 'TI',
        title: 'Neutralizar Egress Não Autorizado e Conter Identidades',
        detail:
          'Aplicar sinkhole/bloqueio em IPs e domínios de C2/exfiltração no firewall de borda e revogar sessões Entra ID/AD das contas suspeitas.',
      },
    ],
    forensicGuardrails: [
      'Nunca revogar certificados ou alterar senhas de contas de serviço SCADA/PLC locais antes de validar redundância local com a Engenharia OT.',
      'Manter snapshots pré-contenção em storage isolado para análise da cadeia de ataque (root cause).',
    ],
  },
  {
    id: 'erradicacao',
    number: '04',
    title: 'Erradicação',
    subtitle: 'Remoção de persistência, dupla rotação KRBTGT e reconstrução limpa',
    slaTarget: 'Conforme Criticidade de Camada (12h–36h)',
    objective:
      'Eliminar completamente o adversário, backdoors, tarefas agendadas, contas ocultas e artefatos maliciosos em TI e na DMZ OT antes de qualquer reconexão.',
    entryCriteria: [
      'Contenção estabilizada, causa raiz identificada e IOCs consolidados pela equipe forense.',
    ],
    exitCriteria: [
      'Dupla rotação do hash KRBTGT concluída (intervalo mínimo respeitado), artefatos removidos e ambientes reconstruídos a partir de imagens limpas.',
      'Varredura de persistência negativa em 100% dos servidores Tier-0 e DMZ OT.',
    ],
    keyActions: [
      {
        id: 'err-1',
        domain: 'TI',
        title: 'Dupla Rotação de KRBTGT e Redefinição Geral de Privilégios',
        detail:
          'Executar reset duplo da conta KRBTGT com intervalo controlado, invalidando Golden Tickets, e rotacionar senhas de contas de serviço e certificados internos.',
      },
      {
        id: 'err-2',
        domain: 'TI',
        title: 'Reconstrução (Rebuild) de Servidores Críticos e GPOs',
        detail:
          'Reinstalar servidores criptografados ou com persistência suspeita a partir de imagens douradas validadas; auditar GPOs, WMI subscriptions e tarefas agendadas.',
      },
      {
        id: 'err-3',
        domain: 'OT',
        title: 'Saneamento e Verificação Forense da DMZ Industrial e Historiadores',
        detail:
          'Validar integridade de firmware/configurações em jump-hosts e servidores Nível 3 com ferramentas offline aprovadas pelo fabricante OT.',
      },
    ],
    forensicGuardrails: [
      'Proibido apenas "descriptografar e subir" máquina comprometida sem reconstrução ou validação forense integral.',
      'Exigir assinatura formal do CSIRT Lead + Engenheiro OT antes de liberar cada zona para recuperação.',
    ],
  },
  {
    id: 'recuperacao',
    number: '05',
    title: 'Recuperação',
    subtitle: 'Restauração em ondas por criticidade (Tier-0 a Tier-2) e monitoramento intensivo',
    slaTarget: 'RTO Crítico ≤ 24h–36h',
    objective:
      'Restaurar serviços corporativos e a telemetria TI-OT em ordem segura de dependência, validando integridade dos backups imutáveis e mantendo vigilância redobrada contra reinfecção.',
    entryCriteria: [
      'Causa raiz erradicada, identidade Tier-0 reconstruída/sanitizada e backups validados em ambiente de quarentena.',
    ],
    exitCriteria: [
      'Serviços essenciais operando normalmente, telemetria OT restaurada sob novas regras zero-trust e hipervigilância de 14 dias concluída.',
    ],
    keyActions: [
      {
        id: 'rec-1',
        domain: 'TI',
        title: 'Restauração em Sandbox e Promoção por Ondas (Tier-0 -> ERP)',
        detail:
          'Restaurar Active Directory/DNS/PKI primeiro, validar integridade com varredura offline de IOCs e então restaurar ERP, faturamento e serviços de suporte.',
      },
      {
        id: 'rec-2',
        domain: 'OT',
        title: 'Reconexão Gradual da Fronteira TI-OT com MFA e Unidirecionalidade',
        detail:
          'Reativar coleta de telemetria via Data Diode / gateway unidirecional ou regras estritas por lista de permissão com MFA hardware obrigatório.',
      },
      {
        id: 'rec-3',
        domain: 'Governança',
        title: 'Validação Operacional e Desmobilização Gradual da Sala de Crise',
        detail:
          'Confirmar SLAs de negócio com operações, atualizar partes interessadas e transicionar para rotina de monitoramento reforçado.',
      },
    ],
    forensicGuardrails: [
      'Monitorar continuamente logs de autenticação e tráfego lateral por no mínimo 30 dias pós-incidente para detectar reentrada por backdoors dormentes.',
    ],
  },
  {
    id: 'licoes',
    number: '06',
    title: 'Lições Aprendidas',
    subtitle: 'Post-mortem sem culpabilização, atualização de controles e relatório executivo',
    slaTarget: 'Até 10 dias úteis pós-incidente',
    objective:
      'Converter as descobertas do incidente ou exercício tabletop em melhorias mensuráveis de arquitetura, playbooks, capacitação e conformidade regulatória.',
    entryCriteria: [
      'Operação normalizada e cronologia consolidada dos eventos e decisões tomadas.',
    ],
    exitCriteria: [
      'Relatório pós-incidente aprovado pelo Comitê Executivo e plano de ação priorizado (P0–P3) com responsáveis e prazos definidos.',
    ],
    keyActions: [
      {
        id: 'lic-1',
        domain: 'Governança',
        title: 'Reunião de Post-Mortem Blameless (TI, OT, Jurídico e Diretoria)',
        detail:
          'Revisar linha do tempo real vs. SLAs planejados, gargalos de decisão, eficácia da comunicação externa e precisão dos playbooks.',
      },
      {
        id: 'lic-2',
        domain: 'TI',
        title: 'Atualizar Regras de Detecção SIEM/EDR e Hardening de Identidade',
        detail:
          'Transformar TTPs observadas (DCSync, Rclone, abuso de jump-host) em alertas automatizados de bloqueio preventivo.',
      },
      {
        id: 'lic-3',
        domain: 'Governança',
        title: 'Acompanhar Fechamento de Gaps e Novo Ciclo de Tabletop',
        detail:
          'Rastrear implementação das ações P0/P1 em 30–60 dias e agendar exercício de revalidação em 6 meses.',
      },
    ],
    forensicGuardrails: [
      'Preservar pacote probatório completo pelo prazo legal aplicável para eventual auditoria da ANPD, agência setorial ou seguradora cibernética.',
    ],
  },
];

export const RACI_ROLES: RaciRole[] = [
  { id: 'ic', title: 'Líder de IR / Comandante de Incidentes', shortTitle: 'Líder IR', department: 'CSIRT' },
  { id: 'ciso', title: 'CISO / Diretor de Segurança', shortTitle: 'CISO', department: 'Segurança' },
  { id: 'soc', title: 'Analista SOC N2/N3 & Forense', shortTitle: 'SOC / DFIR', department: 'CSIRT' },
  { id: 'ot', title: 'Engenheiro de Infraestrutura & OT/SCADA', shortTitle: 'Infra / OT', department: 'Operações' },
  { id: 'dpo', title: 'DPO / Encarregado LGPD', shortTitle: 'DPO', department: 'Privacidade' },
  { id: 'legal', title: 'Jurídico & Compliance Regulatório', shortTitle: 'Jurídico', department: 'Legal' },
  { id: 'exec', title: 'CEO / Diretoria Executiva', shortTitle: 'Diretoria', department: 'Executivo' },
  { id: 'comms', title: 'Comunicação Corporativa / PR', shortTitle: 'Comunicação', department: 'PR' },
];

export const RACI_MATRIX: RaciRow[] = [
  {
    id: 'raci-1',
    phase: 'Preparação',
    activity: 'Manter playbooks, exercícios tabletop e inventário crítico TI/OT',
    assignments: { ic: 'R', ciso: 'A', soc: 'C', ot: 'C', dpo: 'C', legal: 'I', exec: 'I', comms: 'I' },
  },
  {
    id: 'raci-2',
    phase: 'Detecção',
    activity: 'Triagem de alertas, coleta forense volátil e declaração de severidade',
    assignments: { ic: 'A', ciso: 'I', soc: 'R', ot: 'C', dpo: 'I', legal: 'I', exec: 'I', comms: 'I' },
  },
  {
    id: 'raci-3',
    phase: 'Contenção',
    activity: 'Isolamento de endpoints TI, revogação de contas e bloqueio de C2',
    assignments: { ic: 'A', ciso: 'I', soc: 'R', ot: 'C', dpo: 'I', legal: 'I', exec: 'I', comms: 'I' },
  },
  {
    id: 'raci-4',
    phase: 'Contenção',
    activity: 'Desconexão segura da DMZ Industrial (Modo Ilha OT/SCADA)',
    assignments: { ic: 'C', ciso: 'A', soc: 'I', ot: 'R', dpo: 'I', legal: 'I', exec: 'I', comms: 'I' },
  },
  {
    id: 'raci-5',
    phase: 'Erradicação',
    activity: 'Dupla rotação KRBTGT, rebuild de ativos Tier-0 e remoção de persistência',
    assignments: { ic: 'A', ciso: 'I', soc: 'R', ot: 'R', dpo: 'I', legal: 'I', exec: 'I', comms: 'I' },
  },
  {
    id: 'raci-6',
    phase: 'Recuperação',
    activity: 'Validação de backups imutáveis e restauração em ondas TI/OT',
    assignments: { ic: 'A', ciso: 'I', soc: 'C', ot: 'R', dpo: 'I', legal: 'I', exec: 'I', comms: 'I' },
  },
  {
    id: 'raci-7',
    phase: 'Comunicação',
    activity: 'Decisão estratégica sobre extorsão/resgate e continuidade operacional',
    assignments: { ic: 'C', ciso: 'R', soc: 'I', ot: 'C', dpo: 'C', legal: 'C', exec: 'A', comms: 'I' },
  },
  {
    id: 'raci-8',
    phase: 'Comunicação',
    activity: 'Notificação à ANPD e titulares afetados (LGPD Art. 48)',
    assignments: { ic: 'C', ciso: 'C', soc: 'C', ot: 'I', dpo: 'R', legal: 'A', exec: 'I', comms: 'C' },
  },
  {
    id: 'raci-9',
    phase: 'Comunicação',
    activity: 'Comunicado a clientes B2B, imprensa e agências reguladoras setoriais',
    assignments: { ic: 'C', ciso: 'C', soc: 'I', ot: 'C', dpo: 'C', legal: 'A', exec: 'A', comms: 'R' },
  },
  {
    id: 'raci-10',
    phase: 'Lições Aprendidas',
    activity: 'Relatório pós-incidente e plano de ação corretivo P0–P3',
    assignments: { ic: 'R', ciso: 'A', soc: 'C', ot: 'C', dpo: 'C', legal: 'C', exec: 'I', comms: 'I' },
  },
];

export const ESCALATION_TIERS: EscalationTier[] = [
  {
    level: 'SEV-1',
    label: 'Crítico — Risco Sistêmico ou OT',
    criteria:
      'Ransomware ativo em ambiente corporativo, comprometimento Tier-0 (AD/Entra ID), exfiltração confirmada de dados sensíveis ou risco à rede OT/SCADA.',
    otImpact: 'Acionamento imediato do modo ilha OT e isolamento da DMZ Industrial.',
    acknowledgeSla: '10 min',
    warRoomSla: '20 min',
    escalateTo: ['Líder de IR', 'CISO', 'Diretor de Operações OT', 'CEO / Diretoria', 'DPO & Jurídico'],
  },
  {
    level: 'SEV-2',
    label: 'Alto — Contenção Urgente',
    criteria:
      'Comprometimento confirmado de conta privilegiada sem evidência de propagação em massa ou tentativa de movimento lateral bloqueada na DMZ OT.',
    otImpact: 'Auditoria preventiva da DMZ OT sem interrupção de telemetria produtiva.',
    acknowledgeSla: '20 min',
    warRoomSla: '45 min',
    escalateTo: ['Líder de IR', 'CISO', 'Coordenação Infra/OT', 'DPO (se envolver dados)'],
  },
  {
    level: 'SEV-3',
    label: 'Médio — Incidente Localizado',
    criteria:
      'Infecção isolada em estação de trabalho sem escalação de privilégio e sem acesso a repositórios críticos.',
    otImpact: 'Sem impacto em ambiente OT ou serviços essenciais.',
    acknowledgeSla: '60 min',
    warRoomSla: '4 horas (se escalar)',
    escalateTo: ['Analista SOC N2/N3', 'Líder de IR (resumo diário)'],
  },
  {
    level: 'SEV-4',
    label: 'Baixo — Evento de Baixo Risco',
    criteria:
      'Tentativa bloqueada automaticamente por EDR/Firewall ou violação menor de política sem execução de código malicioso.',
    otImpact: 'Nenhum.',
    acknowledgeSla: '4 horas',
    warRoomSla: 'Não aplicável',
    escalateTo: ['Fila padrão SOC N1/N2'],
  },
];

export const COMMUNICATION_MATRIX: CommunicationStakeholder[] = [
  {
    id: 'comm-interno',
    audience: 'Interno',
    targetGroup: 'Comitê de Crise, Diretoria Executiva, Operadores OT e Colaboradores',
    triggerCondition: 'Declaração de incidente SEV-1 ou impacto operacional em sistemas corporativos/VPN.',
    legalOrContractSla: 'Comitê em até 20 min · Colaboradores em até 2 horas (via canal out-of-band)',
    primaryChannel: 'Bridge de Crise Out-of-Band (Signal / Tenant Isolado) + Intranet/SMS corporativo',
    owner: 'Líder de IR (técnico) & Comunicação Interna',
    approver: 'CISO & CEO',
    mandatoryElements: [
      'O que está afetado e o que permanece seguro (especialmente operação física OT).',
      'Instruções claras aos colaboradores (não desligar estações, não usar credenciais em links externos, não comentar em redes sociais).',
      'Horário da próxima atualização oficial (cadência fixa a cada 2h na fase aguda).',
    ],
    templateTitle: 'Aviso Interno de Contingência Operacional',
    templateBody: `Assunto: [COMUNICADO DE CRISE] Ativação de Contingência em Sistemas Corporativos

Prezados colaboradores,

Identificamos uma instabilidade de segurança cibernética afetando parcialmente nossos sistemas corporativos de TI. Nossa equipe de resposta a incidentes já está atuando em conjunto com especialistas externos para conter o evento de forma segura.

Importante sobre nossas plantas e subestações: As operações críticas de campo seguem em funcionamento seguro e isolado, sem risco à integridade física das instalações.

Orientações imediatas:
1. Não reinicie ou formate seu computador corporativo caso note lentidão ou mensagens incomuns; desconecte-o da rede/Wi-Fi e contate o Service Desk de Crise pelo telefone alternativo [RAMAL/NÚMERO OUT-OF-BAND].
2. Não utilize e-mail ou mensageiros pessoais para transferir arquivos corporativos.
3. Todas as demandas externas ou de imprensa devem ser direcionadas exclusivamente à Comunicação Corporativa.

Próxima atualização oficial prevista para: [HORÁRIO].
Comitê de Gestão de Crises — Grupo Meridional`,
  },
  {
    id: 'comm-anpd',
    audience: 'ANPD / LGPD',
    targetGroup: 'Autoridade Nacional de Proteção de Dados (ANPD) e Titulares Afetados',
    triggerCondition:
      'Incidente envolvendo dados pessoais com potencial de acarretar risco ou dano relevante aos titulares (ex.: exfiltração ou indisponibilidade prolongada de base de clientes/RH — Resolução CD/ANPD nº 15/2024).',
    legalOrContractSla: '3 dias úteis a partir do conhecimento do incidente envolvendo dados pessoais (comunicação preliminar ou completa)',
    primaryChannel: 'Sistema Eletrônico SEI / Formulário Oficial de Comunicação de Incidentes da ANPD',
    owner: 'DPO / Encarregado pelo Tratamento de Dados',
    approver: 'Jurídico & CISO',
    mandatoryElements: [
      'Descrição da natureza dos dados pessoais afetados e categorias/quantidade estimada de titulares.',
      'Medidas técnicas e de segurança utilizadas para proteção (criptografia, segmentação) e ações de mitigação já adotadas.',
      'Justificativa fundamentada caso a comunicação inicial seja preliminar (complementação em até 20 dias úteis).',
      'Comunicação direta e acessível aos titulares afetados quando configurado risco relevante.',
    ],
    templateTitle: 'Minuta Preliminar — Notificação ANPD (Art. 48 LGPD / Res. 15)',
    templateBody: `COMUNICAÇÃO DE INCIDENTE DE SEGURANÇA COM DADOS PESSOAIS (PRELIMINAR)
Base Legal: Art. 48 da Lei nº 13.709/2018 (LGPD) e Resolução CD/ANPD nº 15/2024

1. Controlador: Grupo Meridional Energia & Infraestrutura S.A. | Encarregado (DPO): [NOME / CONTATO]
2. Data/Hora do Conhecimento do Incidente: [DD/MM/AAAA HH:MM UTC-3]
3. Natureza do Incidente: Acesso não autorizado com indícios de exfiltração e tentativa de indisponibilidade via ransomware em ambiente corporativo de TI. (Ambiente operacional OT isolado preventivamente).
4. Categorias de Dados e Titulares Sob Apuração: Dados cadastrais e contratuais de clientes residenciais/corporativos e registros administrativos de colaboradores. Quantitativo exato em levantamento forense.
5. Medidas de Contenção Imediatas Aplicadas:
   - Isolamento de rede dos servidores corporativos afetados e bloqueio de canais de egresso;
   - Revogação de credenciais e sessões privilegiadas;
   - Acionamento de perícia forense independente e preservação de evidências;
   - Verificação e restauração a partir de cópias de segurança imutáveis.
6. Complementação: Relatório detalhado com inventário definitivo de titulares e recomendações de proteção será protocolado dentro do prazo legal de 20 dias úteis.`,
  },
  {
    id: 'comm-clientes',
    audience: 'Clientes',
    targetGroup: 'Clientes Corporativos B2B, Concessionárias Parceiras e Fornecedores Conectados',
    triggerCondition:
      'Indisponibilidade de portais/faturamento superior a 4h, necessidade de suspensão de VPNs B2B ou confirmação de exposição de dados contratuais.',
    legalOrContractSla: 'Conforme SLA contratual (tipicamente 4h a 24h após confirmação de impacto B2B)',
    primaryChannel: 'E-mail oficial assinado (domínio secundário de contingência se necessário) + Gerentes de Conta',
    owner: 'Diretoria Comercial & Comunicação',
    approver: 'Jurídico & CEO',
    mandatoryElements: [
      'Transparência factual sem especulação técnica ou promessas de prazo não validadas.',
      'Suspensão preventiva de integrações/VPNs compartilhadas e lista de IOCs para proteção mútua.',
      'Canal dedicado de suporte operacional durante a contingência.',
    ],
    templateTitle: 'Comunicado Oficial a Clientes e Parceiros B2B',
    templateBody: `Prezado(a) Parceiro(a),

Informamos que o Grupo Meridional identificou um incidente de segurança cibernética em parte de sua infraestrutura corporativa de TI. Por precaução e em conformidade com nossos protocolos de segurança, suspendemos temporariamente as conexões VPN e integrações de API entre nossos ambientes corporativos.

Ressaltamos que nossas unidades de geração, transmissão e saneamento operam normalmente em regime isolado, assegurando a continuidade integral do fornecimento físico contratado.

Ações recomendadas à sua equipe de segurança:
- Manter os túneis de integração pausados até nossa confirmação oficial de saneamento;
- Bloquear preventivamente os indicadores técnicos que serão compartilhados pelo nosso CSIRT via canal seguro;
- Em caso de demandas operacionais urgentes, utilizar o canal de contingência: [CANAL SEGURO].

Manteremos sua organização atualizada a cada nova etapa concluída.
Atenciosamente, Diretoria de Operações e Segurança — Grupo Meridional`,
  },
  {
    id: 'comm-imprensa',
    audience: 'Imprensa',
    targetGroup: 'Veículos de Imprensa, Mídia Especializada e Opinião Pública',
    triggerCondition:
      'Vazamento público em portal de extorsão na dark web, questionamento direto de jornalistas ou impacto visível a serviços públicos.',
    legalOrContractSla: 'Resposta inicial (holding statement) em até 2 horas após contato da mídia',
    primaryChannel: 'Nota Oficial da Assessoria de Imprensa (Porta-voz único treinado)',
    owner: 'Comunicação Corporativa / PR',
    approver: 'CEO & Jurídico',
    mandatoryElements: [
      'Confirmação objetiva do incidente e das ações imediatas com especialistas.',
      'Enfase clara na continuidade e segurança física da infraestrutura crítica.',
      'Não confirmar valores de resgate, não negociar em público e não divulgar detalhes investigativos.',
    ],
    templateTitle: 'Nota Oficial à Imprensa (Holding Statement)',
    templateBody: `NOTA OFICIAL À IMPRENSA

O Grupo Meridional informa que identificou um incidente cibernético em parte de seus sistemas administrativos de tecnologia da informação. Assim que a anomalia foi detectada, nossos protocolos de resposta e contingência foram acionados imediatamente, com o isolamento preventivo dos ambientes afetados e o apoio de especialistas externos em segurança cibernética.

Reforçamos que nossas operações essenciais e a infraestrutura crítica de campo não foram comprometidas e seguem operando com segurança e regularidade.

O incidente está sendo rigorosamente investigado, e todas as autoridades competentes estão sendo devidamente comunicadas conforme a legislação aplicável. Nossa prioridade absoluta é a segurança operacional, a proteção das informações e a transparência com nossos clientes e parceiros.

Assessoria de Comunicação — Grupo Meridional`,
  },
  {
    id: 'comm-setorial',
    audience: 'Setorial / CERT',
    targetGroup: 'CTIR Gov / CERT.br / Agência Reguladora Setorial (ANEEL / ONS)',
    triggerCondition:
      'Incidente SEV-1 envolvendo infraestrutura crítica com potencial de risco à rede interligada ou compartilhamento de TTPs contra o setor.',
    legalOrContractSla: 'Notificação inicial em até 2h–6h conforme rotina regulatória setorial',
    primaryChannel: 'Canal Seguro TLP:AMBER / Portal Regulatório Setorial',
    owner: 'CISO & Diretoria de Operações OT',
    approver: 'CEO & Jurídico',
    mandatoryElements: [
      'Classificação TLP (Traffic Light Protocol) explícita.',
      'Estado da fronteira TI-OT e confirmação de estabilidade operativa da planta/subestação.',
      'IOCs sanitizados (hashes, IPs, domínios) para alerta preventivo a outras concessionárias.',
    ],
    templateTitle: 'Informe Técnico TLP:AMBER — Autoridade Setorial / CTIR',
    templateBody: `CLASSIFICAÇÃO: TLP:AMBER+STRICT
PARA: Equipe de Coordenação Cibernética Setorial / CTIR Gov

Informamos ocorrência de incidente de segurança SEV-1 (Ransomware + Comprometimento de Identidade AD) restrito, até o momento, ao segmento corporativo de TI e jump-host de DMZ Industrial.

Estado Operacional OT/SCADA: Fronteira Nível 3.5 desconectada preventivamente; subestações e plantas operam em modo ilhado estável, sem alteração de parâmetros operativos ou perda de controle físico.

IOCs preliminares para bloqueio preventivo setorial seguem em anexo criptografado. Atualizações técnicas serão enviadas a cada 4 horas.`,
  },
];
