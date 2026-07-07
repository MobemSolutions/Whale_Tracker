import { config } from "../lib/config";
import { StatusPill } from "./StatusPill";

type ConnectionState = "connecting" | "connected" | "disconnected";

function BrandMark() {
  return (
    <svg
      className="brand-mark"
      viewBox="0 0 40 40"
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M4 24c4-9 8-9 12 0s8 9 12 0s8-9 8 0"
        stroke="var(--pin-red)"
        strokeWidth="2.4"
        strokeLinecap="round"
        transform="rotate(-4 20 20)"
      />
    </svg>
  );
}

export function Header({
  connectionState,
  connectedClients,
}: {
  connectionState: ConnectionState;
  connectedClients: number;
}) {
  return (
    <header className="app-header">
      <span className="tape" aria-hidden="true" />
      <div className="app-header__brand">
        <BrandMark />
        <div>
          <h1>{config.appName}</h1>
          <p className="app-header__tagline">{config.appDescription}</p>
        </div>
      </div>
      <div className="app-header__meta">
        <span className="viewers">
          <strong>{connectedClients}</strong> watching
        </span>
        <StatusPill state={connectionState} />
      </div>
    </header>
  );
}
