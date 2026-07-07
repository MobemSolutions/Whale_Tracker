const num = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && value !== undefined ? parsed : fallback;
};

export const config = {
  apiUrl: import.meta.env.VITE_API_URL || "http://localhost:3000",
  appName: import.meta.env.VITE_APP_NAME || "Whale Tracker",
  appDescription:
    import.meta.env.VITE_APP_DESCRIPTION ||
    "Track large Ethereum transactions in real time",
  minDisplayUsd: num(import.meta.env.VITE_MIN_DISPLAY_AMOUNT_USD, 10_000),
  whaleThresholdUsd: num(import.meta.env.VITE_WHALE_THRESHOLD_USD, 250_000),
  bigWhaleThresholdUsd: num(import.meta.env.VITE_BIG_WHALE_THRESHOLD_USD, 1_000_000),
  megaWhaleThresholdUsd: num(import.meta.env.VITE_MEGA_WHALE_THRESHOLD_USD, 10_000_000),
  feedLength: num(import.meta.env.VITE_TRANSACTIONS_PER_PAGE, 50),
  etherscanUrl: import.meta.env.VITE_ETHERSCAN_URL || "https://etherscan.io",
  maxReconnectAttempts: num(import.meta.env.VITE_MAX_WS_RECONNECT_ATTEMPTS, 5),
  reconnectDelay: num(import.meta.env.VITE_WS_RECONNECT_DELAY, 2000),
};

export type WhaleTier = "whale" | "big" | "mega";

export const tierOf = (valueUsd: number | undefined): WhaleTier => {
  const usd = valueUsd ?? 0;
  if (usd >= config.megaWhaleThresholdUsd) return "mega";
  if (usd >= config.bigWhaleThresholdUsd) return "big";
  return "whale";
};
