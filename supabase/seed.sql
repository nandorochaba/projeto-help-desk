-- ============================================================================
-- SmartDesk Help Desk — Seed de dados fictícios para ambiente de desenvolvimento/demo
-- Pré-requisito: executar após as migrations 001 e 002.
-- ============================================================================

-- Cria perfis fictícios no auth.users (substitua as senhas antes de usar fora de ambiente demo)
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) VALUES
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-4111-8111-111111111101',
    'authenticated', 'authenticated', 'carlos.silva@smartdesk.app',
    extensions.crypt('SeedLockedAccount!01', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Carlos Silva","department":"Infraestrutura"}'::jsonb,
    now() - interval '30 days', now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-4111-8111-111111111102',
    'authenticated', 'authenticated', 'ana.ferreira@smartdesk.app',
    extensions.crypt('SeedLockedAccount!02', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Ana Ferreira","department":"Suporte N2"}'::jsonb,
    now() - interval '30 days', now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-4111-8111-111111111103',
    'authenticated', 'authenticated', 'juliana.mendes@smartdesk.app',
    extensions.crypt('SeedLockedAccount!03', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Juliana Mendes","department":"Financeiro"}'::jsonb,
    now() - interval '30 days', now()
  )
ON CONFLICT (id) DO NOTHING;

UPDATE public.profiles SET role = 'agent' WHERE id IN ('11111111-1111-4111-8111-111111111101', '11111111-1111-4111-8111-111111111102');
UPDATE public.profiles SET role = 'requester' WHERE id = '11111111-1111-4111-8111-111111111103';

-- Equipamentos de inventário fictícios
INSERT INTO public.equipment (
  id, asset_tag, name, type, brand, model, serial_number,
  assigned_user_id, assigned_user_name, department, status, notes, created_by
) VALUES
  ('22222222-2222-4222-8222-222222222201', 'PAT-1001', 'Notebook Corporativo 01', 'notebook', 'Dell', 'Latitude 5440', 'DL5440BR00192', '11111111-1111-4111-8111-111111111103', 'Juliana Mendes', 'Financeiro', 'ativo', 'Windows 11 Pro, 16GB RAM, SSD 512GB', '11111111-1111-4111-8111-111111111101'),
  ('22222222-2222-4222-8222-222222222202', 'PAT-1002', 'Notebook Suporte N2', 'notebook', 'Lenovo', 'ThinkPad T14 Gen 4', 'LNTP14BR00418', '11111111-1111-4111-8111-111111111102', 'Ana Ferreira', 'Suporte N2', 'ativo', 'Estação principal do time de suporte', '11111111-1111-4111-8111-111111111101'),
  ('22222222-2222-4222-8222-222222222203', 'PAT-1003', 'Workstation Infraestrutura', 'desktop', 'HP', 'ProDesk 400 G9', 'HP400G9BR0883', '11111111-1111-4111-8111-111111111101', 'Carlos Silva', 'Infraestrutura', 'ativo', 'Dual boot Linux/Windows para diagnóstico', '11111111-1111-4111-8111-111111111101'),
  ('22222222-2222-4222-8222-222222222204', 'PAT-1004', 'Impressora Multifuncional Fiscal', 'impressora', 'Brother', 'DCP-L5652DN', 'BR5652X99201', NULL, 'Uso compartilhado', 'Financeiro', 'em_manutencao', 'Apresentando atolamento na bandeja 2', '11111111-1111-4111-8111-111111111102'),
  ('22222222-2222-4222-8222-222222222205', 'PAT-1005', 'Switch Core 24 Portas PoE', 'rede', 'Ubiquiti', 'UniFi USW-24-PoE', 'UBUSW24P7741', '11111111-1111-4111-8111-111111111101', 'Carlos Silva', 'Infraestrutura', 'ativo', 'Rack principal — andar 2', '11111111-1111-4111-8111-111111111101'),
  ('22222222-2222-4222-8222-222222222206', 'PAT-1006', 'Monitor Ultrawide 29"', 'monitor', 'LG', '29WQ600-W', 'LG29WQ55102', '11111111-1111-4111-8111-111111111103', 'Juliana Mendes', 'Financeiro', 'ativo', 'Conexão USB-C + HDMI', '11111111-1111-4111-8111-111111111101'),
  ('22222222-2222-4222-8222-222222222207', 'PAT-1007', 'Notebook Comercial Reserva', 'notebook', 'Dell', 'Vostro 3520', 'DL3520BR31094', NULL, 'Sem vínculo', 'Comercial', 'estoque', 'Pronto para onboarding de novos colaboradores', '11111111-1111-4111-8111-111111111101'),
  ('22222222-2222-4222-8222-222222222208', 'PAT-1008', 'Servidor de Arquivos Local', 'servidor', 'Dell', 'PowerEdge T150', 'DLT150SR0021', '11111111-1111-4111-8111-111111111101', 'Carlos Silva', 'Infraestrutura', 'ativo', 'RAID 1 — Backup diário automático às 02:00', '11111111-1111-4111-8111-111111111101'),
  ('22222222-2222-4222-8222-222222222209', 'PAT-1009', 'Monitor 24" IPS', 'monitor', 'Dell', 'P2422H', 'DLP2422BR6612', NULL, 'Lucas Nogueira', 'RH', 'ativo', 'Mesa 04 — setor de RH', '11111111-1111-4111-8111-111111111102'),
  ('22222222-2222-4222-8222-222222222210', 'PAT-1010', 'Desktop Recepção Antigo', 'desktop', 'Lenovo', 'ThinkCentre M720q', 'LNM720Q0094', NULL, 'Sem vínculo', 'Operações', 'inativo', 'Aguardando laudo para reaproveitamento', '11111111-1111-4111-8111-111111111102')
ON CONFLICT (asset_tag) DO NOTHING;

-- Chamados fictícios cobrindo todos os estados e prioridades
INSERT INTO public.tickets (
  id, title, description, category, priority, status,
  requester_id, assignee_id, equipment_id, created_at, resolved_at, closed_at
) VALUES
  ('33333333-3333-4333-8333-333333333301', 'Falha de autenticação na VPN corporativa', 'Usuários do setor financeiro relatam erro de timeout ao conectar na VPN a partir de redes externas desde as 08h30.', 'rede', 'critica', 'aberto', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222205', now() - interval '2 hours', NULL, NULL),
  ('33333333-3333-4333-8333-333333333302', 'Impressora do financeiro atolando papel na bandeja 2', 'Ao imprimir lotes de notas fiscais, a Brother DCP-L5652DN trava na segunda página com alerta de papel preso.', 'hardware', 'alta', 'em_andamento', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222204', now() - interval '6 hours', NULL, NULL),
  ('33333333-3333-4333-8333-333333333303', 'Solicitação de acesso ao módulo de relatórios do ERP', 'Novo analista precisa de permissão de leitura nos relatórios de fechamento mensal e centros de custo.', 'acesso', 'media', 'aguardando', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111102', NULL, now() - interval '14 hours', NULL, NULL),
  ('33333333-3333-4333-8333-333333333304', 'Lentidão no compartilhamento de arquivos do servidor local', 'Transferência de planilhas acima de 20 MB está levando mais de 2 minutos na rede cabeada do segundo andar.', 'infraestrutura', 'alta', 'em_andamento', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222208', now() - interval '1 day', NULL, NULL),
  ('33333333-3333-4333-8333-333333333305', 'Instalação de cliente PostgreSQL e Node.js em estação nova', 'Configurar ambiente padrão de desenvolvimento e acesso Git para novo integrante da equipe técnica.', 'software', 'baixa', 'aberto', '11111111-1111-4111-8111-111111111103', NULL, '22222222-2222-4222-8222-222222222207', now() - interval '5 hours', NULL, NULL),
  ('33333333-3333-4333-8333-333333333306', 'Erro de certificado ao acessar portal interno de RH', 'Navegador exibe aviso de certificado expirado ao abrir a página de holerites na intranet.', 'infraestrutura', 'alta', 'aberto', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111101', NULL, now() - interval '3 hours', NULL, NULL),
  ('33333333-3333-4333-8333-333333333307', 'Configuração de assinatura e sincronização IMAP no e-mail', 'Caixa de entrada corporativa não atualiza mensagens enviadas entre notebook e celular.', 'software', 'media', 'aguardando', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222201', now() - interval '18 hours', NULL, NULL),
  ('33333333-3333-4333-8333-333333333308', 'Troca de cabo HDMI com mal contato no monitor ultrawide', 'Monitor pisca intermitentemente ao movimentar a mesa do setor financeiro.', 'hardware', 'baixa', 'resolvido', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222206', now() - interval '3 days', now() - interval '3 days' + interval '2 hours 30 minutes', NULL),
  ('33333333-3333-4333-8333-333333333309', 'Redefinição de autenticação em dois fatores (MFA)', 'Colaboradora trocou de aparelho celular e precisa reconfigurar o token de acesso corporativo.', 'acesso', 'alta', 'resolvido', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111102', NULL, now() - interval '2 days', now() - interval '2 days' + interval '1 hour 15 minutes', NULL),
  ('33333333-3333-4333-8333-333333333310', 'Queda intermitente do Wi-Fi na sala de reuniões', 'Sinal oscila durante chamadas de vídeo; ponto de acesso precisa de verificação de canal e firmware.', 'rede', 'critica', 'resolvido', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222205', now() - interval '4 days', now() - interval '4 days' + interval '4 hours 45 minutes', NULL),
  ('33333333-3333-4333-8333-333333333311', 'Backup automatizado falhou por falta de espaço em volume', 'Rotina noturna do servidor PowerEdge retornou alerta de disco com 96% de ocupação.', 'infraestrutura', 'critica', 'fechado', '11111111-1111-4111-8111-111111111101', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222208', now() - interval '6 days', now() - interval '6 days' + interval '6 hours 10 minutes', now() - interval '5 days'),
  ('33333333-3333-4333-8333-333333333312', 'Atualização de licença do pacote Office no RH', 'Aviso de ativação pendente aparecendo ao abrir documentos no setor de Recursos Humanos.', 'software', 'media', 'fechado', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222209', now() - interval '5 days', now() - interval '5 days' + interval '3 hours 20 minutes', now() - interval '4 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.ticket_comments (id, ticket_id, author_id, body, created_at)
VALUES
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333301', '11111111-1111-4111-8111-111111111101', 'Logs do gateway indicam erro de handshake RADIUS. Iniciando verificação do serviço de diretório.', now() - interval '1 hour 20 minutes'),
  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333302', '11111111-1111-4111-8111-111111111102', 'Rolete tracionador da bandeja 2 está desgastado. Equipamento movido para status Em manutenção enquanto peça de reposição é instalada.', now() - interval '3 hours'),
  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333333303', '11111111-1111-4111-8111-111111111102', 'Aguardando aprovação formal do gestor do centro de custos para liberação do perfil no ERP.', now() - interval '10 hours'),
  ('44444444-4444-4444-8444-444444444404', '33333333-3333-4333-8333-333333333310', '11111111-1111-4111-8111-111111111101', 'Firmware do UniFi atualizado e canal 5 GHz ajustado para evitar interferência. Estabilidade validada em chamada teste de 30 minutos.', now() - interval '4 days' + interval '4 hours 40 minutes')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.ticket_events (id, ticket_id, actor_id, event_type, old_value, new_value, details, created_at)
VALUES
  ('55555555-5555-4555-8555-555555555501', '33333333-3333-4333-8333-333333333301', '11111111-1111-4111-8111-111111111103', 'created', NULL, 'aberto', 'Chamado aberto com prioridade crítica', now() - interval '2 hours'),
  ('55555555-5555-4555-8555-555555555502', '33333333-3333-4333-8333-333333333302', '11111111-1111-4111-8111-111111111102', 'status_changed', 'aberto', 'em_andamento', 'Atendimento iniciado pela equipe N2', now() - interval '4 hours'),
  ('55555555-5555-4555-8555-555555555503', '33333333-3333-4333-8333-333333333303', '11111111-1111-4111-8111-111111111102', 'status_changed', 'aberto', 'aguardando', 'Aguardando aprovação do gestor', now() - interval '10 hours'),
  ('55555555-5555-4555-8555-555555555504', '33333333-3333-4333-8333-333333333310', '11111111-1111-4111-8111-111111111101', 'status_changed', 'em_andamento', 'resolvido', 'Firmware atualizado e sinal estabilizado', now() - interval '4 days' + interval '4 hours 45 minutes')
ON CONFLICT (id) DO NOTHING;
