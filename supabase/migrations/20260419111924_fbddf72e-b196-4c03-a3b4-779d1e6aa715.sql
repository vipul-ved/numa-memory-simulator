DROP POLICY "Anyone can insert simulation runs" ON public.simulation_runs;

CREATE POLICY "Anyone can insert valid simulation runs"
ON public.simulation_runs
FOR INSERT
WITH CHECK (
  node_count BETWEEN 2 AND 8
  AND total_accesses >= 0 AND total_accesses <= 100000
  AND local_accesses >= 0
  AND remote_accesses >= 0
  AND local_accesses + remote_accesses = total_accesses
  AND locality_pct >= 0 AND locality_pct <= 100
  AND avg_latency >= 0 AND avg_latency <= 10000
);