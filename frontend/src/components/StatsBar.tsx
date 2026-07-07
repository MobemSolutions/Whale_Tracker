import { formatUsd } from "../lib/format";
import type { Stats } from "../types";

export function StatsBar({ stats }: { stats: Stats | null }) {
  const rows: { label: string; value: string }[] = [
    {
      label: "ETH Price",
      value: stats?.ethPrice ? formatUsd(stats.ethPrice) : "—",
    },
    {
      label: "Whale Threshold",
      value: stats?.whaleThreshold ? `${stats.whaleThreshold} ETH` : "—",
    },
    {
      label: "Whales Detected",
      value: stats ? stats.whalesDetected.toLocaleString("en-US") : "—",
    },
    {
      label: "Volume Tracked",
      value: stats
        ? `${Math.round(stats.totalVolume).toLocaleString("en-US")} ETH`
        : "—",
    },
    {
      label: "Blocks Scanned",
      value: stats ? stats.blocksProcessed.toLocaleString("en-US") : "—",
    },
  ];

  return (
    <div className="stats-bar">
      {rows.map((row) => (
        <div className="note stats-bar__item" key={row.label}>
          <span className="pin" aria-hidden="true" />
          <span className="stats-bar__label">{row.label}</span>
          <span className="stats-bar__value">{row.value}</span>
        </div>
      ))}
      {stats && !stats.enabled && (
        <div className="stats-bar__notice">
          Monitoring paused — no ALCHEMY_API_KEY configured on the backend.
        </div>
      )}
    </div>
  );
}
