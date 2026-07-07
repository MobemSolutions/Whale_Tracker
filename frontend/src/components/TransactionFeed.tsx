import { config, tierOf } from "../lib/config";
import { formatEth, formatUsd, timeAgo, truncateAddress } from "../lib/format";
import type { Transaction } from "../types";

const TIER_LABEL = { whale: "Whale", big: "Big Whale", mega: "Mega Whale" };

function TransactionRow({ tx }: { tx: Transaction }) {
  const tier = tierOf(tx.valueUsd);

  return (
    <a
      className={`note tx-row tx-row--${tier}`}
      href={`${config.etherscanUrl}/tx/${tx.hash}`}
      target="_blank"
      rel="noreferrer"
    >
      <span className="tape" aria-hidden="true" />
      <span className={`tx-row__tier tx-row__tier--${tier}`}>
        {TIER_LABEL[tier]}
      </span>
      <span className="tx-row__amount">
        <span className="tx-row__eth">{formatEth(tx.valueEth)}</span>
        <span className="tx-row__usd">{formatUsd(tx.valueUsd)}</span>
      </span>
      <span className="tx-row__addresses">
        <span className="tx-row__addr">{truncateAddress(tx.from)}</span>
        <span className="tx-row__arrow">→</span>
        <span className="tx-row__addr">{truncateAddress(tx.to)}</span>
      </span>
      <span className="tx-row__block">#{tx.blockNumber}</span>
      <span className="tx-row__time">{timeAgo(tx.timestamp)}</span>
    </a>
  );
}

export function TransactionFeed({
  transactions,
  monitoringEnabled,
}: {
  transactions: Transaction[];
  monitoringEnabled: boolean;
}) {
  return (
    <div className="feed">
      <div className="feed__header">
        <h2>Live Feed</h2>
        <span className="feed__count">{transactions.length} transactions</span>
      </div>

      {transactions.length === 0 ? (
        <div className="feed__empty">
          <span className="feed__empty-dot" />
          {monitoringEnabled
            ? `Watching the chain for transfers above ${formatUsd(config.minDisplayUsd)}…`
            : "Ethereum monitoring is disabled on the backend — configure ALCHEMY_API_KEY to see live transactions."}
        </div>
      ) : (
        <div className="feed__list">
          {transactions.map((tx) => (
            <TransactionRow tx={tx} key={tx.hash} />
          ))}
        </div>
      )}
    </div>
  );
}
