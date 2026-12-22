import { Playbook } from '../types/ir';

export const PLAYBOOKS: Playbook[] = [
  {
    id: 'pb-ransomware',
    code: 'PB-01',
    title: 'Playbook de Ransomware em Ambiente Híbrido TI/OT',
    subtitle: 'Contenção cirúrgica de criptografia em massa, isolamento da DMZ Industrial e restauração segura',
    severity: 'SEV-1',
    mitreTactics: [
      { id: 'TA0040', name: 'Impact (T1486 Data Encrypted)' },
      { id: 'TA0008', name: 'Lateral Movement (T1021 Remote Services)' },
      { id: 'TA0005', name: 'Defense Evasion (T1562 Impair Defenses)' },
      { id: 'TA0040', name: 'Inhibit System Recovery (T1490)' },
    ],
    triggers: [
      'Alteração em massa de extensões de arquivo ou criação de notas de resgate (README_RECOVER.txt).',
      'Execução de vssadmin delete shadows, wbadmin delete catalog ou bcdedit /set recoveryenabled No.',
      'Desativação simultânea de agentes EDR/AV ou explosão de conexões SMB (445) / WinRM entre servidores.',
    ],
    guardrails: [
      'NUNCA desligar fisicamente servidores em criptografia ativa antes de capturar memória RAM do Paciente Zero ou confirmar risco iminente à segurança física OT.',
      'NUNCA pagar resgate por decisão técnica isolada; decisão exclusiva da Diretoria + Jurídico após parecer de sanções e viabilidade de recuperação.',
      'NUNCA executar ferramentas ativas de varredura de vulnerabilidades ou scripts de força bruta dentro da rede OT/SCADA (Níveis 0–3).',
    ],
    steps: [
      {
        id: 'pb-rw-1',
        phase: 'Detecção',
        sla: '0–15 min',
        owner: 'SOC N2/N3',
        action: 'Confirmar vetor, processo encriptador e escopo de hosts afetados',
        technicalDetail:
          'Extrair hash SHA-256 do binário suspeito, identificar host origem (Paciente Zero), conta executante e verificar se há comunicação com jump-hosts da DMZ Industrial (Purdue Nível 3.5).',
      },
      {
        id: 'pb-rw-2',
        phase: 'Contenção',
        sla: '15–25 min',
        owner: 'Engenharia OT + Líder IR',
        action: 'Ativar Modo Ilha OT e cortar fronteira TI–DMZ Industrial',
        technicalDetail:
          'Desabilitar regras de firewall e túneis entre TI corporativo (Nível 4) e DMZ Industrial (Nível 3.5), preservando o controle autônomo local nas subestações e plantas.',
        otSafeNote: 'Confirmar via rádio/telefone out-of-band com operadores de sala de controle que CLPs e IHM locais mantêm estabilidade em modo ilhado.',
      },
      {
        id: 'pb-rw-3',
        phase: 'Contenção',
        sla: '15–30 min',
        owner: 'SOC N2/N3',
        action: 'Isolar endpoints afetados via EDR e bloquear movimentação lateral',
        technicalDetail:
          'Aplicar network containment nos hosts atingidos, desabilitar GPOs modificadas recentemente e bloquear temporariamente SMB (445), RDP (3389) e WinRM (5985/5986) entre sub-redes corporativas.',
      },
      {
        id: 'pb-rw-4',
        phase: 'Erradicação',
        sla: '2–12 h',
        owner: 'DFIR + Infraestrutura',
        action: 'Preservar evidências voláteis e verificar integridade do repositório de backup imutável',
        technicalDetail:
          'Coletar dump de memória e logs $MFT/EVTX de hosts chave; auditar repositório offline/Object Lock para confirmar ausência de comprometimento ou adulteração de snapshots.',
      },
      {
        id: 'pb-rw-5',
        phase: 'Erradicação',
        sla: '6–24 h',
        owner: 'Infraestrutura TI',
        action: 'Reconstruir ativos comprometidos a partir de Golden Images limpas',
        technicalDetail:
          'Priorizar reconstrução de Tier-0 (AD, DNS, PKI) após execução completa do PB-02 (rotação KRBTGT). Eliminar tarefas agendadas, serviços ocultos e binários persistentes.',
      },
      {
        id: 'pb-rw-6',
        phase: 'Recuperação',
        sla: '12–36 h',
        owner: 'Infraestrutura + Engenharia OT',
        action: 'Restaurar dados em sandbox, validar ausência de IOCs e promover em ondas',
        technicalDetail:
          'Validar dados restaurados em VLAN de quarentena com assinatura EDR atualizada; restaurar ERP e faturamento e, por último, restabelecer telemetria TI-OT via canal unidirecional/MFA.',
      },
    ],
  },
  {
    id: 'pb-identity',
    code: 'PB-02',
    title: 'Playbook de Comprometimento de Identidade Privilegiada',
    subtitle: 'Resposta a abuso de Active Directory, Entra ID, DCSync, Golden Ticket e contas de serviço OT',
    severity: 'SEV-1',
    mitreTactics: [
      { id: 'TA0006', name: 'Credential Access (T1003 OS Credential Dumping)' },
      { id: 'TA0004', name: 'Privilege Escalation (T1484 Domain Policy Modification)' },
      { id: 'TA0003', name: 'Persistence (T1098 Account Manipulation)' },
      { id: 'TA0001', name: 'Initial Access (T1078 Valid Accounts)' },
    ],
    triggers: [
      'Event ID 4662 indicando replicação DCSync (DS-Replication-Get-Changes-All) por conta não-Controlador de Domínio.',
      'Acesso LSASS (Mimikatz/procdump), Kerberoasting anômalo (Event ID 4769 RC4) ou criação de conta no grupo Domain Admins / Enterprise Admins.',
      'Login impossível no Entra ID, registro inesperado de novo método MFA ou consentimento suspeito de aplicativo OAuth.',
    ],
    guardrails: [
      'NUNCA alterar apenas a senha do usuário comprometido sem revogar tokens Refresh/OAuth e realizar dupla rotação KRBTGT em caso de comprometimento Tier-0.',
      'NUNCA bloquear contas de serviço integradas diretamente ao SCADA/Historiador sem coordenação prévia com Engenharia OT para evitar queda cega de supervisão.',
    ],
    steps: [
      {
        id: 'pb-id-1',
        phase: 'Detecção',
        sla: '0–15 min',
        owner: 'SOC N2/N3',
        action: 'Mapear contas comprometidas, tokens ativos e escopo de delegação Tier-0',
        technicalDetail:
          'Auditar Event IDs 4624, 4662, 4728, 4732, 4768/4769 e logs de Sign-In do Entra ID; identificar quais contas acessaram o cofre PAM ou jump-hosts da DMZ OT.',
      },
      {
        id: 'pb-id-2',
        phase: 'Contenção',
        sla: '10–20 min',
        owner: 'IAM / SOC',
        action: 'Revogar sessões ativas, invalidar tokens e isolar contas afetadas',
        technicalDetail:
          'Executar Revoke-MgUserSignInSession no Entra ID, desativar contas comprometidas no AD (ou mover para OU restrita sem logon interativo) e revogar certificados de usuário emitidos recentemente.',
      },
      {
        id: 'pb-id-3',
        phase: 'Contenção',
        sla: '15–30 min',
        owner: 'IAM + Engenharia OT',
        action: 'Ativar contas break-glass FIDO2 e bloquear caminhos de ataque PAM/Jump-Host',
        technicalDetail:
          'Suspender políticas de acesso condicional permissivas, exigir MFA resistente a phishing (FIDO2) para todos os administradores e isolar sessões RDP/SSH na DMZ OT.',
        otSafeNote: 'Utilizar contas locais de emergência armazenadas em cofre físico/offline nas subestações caso o AD corporativo seja isolado.',
      },
      {
        id: 'pb-id-4',
        phase: 'Erradicação',
        sla: '1–8 h',
        owner: 'Infraestrutura TI / IAM',
        action: 'Executar dupla rotação da conta KRBTGT e auditar ACLs do AD',
        technicalDetail:
          'Rotacionar senha da conta KRBTGT duas vezes (respeitando janela mínima de replicação de 10h ou ciclo acelerado controlado conforme saúde dos DCs) para invalidar qualquer Golden Ticket; remover ACLs maliciosas (AdminSDHolder).',
      },
      {
        id: 'pb-id-5',
        phase: 'Erradicação',
        sla: '4–16 h',
        owner: 'IAM + SOC',
        action: 'Rotacionar segredos de contas de serviço, gMSA e aplicativos OAuth',
        technicalDetail:
          'Substituir credenciais de contas de serviço críticas (backup, banco de dados, integração ERP), revogar Service Principals suspeitos e revisar políticas de federação SAML/ADFS.',
      },
      {
        id: 'pb-id-6',
        phase: 'Recuperação',
        sla: '12–24 h',
        owner: 'IAM + Líder IR',
        action: 'Restabelecer privilégios mínimos (Tiering Model) sob monitoramento reforçado',
        technicalDetail:
          'Aplicar separação estrita de contas Tier-0/Tier-1/Tier-2, proibir logon de Domain Admins em estações comuns e ativar detecção contínua de anomalias Kerberos.',
      },
    ],
  },
  {
    id: 'pb-exfiltration',
    code: 'PB-03',
    title: 'Playbook de Exfiltração de Dados Críticos e Sensíveis',
    subtitle: 'Contenção de vazamento via nuvem/C2, inventário forense de dados e avaliação regulatória LGPD (ANPD)',
    severity: 'SEV-1',
    mitreTactics: [
      { id: 'TA0010', name: 'Exfiltration (T1567 Exfiltration Over Web Service)' },
      { id: 'TA0009', name: 'Collection (T1560 Archive Collected Data)' },
      { id: 'TA0010', name: 'Exfiltration Over Alternative Protocol (T1048)' },
      { id: 'TA0040', name: 'Extortion (T1657 Financial Theft)' },
    ],
    triggers: [
      'Uso não autorizado de Rclone, MegaSync, WinSCP, curl ou transferência anômala para buckets S3/MEGA/Telegram.',
      'Pico de volume de saída (egress) em proxy/firewall fora da janela de backup ou criação de grandes arquivos .7z/.rar em diretórios temporários.',
      'Alertas de DLP indicando saída de bases cadastrais de clientes, CPFs, contratos de concessão ou diagramas de arquitetura OT.',
    ],
    guardrails: [
      'NUNCA expurgar logs de firewall, proxy, NetFlow ou DLP; eles são essenciais para provar o que FOI ou NÃO FOI exfiltrado perante a ANPD.',
      'NUNCA minimizar o volume vazado sem evidência técnica: caso haja dúvida razoável sobre dados pessoais, iniciar contagem do prazo de 3 dias úteis da ANPD.',
    ],
    steps: [
      {
        id: 'pb-ex-1',
        phase: 'Detecção',
        sla: '0–20 min',
        owner: 'SOC N2/N3',
        action: 'Identificar origem interna, destino externo e protocolo de exfiltração',
        technicalDetail:
          'Correlacionar logs de NetFlow/Firewall/Proxy com processos no host origem (ex.: rclone.exe, powershell) para quantificar bytes transferidos, IPs/domínios de destino e janela temporal exata.',
      },
      {
        id: 'pb-ex-2',
        phase: 'Contenção',
        sla: '15–30 min',
        owner: 'Redes + SOC',
        action: 'Cortar canal de egresso e bloquear domínios/IPs de coleta na borda',
        technicalDetail:
          'Aplicar bloqueio imediato no firewall/SWG para destinos de nuvem não homologados (MEGA, cloud temporários, VPS suspeitas), encerrar sessões TCP ativas e isolar o servidor de staging.',
      },
      {
        id: 'pb-ex-3',
        phase: 'Erradicação',
        sla: '1–6 h',
        owner: 'DFIR + Infraestrutura',
        action: 'Apreender arquivos compactados em staging e identificar exato escopo de pastas acessadas',
        technicalDetail:
          'Preservar os arquivos .7z/.zip encontrados em diretórios de staging (C:\\ProgramData, %TEMP%) sem alterá-los; analisar logs de acesso a compartilhamentos SMB/SharePoint para listar arquivos lidos.',
      },
      {
        id: 'pb-ex-4',
        phase: 'Erradicação',
        sla: '4–24 h',
        owner: 'DPO + Jurídico + DFIR',
        action: 'Classificar titularidade e sensibilidade dos dados para decisão LGPD / Setorial',
        technicalDetail:
          'Mapear presença de dados pessoais (clientes, colaboradores, dados bancários/CPF), segredos industriais ou diagramas de infraestrutura crítica; documentar matriz de risco para notificação ANPD (Res. 15/2024).',
      },
      {
        id: 'pb-ex-5',
        phase: 'Recuperação',
        sla: '12–48 h',
        owner: 'DPO + Comunicação + Jurídico',
        action: 'Executar protocolos de notificação regulatória e monitoramento de dark web',
        technicalDetail:
          'Protocolar comunicação preliminar na ANPD em até 3 dias úteis se confirmado risco relevante; preparar atendimento a titulares, monitorar portais de extorsão e validar provas sem pagar por "suposta exclusão".',
      },
      {
        id: 'pb-ex-6',
        phase: 'Recuperação',
        sla: '24–72 h',
        owner: 'Segurança de Redes / DLP',
        action: 'Endurecer políticas de egress e bloquear ferramentas de transferência não autorizadas',
        technicalDetail:
          'Aplicar Application Control (AppLocker/WDAC) contra Rclone/7zip não homologados, ativar inspeção TLS para categorias de file-sharing e restringir saída direta da internet em servidores.',
      },
    ],
  },
];
