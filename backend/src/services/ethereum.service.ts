import { Alchemy, Network, Utils } from "alchemy-sdk";
import { WebSocketService } from "./websocket.service";

interface WhaleTransaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  valueEth: number;
  valueUsd: number;
  blockNumber: number;
  timestamp: number;
}

export class EthereumService {
  private alchemy: Alchemy | null = null;
  private wsService: WebSocketService;
  private whaleThreshold: number;
  private ethPriceUsd: number = 0;
  private processedTxs: Set<string> = new Set();
  public readonly enabled: boolean;
  private stats = {
    blocksProcessed: 0,
    whalesDetected: 0,
    totalVolume: 0,
  };

  constructor(wsService: WebSocketService) {
    this.wsService = wsService;
    this.whaleThreshold = parseFloat(
      process.env.WHALE_THRESHOLD_ETH || "100"
    );

    const apiKey = process.env.ALCHEMY_API_KEY;
    this.enabled = Boolean(apiKey);

    if (!apiKey) {
      console.warn(
        "⚠️  ALCHEMY_API_KEY not set — Ethereum monitoring is disabled."
      );
      console.warn(
        "   Get a free key at https://dashboard.alchemy.com/ and set it in backend/.env"
      );
      return;
    }

    this.alchemy = new Alchemy({
      apiKey,
      network: Network.ETH_MAINNET,
    });

    console.log("✅ Ethereum service initialized");
    console.log(`🐋 Whale threshold: ${this.whaleThreshold} ETH`);
  }

  /** Confirms the Alchemy API key is valid and returns the latest block number. */
  public async testConnection(): Promise<number> {
    if (!this.alchemy) {
      throw new Error("Ethereum service is disabled (no ALCHEMY_API_KEY)");
    }
    return this.alchemy.core.getBlockNumber();
  }

  async start() {
    if (!this.alchemy) return;

    console.log("👂 Starting Ethereum monitoring...");

    // Update ETH price
    await this.updateEthPrice();
    setInterval(() => this.updateEthPrice(), 5 * 60 * 1000);

    // Listen to new blocks
    console.log("🔗 Setting up block listener...");

    this.alchemy.ws.on("block", async (blockNumber: number) => {
      console.log(`\n📦 NEW BLOCK: ${blockNumber}`);
      await this.processBlock(blockNumber);
    });

    // Test connection
    const latestBlock = await this.alchemy.core.getBlockNumber();
    console.log(`✅ Connected to Ethereum! Latest block: ${latestBlock}`);
    console.log("✅ Monitoring active!");

    // Process current block immediately
    await this.processBlock(latestBlock);
  }

  private async updateEthPrice() {
    try {
      const response = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd"
      );
      const data = await response.json();
      this.ethPriceUsd = data.ethereum.usd;
      console.log(`💰 ETH price updated: $${this.ethPriceUsd.toFixed(2)}`);
    } catch (error) {
      console.error("❌ Failed to fetch ETH price:", error);
      this.ethPriceUsd = 2000; // Fallback
    }
  }

  private async processBlock(blockNumber: number) {
    if (!this.alchemy) return;

    try {
      console.log(`⏳ Fetching block ${blockNumber}...`);

      const blockWithTxs = await this.alchemy.core.getBlockWithTransactions(
        blockNumber
      );

      if (!blockWithTxs || !blockWithTxs.transactions) {
        console.log(`⚠️ Block ${blockNumber} has no transactions`);
        return;
      }

      this.stats.blocksProcessed++;
      const txCount = blockWithTxs.transactions.length;
      console.log(`📦 Block ${blockNumber}: ${txCount} transactions`);

      let whalesInBlock = 0;
      let largeTransactions = 0;

      for (const tx of blockWithTxs.transactions) {
        // Skip already processed
        if (this.processedTxs.has(tx.hash)) continue;

        // Skip 0 value
        if (!tx.value || tx.value.toString() === "0") continue;

        const valueEth = parseFloat(Utils.formatEther(tx.value));

        // Log large transactions (>10 ETH)
        if (valueEth >= 100) {
          largeTransactions++;
          console.log(`   💎 Large tx: ${valueEth.toFixed(2)} ETH (${tx.hash.slice(0, 10)}...)`);
        }

        // Detect whales
        if (valueEth >= this.whaleThreshold) {
          whalesInBlock++;
          this.stats.whalesDetected++;
          this.stats.totalVolume += valueEth;

          const whaleTransaction: WhaleTransaction = {
            hash: tx.hash,
            from: tx.from,
            to: tx.to || "Contract Creation",
            value: tx.value.toString(),
            valueEth,
            valueUsd: valueEth * this.ethPriceUsd,
            blockNumber,
            timestamp: Date.now(),
          };

          console.log(`\n🐋 ═══════════════════════════════════`);
          console.log(`🐋 WHALE DETECTED!`);
          console.log(`   💰 Amount: ${valueEth.toFixed(2)} ETH ($${whaleTransaction.valueUsd.toLocaleString()})`);
          console.log(`   📤 From: ${tx.from}`);
          console.log(`   📥 To: ${tx.to}`);
          console.log(`   🔗 Hash: ${tx.hash}`);
          console.log(`🐋 ═══════════════════════════════════\n`);

          this.processedTxs.add(tx.hash);
          this.wsService.broadcastWhaleTransaction(whaleTransaction);
        }
      }

      if (largeTransactions > 0) {
        console.log(`   ✅ Found ${largeTransactions} transactions >100 ETH`);
      }

      if (whalesInBlock > 0) {
        console.log(`🎉 ${whalesInBlock} whale(s) found in block ${blockNumber}\n`);
      } else {
        console.log(`   ℹ️ No whales in this block\n`);
      }

      // Clean old processed txs (keep last 1000)
      if (this.processedTxs.size > 1000) {
        const txArray = Array.from(this.processedTxs);
        this.processedTxs = new Set(txArray.slice(-1000));
      }

    } catch (error) {
      console.error(`❌ Error processing block ${blockNumber}:`, error);
    }
  }

  public getStats() {
    return {
      ...this.stats,
      enabled: this.enabled,
      ethPrice: this.ethPriceUsd,
      whaleThreshold: this.whaleThreshold,
      connectedClients: this.wsService.getConnectedClientsCount(),
    };
  }
}
