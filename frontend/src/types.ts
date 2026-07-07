export interface Transaction {
  hash: string;
  blockNumber: number;
  from: string;
  to: string;
  valueEth: number;
  valueUsd?: number;
  timestamp: number;
}

export interface Stats {
  enabled: boolean;
  blocksProcessed: number;
  whalesDetected: number;
  totalVolume: number;
  ethPrice: number;
  whaleThreshold: number;
  connectedClients: number;
}
