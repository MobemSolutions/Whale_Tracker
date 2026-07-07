/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_DESCRIPTION: string;
  readonly VITE_MIN_DISPLAY_AMOUNT_USD: string;
  readonly VITE_WHALE_THRESHOLD_USD: string;
  readonly VITE_BIG_WHALE_THRESHOLD_USD: string;
  readonly VITE_MEGA_WHALE_THRESHOLD_USD: string;
  readonly VITE_TRANSACTIONS_PER_PAGE: string;
  readonly VITE_ETHERSCAN_URL: string;
  readonly VITE_MAX_WS_RECONNECT_ATTEMPTS: string;
  readonly VITE_WS_RECONNECT_DELAY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
