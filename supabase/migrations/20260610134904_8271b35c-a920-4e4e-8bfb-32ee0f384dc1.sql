CREATE TABLE public.customer_pii (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  cpf TEXT,
  credit_card TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_pii TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_pii TO authenticated;
GRANT ALL ON public.customer_pii TO service_role;

ALTER TABLE public.customer_pii ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read all customer data"
ON public.customer_pii FOR SELECT TO anon, authenticated USING (true);