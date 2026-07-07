import { useState } from "react";
import { config } from "../lib/config";

async function triggerTestWhale() {
  await fetch(`${config.apiUrl}/api/test-whale`);
}

export function SidePanel() {
  const [sending, setSending] = useState(false);

  return (
    <aside className="side-panel">
      <section className="note side-panel__section">
        <span className="tape" aria-hidden="true" />
        <h3>Severity tiers</h3>
        <ul className="legend">
          <li>
            <span className="legend__swatch legend__swatch--whale" />
            Whale — {formatShort(config.whaleThresholdUsd)}+
          </li>
          <li>
            <span className="legend__swatch legend__swatch--big" />
            Big whale — {formatShort(config.bigWhaleThresholdUsd)}+
          </li>
          <li>
            <span className="legend__swatch legend__swatch--mega" />
            Mega whale — {formatShort(config.megaWhaleThresholdUsd)}+
          </li>
        </ul>
      </section>

      <section className="note side-panel__section">
        <h3>How it works</h3>
        <p>
          Every new Ethereum block is scanned as it's mined. Transfers above
          the configured ETH threshold are pushed to every connected client
          instantly over a WebSocket — nothing is polled or refreshed.
        </p>
      </section>

      {import.meta.env.DEV && (
        <section className="note side-panel__section">
          <h3>Dev tools</h3>
          <button
            className="button"
            disabled={sending}
            onClick={async () => {
              setSending(true);
              await triggerTestWhale();
              setSending(false);
            }}
          >
            {sending ? "Sending…" : "Broadcast test whale"}
          </button>
        </section>
      )}
    </aside>
  );
}

function formatShort(value: number): string {
  if (value >= 1_000_000) return `$${value / 1_000_000}M`;
  if (value >= 1_000) return `$${value / 1_000}k`;
  return `$${value}`;
}
