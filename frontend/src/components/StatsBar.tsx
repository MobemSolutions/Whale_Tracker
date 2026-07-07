import { formatUsd } from "../lib/format";
import type { HealthStats } from "../types";

export function StatsBar({ health }: { health: HealthStats | null }) {
  const eth = health?.ethereum;

  const stats: { label: string; value: string }[] = [
    {
      label: "ETH Price",
      value: eth?.ethPrice ? formatUsd(eth.ethPrice) : "—",
    },
    {
      label: "Whale Threshold",
      value: eth?.whaleThreshold ? `${eth.whaleThreshold} ETH` : "—",
    },
    {
      label: "Whales Detected",
      value: eth ? eth.whalesDetected.toLocaleString("en-US") : "—",
    },
    {
      label: "Volume Tracked",
      value: eth ? `${Math.round(eth.totalVolume).toLocaleString("en-US")} ETH` : "—",
    },
    {
      label: "Blocks Scanned",
      value: eth ? eth.blocksProcessed.toLocaleString("en-US") : "—",
    },
  ];

  return (
    <div className="stats-bar">
      {stats.map((stat) => (
        <div className="note stats-bar__item" key={stat.label}>
          <span className="pin" aria-hidden="true" />
          <span className="stats-bar__label">{stat.label}</span>
          <span className="stats-bar__value">{stat.value}</span>
        </div>
      ))}
      {health && !eth?.enabled && (
        <div className="stats-bar__notice">
          Monitoring paused — no ALCHEMY_API_KEY configured on the backend.
        </div>
      )}
    </div>
  );
}
