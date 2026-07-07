type ConnectionState = "connecting" | "connected" | "disconnected";

const LABEL: Record<ConnectionState, string> = {
  connected: "Live",
  connecting: "Connecting",
  disconnected: "Offline",
};

export function StatusPill({ state }: { state: ConnectionState }) {
  return (
    <span className={`status-pill status-pill--${state}`}>
      <span className="status-pill__dot" />
      {LABEL[state]}
    </span>
  );
}
