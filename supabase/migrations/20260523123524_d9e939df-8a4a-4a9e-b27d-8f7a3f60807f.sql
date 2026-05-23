
DROP POLICY IF EXISTS heartbeats_read_authenticated ON public.worker_heartbeats;
CREATE POLICY heartbeats_admin_read ON public.worker_heartbeats
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));
