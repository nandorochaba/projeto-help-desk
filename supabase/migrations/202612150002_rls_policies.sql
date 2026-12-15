-- ============================================================================
-- SmartDesk Help Desk — Migration 002: Row Level Security (RLS)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.role
  FROM public.profiles p
  WHERE p.id = (SELECT auth.uid())
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_events ENABLE ROW LEVEL SECURITY;

-- Profiles: leitura para usuários autenticados; edição apenas do próprio perfil sem elevar role
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (
    id = (SELECT auth.uid())
    AND role = public.current_user_role()
  );

-- Equipment: leitura autenticada; criação e edição para admin/agent/demo; exclusão restrita a admin
DROP POLICY IF EXISTS "equipment_select_authenticated" ON public.equipment;
CREATE POLICY "equipment_select_authenticated"
  ON public.equipment
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "equipment_insert_staff_or_demo" ON public.equipment;
CREATE POLICY "equipment_insert_staff_or_demo"
  ON public.equipment
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.current_user_role() IN ('admin', 'agent', 'demo')
    AND (created_by IS NULL OR created_by = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "equipment_update_staff_or_demo" ON public.equipment;
CREATE POLICY "equipment_update_staff_or_demo"
  ON public.equipment
  FOR UPDATE
  TO authenticated
  USING (public.current_user_role() IN ('admin', 'agent', 'demo'))
  WITH CHECK (public.current_user_role() IN ('admin', 'agent', 'demo'));

DROP POLICY IF EXISTS "equipment_delete_admin_only" ON public.equipment;
CREATE POLICY "equipment_delete_admin_only"
  ON public.equipment
  FOR DELETE
  TO authenticated
  USING (public.current_user_role() = 'admin');

-- Tickets: leitura autenticada; criação pelo próprio solicitante; edição por equipe/demo ou solicitante do chamado; exclusão só admin
DROP POLICY IF EXISTS "tickets_select_authenticated" ON public.tickets;
CREATE POLICY "tickets_select_authenticated"
  ON public.tickets
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "tickets_insert_authenticated" ON public.tickets;
CREATE POLICY "tickets_insert_authenticated"
  ON public.tickets
  FOR INSERT
  TO authenticated
  WITH CHECK (requester_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "tickets_update_permitted" ON public.tickets;
CREATE POLICY "tickets_update_permitted"
  ON public.tickets
  FOR UPDATE
  TO authenticated
  USING (
    public.current_user_role() IN ('admin', 'agent', 'demo')
    OR requester_id = (SELECT auth.uid())
  )
  WITH CHECK (
    public.current_user_role() IN ('admin', 'agent', 'demo')
    OR requester_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS "tickets_delete_admin_only" ON public.tickets;
CREATE POLICY "tickets_delete_admin_only"
  ON public.tickets
  FOR DELETE
  TO authenticated
  USING (public.current_user_role() = 'admin');

-- Ticket comments: leitura autenticada; inserção apenas como o próprio autor; exclusão só admin
DROP POLICY IF EXISTS "ticket_comments_select_authenticated" ON public.ticket_comments;
CREATE POLICY "ticket_comments_select_authenticated"
  ON public.ticket_comments
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "ticket_comments_insert_own" ON public.ticket_comments;
CREATE POLICY "ticket_comments_insert_own"
  ON public.ticket_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (author_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "ticket_comments_delete_admin_only" ON public.ticket_comments;
CREATE POLICY "ticket_comments_delete_admin_only"
  ON public.ticket_comments
  FOR DELETE
  TO authenticated
  USING (public.current_user_role() = 'admin');

-- Ticket events (trilha de auditoria append-only): leitura autenticada; inserção apenas como próprio ator
DROP POLICY IF EXISTS "ticket_events_select_authenticated" ON public.ticket_events;
CREATE POLICY "ticket_events_select_authenticated"
  ON public.ticket_events
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "ticket_events_insert_own" ON public.ticket_events;
CREATE POLICY "ticket_events_insert_own"
  ON public.ticket_events
  FOR INSERT
  TO authenticated
  WITH CHECK (actor_id = (SELECT auth.uid()));
