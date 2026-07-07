import { useEffect } from "react";
import { Header } from "./components/Header";
import { StatsBar } from "./components/StatsBar";
import { TransactionFeed } from "./components/TransactionFeed";
import { SidePanel } from "./components/SidePanel";
import { useWebSocket } from "./hooks/useWebSocket";
import { useHealth } from "./hooks/useHealth";
import { config } from "./lib/config";

function App() {
  const { connectionState, connectedClients, transactions } = useWebSocket(
    config.apiUrl
  );
  const health = useHealth(config.apiUrl);

  useEffect(() => {
    document.title = config.appName;
  }, []);

  return (
    <div className="app-shell">
      <Header
        connectionState={connectionState}
        connectedClients={connectedClients}
      />
      <StatsBar health={health} />
      <main className="app-main">
        <TransactionFeed
          transactions={transactions}
          monitoringEnabled={health?.ethereum.enabled ?? true}
        />
        <SidePanel />
      </main>
    </div>
  );
}

export default App;
