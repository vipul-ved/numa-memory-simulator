CREATE TABLE public.simulation_runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  node_count INTEGER NOT NULL,
  total_accesses INTEGER NOT NULL,
  local_accesses INTEGER NOT NULL,
  remote_accesses INTEGER NOT NULL,
  locality_pct NUMERIC(5,2) NOT NULL,
  avg_latency NUMERIC(8,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.simulation_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view simulation runs"
ON public.simulation_runs
FOR SELECT
USING (true);

CREATE POLICY "Anyone can insert simulation runs"
ON public.simulation_runs
FOR INSERT
WITH CHECK (true);

CREATE INDEX idx_simulation_runs_created_at ON public.simulation_runs (created_at DESC);