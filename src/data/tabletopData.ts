import { ActionItem, IdentifiedGap, TabletopInjection } from '../types/ir';

export const METRIC_BASELINES = {
  mttdBaselineMin: 42,
  mttdTargetMin: 15,
  mttrContainmentBaselineMin: 95,
  mttrContainmentTargetMin: 30,
  mttrFullRecoveryBaselineHours: 48,
  mttrFullRecoveryTargetHours: 24,
  totalPlaybooks: 3,
};

export const TABLETOP_INJECTIONS: TabletopInjection[] = [
  {
    id: 'inj-1',
    index: 1,
    timestamp: 'T+00:00 (06:15 BRT)',
    title: 'Anomalia no Jump-Host da DMZ Industrial',
    phaseTag: 'Detecção Inicial',
    relatedPlaybook: 'pb-identity',
    briefing:
      'O SIEM/EDR dispara alerta de média-alta severidade: uma conta de suporte de TI realizou logon via RDP fora do horário comercial no servidor jump-host da DMZ Industrial (Purdue Nível 3.5), seguido pela tentativa de execução de um script PowerShell codificado em Base64.',
    technicalArtifactTitle: 'Telemetria EDR / SIEM — Evento #48921',
    technicalArtifact: `[2026-12-18 06:14:09 UTC-3] Host: JMP-DMZ-OT01 (10.35.4.12)
User: CORP\\svc_manut_ti (Origem: VPN-GW-02 / IP 187.44.x.x - Geolocation mismatch)
Process: powershell.exe -NoP -NonI -W Hidden -EncodedCommand JABjAGwAaQBlAG4AdAA...
EDR Status: Script bloqueado parcialmente, porém sessão RDP permanece ativa.`,
    impactedAssets: ['JMP-DMZ-OT01 (DMZ Industrial)', 'Gateway VPN Corporativo', 'Conta svc_manut_ti'],
    questions: [
      {
        id: 'q-1-1',
        prompt: 'Qual a ação imediata do SOC / Líder de IR diante do alerta na fronteira DMZ Industrial?',
        targetRole: 'Líder de IR & SOC N2/N3',
        options: [
          {
            id: 'q-1-1-a',
            label: 'Isolar JMP-DMZ-OT01 via EDR, encerrar sessão VPN, revogar sessões da conta svc_manut_ti e acionar Engenharia OT para checagem passiva',
            rationale: 'Contém o acesso na fronteira crítica sem aguardar agravamento e preserva a evidência volátil.',
            rating: 'optimal',
            mttdDeltaMin: -8,
            mttrDeltaMin: -18,
            feedback:
              'Decisão exemplar. O isolamento rápido do jump-host impede pivoteamento para o Nível 3 OT e inicia o PB-02 (Identidade) mantendo evidências intactas.',
          },
          {
            id: 'q-1-1-b',
            label: 'Apenas resetar a senha da conta svc_manut_ti no AD e abrir chamado padrão para o time de infraestrutura investigar às 08h00',
            rationale: 'Evita alarme falso fora do horário comercial.',
            rating: 'suboptimal',
            mttdDeltaMin: 18,
            mttrDeltaMin: 45,
            feedback:
              'Risco severo. Resetar apenas a senha não encerra sessões/tokens ativos e adiar a triagem em jump-host OT dá janela livre de quase 2h para escalação.',
            generatedGap: {
              title: 'Ausência de critério de escalonamento imediato 24x7 para alertas em DMZ OT',
              category: 'Processo',
              severity: 'Crítico',
              recommendation: 'Qualquer alerta anômalo envolvendo ativos da DMZ Industrial (Nível 3.5) deve escalar automaticamente para SEV-2/SEV-1 em 10 minutos.',
            },
          },
          {
            id: 'q-1-1-c',
            label: 'Reiniciar o servidor JMP-DMZ-OT01 imediatamente pelo hypervisor para derrubar a sessão',
            rationale: 'Derruba o acesso rapidamente.',
            rating: 'acceptable',
            mttdDeltaMin: 2,
            mttrDeltaMin: 10,
            feedback:
              'Corta a sessão, mas destrói evidências em memória RAM (payload em memória) e não revoga a origem da credencial no AD/VPN.',
          },
        ],
      },
    ],
  },
  {
    id: 'inj-2',
    index: 2,
    timestamp: 'T+00:35 (06:50 BRT)',
    title: 'Detecção de DCSync e Escalação Tier-0 no Active Directory',
    phaseTag: 'Análise & Escalação',
    relatedPlaybook: 'pb-identity',
    briefing:
      'Durante a triagem, o SOC identifica que antes de acessar o jump-host, outra conta comprometida do grupo de Backup Admin executou DCSync contra o Controlador de Domínio primário (DC-01) e alterou a política padrão de domínio (Default Domain Policy) para desabilitar o serviço do agente EDR em servidores.',
    technicalArtifactTitle: 'Logs Active Directory — DC-01 (Event ID 4662 & 5136)',
    technicalArtifact: `EventID: 4662 | SubjectUserName: CORP\\adm_bkp02 | AccessMask: 0x100
Properties: {1131f6aa-9c07-11d1-f79f-00c04fc2dcd2} (DS-Replication-Get-Changes)
Properties: {1131f6ad-9c07-11d1-f79f-00c04fc2dcd2} (DS-Replication-Get-Changes-All)
EventID: 5136 | GPO Modified: {31B2F340-016D-11D2-945F-00C04FB984F9} -> Script_Disable_EDR.bat`,
    impactedAssets: ['DC-01 / Active Directory Tier-0', 'GPO Corporativa', 'Conta adm_bkp02'],
    questions: [
      {
        id: 'q-2-1',
        prompt: 'Com o comprometimento do Tier-0 (DCSync + alteração de GPO), qual deve ser a classificação e a estratégia de contenção?',
        targetRole: 'Líder de IR & CISO',
        options: [
          {
            id: 'q-2-1-a',
            label: 'Declarar SEV-1 imediato, acionar Sala de Crise Out-of-Band, reverter GPO, isolar comunicação AD-OT e planejar dupla rotação KRBTGT',
            rationale: 'Reconhece comprometimento total da floresta AD e ativa governança máxima.',
            rating: 'optimal',
            mttdDeltaMin: -5,
            mttrDeltaMin: -15,
            feedback:
              'Correto. Um DCSync bem-sucedido implica que qualquer hash do domínio pode ter sido extraído, incluindo possibilidade de Golden Ticket. Exige SEV-1 e PB-02 completo.',
          },
          {
            id: 'q-2-1-b',
            label: 'Desabilitar apenas a conta adm_bkp02 e aguardar confirmação de impacto antes de acionar a Diretoria e Engenharia OT',
            rationale: 'Evita mobilizar executivos sem ter certeza de ransomware.',
            rating: 'suboptimal',
            mttdDeltaMin: 12,
            mttrDeltaMin: 35,
            feedback:
              'Subestima o comprometimento Tier-0. A alteração da Default Domain Policy para desabilitar EDR é o prelúdio clássico de implantação de ransomware em minutos.',
            generatedGap: {
              title: 'Falta de regra preventiva e bloqueio automático para DCSync e alteração de GPO Tier-0',
              category: 'Tecnologia',
              severity: 'Crítico',
              recommendation: 'Implementar detecção de identidade (MDI/SIEM) com bloqueio automatizado de replicação AD fora de DCs autorizados e monitoramento de integridade de GPOs.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'inj-3',
    index: 3,
    timestamp: 'T+01:20 (07:35 BRT)',
    title: 'Criptografia em Massa na TI Corporativa (.meridlock)',
    phaseTag: 'Contenção Crítica',
    relatedPlaybook: 'pb-ransomware',
    briefing:
      'Os sistemas de ERP, faturamento, servidores de arquivos corporativos e dezenas de estações passam a exibir arquivos criptografados com extensão `.meridlock` e nota `LEIA_MERIDLOCK.txt`. O serviço de atendimento e despacho administrativo para equipes de campo para de responder.',
    technicalArtifactTitle: 'Nota de Resgate & Alerta de Massa — File Server FS-CORP-01',
    technicalArtifact: `File Created: C:\\Shares\\Contratos\\LEIA_MERIDLOCK.txt
Extension Surge: 48,920 files renamed to *.meridlock in 4m12s
Command Observed: vssadmin.exe delete shadows /all /quiet
Ransom Note Excerpt: "MERIDLOCK TEAM — Seus servidores e 180GB de arquivos confidenciais estão sob nosso controle."`,
    impactedAssets: ['ERP Corporativo', 'Servidores de Arquivos (FS-CORP-01/02)', 'Sistema de Faturamento e Despacho'],
    questions: [
      {
        id: 'q-3-1',
        prompt: 'Com criptografia ativa no ambiente corporativo, qual medida deve ter prioridade absoluta neste minuto?',
        targetRole: 'Líder de IR & Engenharia OT',
        options: [
          {
            id: 'q-3-1-a',
            label: 'Executar desconexão física/lógica imediata da fronteira TI–OT (Modo Ilha), bloquear SMB/WinRM inter-VLAN e isolar servidores afetados sem desligar o Paciente Zero',
            rationale: 'Garante a proteção física da infraestrutura crítica em primeiro lugar e contém a propagação lateral.',
            rating: 'optimal',
            mttdDeltaMin: -4,
            mttrDeltaMin: -20,
            feedback:
              'Prioridade perfeita em infraestrutura crítica: proteger a operação física (Modo Ilha OT) antes de tudo, contendo a rede TI e preservando amostra/memória.',
          },
          {
            id: 'q-3-1-b',
            label: 'Desligar todos os switches core do datacenter corporativo e das subestações simultaneamente para parar tudo',
            rationale: 'Garante parada instantânea de qualquer tráfego.',
            rating: 'suboptimal',
            mttdDeltaMin: 0,
            mttrDeltaMin: 40,
            feedback:
              'Perigoso. Desligar switches indistintamente pode interromper telemetria local OT ou canais de proteção e dificultar a administração emergencial fora de banda.',
            generatedGap: {
              title: 'Procedimento de Modo Ilha OT sem chaveamento segregado em alguns switches de distribuição',
              category: 'OT / SCADA',
              severity: 'Alto',
              recommendation: 'Validar procedimentos de corte cirúrgico exclusivos da fronteira Nível 3.5 sem afetar redes locais Níveis 0–3.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'inj-4',
    index: 4,
    timestamp: 'T+02:15 (08:30 BRT)',
    title: 'Suspeita de Alcance ao Historiador OT e Queda Parcial de Telemetria',
    phaseTag: 'Contenção TI/OT',
    relatedPlaybook: 'pb-ransomware',
    briefing:
      'Após o corte na fronteira TI–OT, duas subestações regionais deixam de enviar dados de medição em tempo real para o painel central corporativo. Há dúvida na sala de crise se as subestações foram infectadas pelo ransomware ou se a perda de telemetria é apenas efeito esperado do isolamento da DMZ.',
    technicalArtifactTitle: 'Status Operacional — Centro de Operação do Sistema (COS)',
    technicalArtifact: `[COS-ALERT] Subestação Norte-02 & Sul-04: Perda de polling ICCP/OPC-UA com Historiador Corporativo.
[OT-NDR] Último fluxo visto na DMZ: TCP/1433 (SQL) de JMP-DMZ-OT01 -> HIST-OT-DMZ (bloqueado após corte às 07:38).
[Operador Local Subestação Norte-02 via Rádio]: "Relés, disjuntores e IHM local operando 100% normais; sem telas estranhas."`,
    impactedAssets: ['Historiador OT (Nível 3.5)', 'Telemetria Central COS', 'Subestações Norte-02 e Sul-04'],
    questions: [
      {
        id: 'q-4-1',
        prompt: 'Como validar a segurança do ambiente OT sem comprometer a operação das subestações?',
        targetRole: 'Engenharia OT & Líder de IR',
        options: [
          {
            id: 'q-4-1-a',
            label: 'Manter Modo Ilha, confirmar integridade via operadores locais/rádio e realizar inspeção forense passiva apenas no Historiador da DMZ (Nível 3.5) com ferramentas homologadas offline',
            rationale: 'Evita qualquer impacto em campo e confirma a causa real da perda de telemetria.',
            rating: 'optimal',
            mttdDeltaMin: -3,
            mttrDeltaMin: -12,
            feedback:
              'Excelente disciplina OT. A perda de painel central decorreu do corte seguro da DMZ. Confirmar via canal local preserva a confiabilidade do sistema elétrico.',
          },
          {
            id: 'q-4-1-b',
            label: 'Reabrir temporariamente a VPN corporativa-OT por 15 minutos para o SOC rodar scanner de vulnerabilidade e agente EDR nas IHMs das subestações',
            rationale: 'Permite varredura rápida de IOCs em todas as plantas.',
            rating: 'suboptimal',
            mttdDeltaMin: 5,
            mttrDeltaMin: 50,
            feedback:
              'Erro crítico em OT. Reabrir a ponte durante incidente ativo arrisca propagação direta para a rede de controle e scanners ativos podem travar CLPs/IHMs legadas.',
            generatedGap: {
              title: 'Falta de visibilidade NDR passiva dedicada dentro das subestações regionais',
              category: 'OT / SCADA',
              severity: 'Alto',
              recommendation: 'Implantar coletores passivos de rede OT (SPAN/TAP) com telemetria unidirecional para diagnóstico sem dependência da ponte TI.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'inj-5',
    index: 5,
    timestamp: 'T+04:00 (10:15 BRT)',
    title: 'Evidência de Exfiltração Prévia de 180 GB (Dados Pessoais & Diagramas OT)',
    phaseTag: 'Investigação de Dados',
    relatedPlaybook: 'pb-exfiltration',
    briefing:
      'A análise dos logs do firewall de borda e proxy revela que, nas 48 horas anteriores à criptografia, um servidor de staging corporativo enviou 180 GB criptografados via Rclone para um endpoint externo (MEGA / VPS fora do país). As pastas acessadas incluem cadastros completos de 240 mil clientes (CPF, endereço, faturas), dados de RH e diagramas unifilares de subestações.',
    technicalArtifactTitle: 'Logs Firewall Egress & Auditoria SMB — Staging SRV-STG-04',
    technicalArtifact: `Src: 10.20.14.88 (SRV-STG-04) -> Dst: 66.203.125.x:443 (mega.nz / TLS)
Process: C:\\ProgramData\\update_svc\\rclone.exe copy \\\\FS-CORP-01\\Clientes_PF mega:dump01
Bytes Outbound (48h): 180.4 GB | DLP Alert: Ignored/Disabled via GPO at 06:48`,
    impactedAssets: ['Base de Clientes PF/PJ (240 mil titulares)', 'Dados de RH', 'Diagramas Unifilares OT'],
    questions: [
      {
        id: 'q-5-1',
        prompt: 'Diante da confirmação de exfiltração de dados pessoais de 240 mil titulares, qual ação jurídico-regulatória é obrigatória?',
        targetRole: 'DPO & Jurídico',
        options: [
          {
            id: 'q-5-1-a',
            label: 'Ativar PB-03, preservar logs de egress/staging, iniciar inventário de titulares e preparar comunicação à ANPD dentro do prazo legal de 3 dias úteis (Art. 48 LGPD / Res. 15)',
            rationale: 'Cumpre rigorosamente a Resolução CD/ANPD nº 15/2024 e protege a organização de sanções agravadas.',
            rating: 'optimal',
            mttdDeltaMin: -5,
            mttrDeltaMin: -10,
            feedback:
              'Correto. O prazo de 3 dias úteis começa a contar do conhecimento do incidente envolvendo dados pessoais; a comunicação pode ser preliminar e complementada em até 20 dias úteis.',
          },
          {
            id: 'q-5-1-b',
            label: 'Aguardar 15 dias até concluir toda a perícia forense definitiva antes de envolver o DPO ou iniciar preparação para a ANPD',
            rationale: 'Só notificar quando tiver 100% dos números fechados.',
            rating: 'suboptimal',
            mttdDeltaMin: 10,
            mttrDeltaMin: 20,
            feedback:
              'Violação regulatória grave. Aguardar a perícia completa extrapolaria o prazo de 3 dias úteis da ANPD. A própria norma prevê comunicação preliminar quando a apuração ainda está em curso.',
            generatedGap: {
              title: 'Ausência de bloqueio de ferramentas de exfiltração (Rclone/cloud storage não homologado) e DLP em modo passivo',
              category: 'LGPD & Regulatório',
              severity: 'Crítico',
              recommendation: 'Implantar AppLocker/WDAC bloqueando binários de transferência não autorizados e configurar DLP em modo bloqueio para bases com CPF/dados sensíveis.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'inj-6',
    index: 6,
    timestamp: 'T+08:00 (14:15 BRT)',
    title: 'Extorsão Dupla e Contato da Imprensa Nacional',
    phaseTag: 'Crise & Comunicação',
    relatedPlaybook: 'pb-exfiltration',
    briefing:
      'O grupo MERIDLOCK publica amostra de 2 GB (contratos e telas de diagrama OT) em seu site de vazamento na dark web, exigindo US$ 4,5 milhões em 72h para fornecer o descodificador e "não vazar o restante". Às 14h10, um jornalista de portal econômico liga para a assessoria perguntando se o fornecimento de energia será interrompido.',
    technicalArtifactTitle: 'Inteligência de Ameaças & Solicitação de Imprensa',
    technicalArtifact: `[DarkWeb Leak Site]: "Grupo Meridional — Countdown: 71h58m — Sample posted: 2.1 GB (Contracts & Substation Maps)"
[Press Inquiry - Portal Valor/Economia]: "Recebemos relato de ataque ransomware e vazamento de dados no Grupo Meridional. Há risco de apagão? A empresa pagará resgate?"`,
    impactedAssets: ['Reputação Corporativa', 'Confiança de Mercado / Concessionária', 'Clientes B2B'],
    questions: [
      {
        id: 'q-6-1',
        prompt: 'Como conduzir a resposta à imprensa e a postura diante da extorsão?',
        targetRole: 'Comunicação, CEO & Jurídico',
        options: [
          {
            id: 'q-6-1-a',
            label: 'Publicar Holding Statement factual em até 2h assegurando a continuidade física das operações OT, acionar comunicado B2B e recusar negociação pública ou pagamento sem análise executiva/sanções',
            rationale: 'Controla a narrativa com fatos verificados, tranquiliza o setor elétrico e evita pânico.',
            rating: 'optimal',
            mttdDeltaMin: 0,
            mttrDeltaMin: -8,
            feedback:
              'Postura sólida de crise. Evita "sem comentários" (que gera especulação de apagão) e não promete prazos irreais nem confirma negociação de resgate.',
          },
          {
            id: 'q-6-1-b',
            label: 'Negar publicamente que houve invasão ou vazamento até que o site da dark web saia do ar',
            rationale: 'Tenta proteger a imagem imediata da empresa.',
            rating: 'suboptimal',
            mttdDeltaMin: 0,
            mttrDeltaMin: 25,
            feedback:
              'Estratégia desastrosa. Negar um vazamento cuja amostra já circula com jornalistas destrói a credibilidade perante mídia, clientes, reguladores e ANPD.',
            generatedGap: {
              title: 'Falta de alinhamento prévio entre Porta-Voz, Jurídico e Operações OT para notas de imprensa em crises cibernéticas',
              category: 'Pessoas & Comunicação',
              severity: 'Alto',
              recommendation: 'Realizar media training anual com porta-voz e aprovar previamente minutas de holding statement para cenários TI/OT.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'inj-7',
    index: 7,
    timestamp: 'T+18:00 (00:15 BRT D+1)',
    title: 'Backup Primário Comprometido; Cópia Imutável com RPO 24h',
    phaseTag: 'Erradicação & Recuperação',
    relatedPlaybook: 'pb-ransomware',
    briefing:
      'Ao iniciar a fase de recuperação, a equipe de infraestrutura descobre que o servidor primário de backup (integrado ao AD) teve os snapshots locais deletados pela conta comprometida. Felizmente, o cofre imutável air-gapped (Object Lock) está intacto, porém com último ponto válido de 24h atrás e tempo estimado de restauração completa de 36h.',
    technicalArtifactTitle: 'Diagnóstico de Recuperação — Storage & Cofre Imutável',
    technicalArtifact: `[Primary Backup Appliance BKP-01]: Status: ENCRYPTED / Snapshots purged at 07:32
[Immutable Air-Gapped Vault]: Status: HEALTHY (Integrity Verified SHA-256)
Latest Clean Point: 2026-12-17 03:00 BRT (RPO = 24h) | Estimated Restore Time (Tier-0 + ERP): 36h`,
    impactedAssets: ['Servidor Backup BKP-01', 'Cofre Imutável Offline', 'RPO/RTO do ERP e Faturamento'],
    questions: [
      {
        id: 'q-7-1',
        prompt: 'Qual a ordem técnica correta de erradicação e restauração usando o cofre imutável?',
        targetRole: 'Infraestrutura TI & Líder de IR',
        options: [
          {
            id: 'q-7-1-a',
            label: 'Concluir dupla rotação KRBTGT e reconstrução limpa do Tier-0 primeiro, restaurar sistemas do cofre imutável em VLAN sandbox com validação de IOCs e subir em ondas (AD -> ERP -> Faturamento)',
            rationale: 'Garante que o ambiente restaurado não seja reinfectado no primeiro minuto nem carregue persistência oculta.',
            rating: 'optimal',
            mttdDeltaMin: 0,
            mttrDeltaMin: -15,
            feedback:
              'Sequência correta. Restaurar ERP antes de sanear AD/KRBTGT ou sem passar por sandbox leva frequentemente à re-criptografia na hora da religação.',
          },
          {
            id: 'q-7-1-b',
            label: 'Considerar pagar o resgate para tentar recuperar as últimas 24h de transações do ERP mais rápido que as 36h do backup imutável',
            rationale: 'Busca reduzir a perda de dados de faturamento.',
            rating: 'suboptimal',
            mttdDeltaMin: 0,
            mttrDeltaMin: 30,
            feedback:
              'Armadilha clássica. Descodificadores de ransomware frequentemente corrompem bancos de dados ativos, são mais lentos que restaurar backups limpos e não garantem exclusão dos dados exfiltrados.',
            generatedGap: {
              title: 'Console de backup primário integrado ao Active Directory corporativo permitindo deleção lateral',
              category: 'Tecnologia',
              severity: 'Crítico',
              recommendation: 'Desacoplar integralmente a autenticação dos servidores de backup do AD corporativo, exigindo credenciais locais exclusivas com MFA de hardware.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'inj-8',
    index: 8,
    timestamp: 'T+36:00 (18:15 BRT D+1)',
    title: 'Pressão para Religar Fronteira TI–OT e Prazo Regulatório',
    phaseTag: 'Recuperação & Pós-Crise',
    relatedPlaybook: 'pb-ransomware',
    briefing:
      'Com 70% do ERP restaurado, a diretoria comercial pressiona para religar imediatamente a integração direta entre o Historiador OT e o faturamento corporativo para fechar medições do mês. Contudo, a equipe forense ainda analisa dois servidores na DMZ Industrial e o prazo da notificação à ANPD e à agência setorial exige consolidação formal.',
    technicalArtifactTitle: 'Checklist de Liberação TI–OT & Prazos Legais',
    technicalArtifact: `[DFIR Status]: 2 servidores na DMZ OT ainda pendentes de varredura de persistência (WMI/Scheduled Tasks).
[Regulatory Clock]: Prazo ANPD Art. 48 (3 dias úteis) em curso; Agência Setorial solicita confirmação de estabilidade e plano de remediação.
[Business Request]: Solicitação urgente de reabertura direta da porta TCP/1433 entre ERP e Historiador OT.`,
    impactedAssets: ['Fronteira DMZ Industrial (Nível 3.5)', 'Conformidade ANPD/Setorial', 'Processo de Medição/Faturamento'],
    questions: [
      {
        id: 'q-8-1',
        prompt: 'Qual decisão o Líder de IR deve sustentar diante da pressão para reabrir a fronteira TI–OT?',
        targetRole: 'Líder de IR, CISO & Diretoria',
        options: [
          {
            id: 'q-8-1-a',
            label: 'Manter bloqueio da ponte até assinatura formal de erradicação na DMZ OT; usar exportação manual/unidirecional temporária para medição e protocolar pacote ANPD + relatório setorial dentro do prazo',
            rationale: 'Preserva a integridade da infraestrutura crítica sem paralisar o fechamento comercial e cumpre os prazos legais.',
            rating: 'optimal',
            mttdDeltaMin: 0,
            mttrDeltaMin: -10,
            feedback:
              'Liderança firme. Usar contingência offline/unidirecional atende o negócio sem reexpor o ambiente OT antes do saneamento completo.',
          },
          {
            id: 'q-8-1-b',
            label: 'Liberar temporariamente a porta TCP/1433 entre ERP e Historiador OT hoje e terminar a análise forense da DMZ na próxima semana',
            rationale: 'Atende a urgência financeira imediata da área comercial.',
            rating: 'suboptimal',
            mttdDeltaMin: 0,
            mttrDeltaMin: 45,
            feedback:
              'Risco inaceitável. Reconectar TI–OT antes de erradicar a DMZ é a causa número 1 de reinfecção em infraestruturas críticas.',
            generatedGap: {
              title: 'Ausência de mecanismo Data Diode / transferência unidirecional homologada entre Historiador OT e Faturamento',
              category: 'OT / SCADA',
              severity: 'Alto',
              recommendation: 'Implementar arquitetura unidirecional (Data Diode ou replicação isolada push-only) entre Nível 3.5 e TI corporativo.',
            },
          },
        ],
      },
    ],
  },
];

export const INITIAL_GAPS: IdentifiedGap[] = [
  {
    id: 'gap-base-1',
    title: 'Backup primário compartilhando autenticação com Active Directory corporativo',
    category: 'Tecnologia',
    severity: 'Crítico',
    source: 'Cenário Base (Injeção 07)',
    description: 'Credenciais comprometidas no AD permitiram deleção de snapshots no appliance primário de backup.',
    impact: 'Elevação de RTO para 36h dependência exclusiva do cofre imutável offline.',
    recommendation: 'Desacoplar plano de backup do domínio AD e exigir MFA FIDO2 dedicado para qualquer exclusão ou alteração de retenção.',
    status: 'Aberto',
  },
  {
    id: 'gap-base-2',
    title: 'Ausência de bloqueio preventivo automático para execução de Rclone/ferramentas de exfiltração e DCSync',
    category: 'Tecnologia',
    severity: 'Crítico',
    source: 'Cenário Base (Injeções 02 e 05)',
    description: 'Atacantes executaram DCSync e transferiram 180 GB via Rclone antes do disparo de contenção automatizada.',
    impact: 'Exposição de dados de 240 mil titulares (LGPD Art. 48) e diagramas críticos de subestações.',
    recommendation: 'Implantar WDAC/AppLocker, bloquear categorias de nuvem pessoal no proxy/SWG e configurar detecção de identidade em tempo real.',
    status: 'Aberto',
  },
  {
    id: 'gap-base-3',
    title: 'Falta de fluxo unidirecional (Data Diode) entre Historiador OT e sistema de faturamento',
    category: 'OT / SCADA',
    severity: 'Alto',
    source: 'Cenário Base (Injeções 04 e 08)',
    description: 'Durante o Modo Ilha OT, a ausência de canal unidirecional exigiu exportação manual para medição comercial.',
    impact: 'Pressão executiva prematura para reabertura de portas bidirecionais na DMZ Industrial.',
    recommendation: 'Implantar gateway unidirecional / Data Diode para envio seguro de telemetria de medição da DMZ para a TI.',
    status: 'Aberto',
  },
  {
    id: 'gap-base-4',
    title: 'Necessidade de canal de crise Out-of-Band pré-provisionado para toda a liderança OT e TI',
    category: 'Pessoas & Comunicação',
    severity: 'Alto',
    source: 'Cenário Base (Injeções 02 e 03)',
    description: 'Indisponibilidade do e-mail e Teams corporativo durante ataque AD exige comunicação alternativa imediata.',
    impact: 'Atraso potencial de 20–30 minutos na mobilização inicial da Sala de Crise.',
    recommendation: 'Provisionar grupo criptografado out-of-band com testes trimestrais de acionamento em até 15 minutos.',
    status: 'Aberto',
  },
  {
    id: 'gap-base-5',
    title: 'Automatização do inventário de dados pessoais por repositório para agilizar notificações à ANPD',
    category: 'LGPD & Regulatório',
    severity: 'Médio',
    source: 'Cenário Base (Injeção 05)',
    description: 'Levantamento manual de quais pastas exfiltradas continham CPF/dados sensíveis consome horas críticas dentro da janela de 3 dias úteis.',
    impact: 'Risco de imprecisão na comunicação preliminar à ANPD e atraso na notificação aos titulares.',
    recommendation: 'Mapear e classificar repositórios críticos com ferramenta de Data Discovery & DSPM integrada ao DLP.',
    status: 'Aberto',
  },
];

export const INITIAL_ACTION_PLAN: ActionItem[] = [
  {
    id: 'act-1',
    priority: 'P0',
    horizon: '0–30 dias (Imediato)',
    title: 'Segregar autenticação de Backups do Active Directory e habilitar MFA FIDO2 em contas Tier-0 e DMZ OT',
    category: 'Tecnologia',
    owner: 'Gerência de Infraestrutura & IAM',
    deliverable: 'Plano de backup desacoplado do AD + chaves FIDO2 distribuídas para 100% dos admins Tier-0/OT.',
    kpi: '0 contas de backup ou Tier-0 sem FIDO2; teste bem-sucedido de restauração isolada.',
    status: 'Pendente',
  },
  {
    id: 'act-2',
    priority: 'P0',
    horizon: '0–30 dias (Imediato)',
    title: 'Bloquear ferramentas de exfiltração (Rclone/Mega) e ativar regras de detecção/alerta imediato para DCSync e GPO Tier-0',
    category: 'Tecnologia',
    owner: 'Líder de CSIRT & Engenharia de Segurança',
    deliverable: 'Política AppLocker/EDR bloqueando binários de sincronização não homologados e alertas críticos em SIEM.',
    kpi: 'MTTD para DCSync/exfiltração reduzido para ≤ 10 minutos.',
    status: 'Pendente',
  },
  {
    id: 'act-3',
    priority: 'P1',
    horizon: '30–60 dias (Curto Prazo)',
    title: 'Formalizar Runbook de Modo Ilha OT e provisionar Bridge de Crise Out-of-Band testada trimestralmente',
    category: 'OT / SCADA',
    owner: 'Diretoria de Operações OT & Líder de IR',
    deliverable: 'Procedimento físico/lógico assinado por subestação + diretório de crise offline.',
    kpi: 'Tempo de ativação do Modo Ilha OT ≤ 15 minutos sem perda de estabilidade de planta.',
    status: 'Pendente',
  },
  {
    id: 'act-4',
    priority: 'P1',
    horizon: '30–60 dias (Curto Prazo)',
    title: 'Aprovar Kit Pré-Notificação ANPD (Res. 15/2024) e treinar Porta-Voz com Media Training para crises TI/OT',
    category: 'LGPD & Regulatório',
    owner: 'DPO, Jurídico & Comunicação Corporativa',
    deliverable: 'Fluxo de decisão de 3 dias úteis automatizado + minutas aprovadas pela Diretoria.',
    kpi: '100% dos requisitos da Res. 15/2024 prontos para protocolo em ≤ 48h.',
    status: 'Pendente',
  },
  {
    id: 'act-5',
    priority: 'P2',
    horizon: '60–90 dias (Médio Prazo)',
    title: 'Implantar Data Diode / gateway unidirecional entre Historiador OT (Nível 3.5) e Faturamento Corporativo',
    category: 'OT / SCADA',
    owner: 'Arquitetura OT & Redes Industriais',
    deliverable: 'Link unidirecional em produção eliminando conexões SQL bidirecionais TI–OT.',
    kpi: '0 portas de banco de dados abertas da TI em direção ao Nível 3/3.5.',
    status: 'Pendente',
  },
  {
    id: 'act-6',
    priority: 'P3',
    horizon: '90–180 dias (Estruturante)',
    title: 'Implementar Data Discovery (DSPM) em servidores de arquivos e executar exercício Purple Team / Tabletop de revalidação',
    category: 'Processo',
    owner: 'CISO & DPO',
    deliverable: 'Classificação automática de bases com dados pessoais e novo relatório de exercício semestral.',
    kpi: '100% dos playbooks testados em cenário prático e MTTR de contenção ≤ 30 min.',
    status: 'Pendente',
  },
];
