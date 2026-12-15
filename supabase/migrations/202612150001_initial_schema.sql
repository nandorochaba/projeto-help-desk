-- ============================================================================
-- SmartDesk Help Desk — Migration 001: Estrutura inicial do banco de dados
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Perfis de usuários vinculados ao Supabase Auth
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email text NOT NULL UNIQUE,
  department text NOT NULL DEFAULT 'Operações' CHECK (char_length(trim(department)) >= 2),
  role text NOT NULL DEFAULT 'requester' CHECK (role IN ('admin', 'agent', 'requester', 'demo')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Inventário de equipamentos de TI
CREATE TABLE IF NOT EXISTS public.equipment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_tag text NOT NULL UNIQUE CHECK (char_length(trim(asset_tag)) >= 3),
  name text NOT NULL CHECK (char_length(trim(name)) >= 2),
  type text NOT NULL CHECK (
    type IN ('notebook', 'desktop', 'monitor', 'impressora', 'rede', 'periferico', 'servidor', 'outro')
  ),
  brand text NOT NULL CHECK (char_length(trim(brand)) >= 1),
  model text NOT NULL CHECK (char_length(trim(model)) >= 1),
  serial_number text,
  assigned_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_user_name text,
  department text NOT NULL CHECK (char_length(trim(department)) >= 2),
  status text NOT NULL DEFAULT 'ativo' CHECK (
    status IN ('ativo', 'em_manutencao', 'estoque', 'inativo', 'descartado')
  ),
  notes text,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Chamados de suporte técnico
CREATE SEQUENCE IF NOT EXISTS public.ticket_number_seq START WITH 1001;

CREATE TABLE IF NOT EXISTS public.tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number integer NOT NULL UNIQUE DEFAULT nextval('public.ticket_number_seq'),
  code text GENERATED ALWAYS AS ('HD-' || ticket_number::text) STORED,
  title text NOT NULL CHECK (char_length(trim(title)) >= 4),
  description text NOT NULL CHECK (char_length(trim(description)) >= 10),
  category text NOT NULL CHECK (
    category IN ('infraestrutura', 'software', 'hardware', 'acesso', 'rede', 'outros')
  ),
  priority text NOT NULL DEFAULT 'media' CHECK (
    priority IN ('baixa', 'media', 'alta', 'critica')
  ),
  status text NOT NULL DEFAULT 'aberto' CHECK (
    status IN ('aberto', 'em_andamento', 'aguardando', 'resolvido', 'fechado')
  ),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assignee_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  equipment_id uuid REFERENCES public.equipment(id) ON DELETE SET NULL,
  resolved_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Comentários em chamados
CREATE TABLE IF NOT EXISTS public.ticket_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  body text NOT NULL CHECK (char_length(trim(body)) >= 1),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Histórico de alterações relevantes em chamados
CREATE TABLE IF NOT EXISTS public.ticket_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (
    event_type IN ('created', 'status_changed', 'priority_changed', 'assignee_changed', 'updated', 'commented')
  ),
  old_value text,
  new_value text,
  details text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Índices para filtros, ordenação e chaves estrangeiras
CREATE INDEX IF NOT EXISTS idx_tickets_status ON public.tickets (status);
CREATE INDEX IF NOT EXISTS idx_tickets_priority ON public.tickets (priority);
CREATE INDEX IF NOT EXISTS idx_tickets_requester_id ON public.tickets (requester_id);
CREATE INDEX IF NOT EXISTS idx_tickets_assignee_id ON public.tickets (assignee_id);
CREATE INDEX IF NOT EXISTS idx_tickets_equipment_id ON public.tickets (equipment_id);
CREATE INDEX IF NOT EXISTS idx_tickets_created_at_desc ON public.tickets (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tickets_code ON public.tickets (code);

CREATE INDEX IF NOT EXISTS idx_ticket_comments_ticket_created ON public.ticket_comments (ticket_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_ticket_comments_author_id ON public.ticket_comments (author_id);

CREATE INDEX IF NOT EXISTS idx_ticket_events_ticket_created ON public.ticket_events (ticket_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ticket_events_actor_id ON public.ticket_events (actor_id);

CREATE INDEX IF NOT EXISTS idx_equipment_status ON public.equipment (status);
CREATE INDEX IF NOT EXISTS idx_equipment_department ON public.equipment (department);
CREATE INDEX IF NOT EXISTS idx_equipment_assigned_user_id ON public.equipment (assigned_user_id);

-- Trigger genérico de updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_equipment_updated_at ON public.equipment;
CREATE TRIGGER trg_equipment_updated_at
  BEFORE UPDATE ON public.equipment
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_tickets_updated_at ON public.tickets;
CREATE TRIGGER trg_tickets_updated_at
  BEFORE UPDATE ON public.tickets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Trigger de ciclo de vida de resolução/fechamento de chamados
CREATE OR REPLACE FUNCTION public.sync_ticket_lifecycle_timestamps()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.status = 'resolvido' THEN
    IF NEW.resolved_at IS NULL THEN
      NEW.resolved_at := now();
    END IF;
    NEW.closed_at := NULL;
  ELSIF NEW.status = 'fechado' THEN
    IF NEW.resolved_at IS NULL THEN
      NEW.resolved_at := now();
    END IF;
    IF NEW.closed_at IS NULL THEN
      NEW.closed_at := now();
    END IF;
  ELSE
    NEW.resolved_at := NULL;
    NEW.closed_at := NULL;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_tickets_lifecycle ON public.tickets;
CREATE TRIGGER trg_tickets_lifecycle
  BEFORE INSERT OR UPDATE OF status ON public.tickets
  FOR EACH ROW EXECUTE FUNCTION public.sync_ticket_lifecycle_timestamps();

-- Criação automática de perfil ao cadastrar usuário no Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_name text;
  v_dept text;
BEGIN
  v_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    split_part(COALESCE(NEW.email, 'usuario'), '@', 1)
  );
  v_dept := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'department'), ''),
    'Operações'
  );

  INSERT INTO public.profiles (id, full_name, email, department, role)
  VALUES (NEW.id, v_name, COALESCE(NEW.email, ''), v_dept, 'requester')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
