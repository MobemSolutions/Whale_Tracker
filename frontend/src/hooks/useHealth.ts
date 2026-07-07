import { useEffect, useState } from "react";
import type { HealthStats } from "../types";

export const useHealth = (apiUrl: string, intervalMs = 15_000) => {
  const [health, setHealth] = useState<HealthStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchHealth = async () => {
      try {
        const response = await fetch(`${apiUrl}/health`);
        const data = await response.json();
        if (!cancelled) setHealth(data);
      } catch {
        if (!cancelled) setHealth(null);
      }
    };

    fetchHealth();
    const id = setInterval(fetchHealth, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [apiUrl, intervalMs]);

  return health;
};
