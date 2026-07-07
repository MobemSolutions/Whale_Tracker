export interface Transaction {
  hash: string;
  blockNumber: number;
  from: string;
  to: string;
  valueEth: number;
  valueUsd?: number;
  timestamp: number;
}

export interface HealthStats {
  status: string;
  timestamp: string;
  websocket: { connectedClients: number };
  ethereum: {
    enabled: boolean;
    blocksProcessed: number;
    whalesDetected: number;
    totalVolume: number;
    ethPrice: number;
    whaleThreshold: number;
    connectedClients: number;
  };
}
