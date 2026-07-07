import { useEffect } from "react";
import { Header } from "./components/Header";
import { StatsBar } from "./components/StatsBar";
import { TransactionFeed } from "./components/TransactionFeed";
import { SidePanel } from "./components/SidePanel";
import { useWebSocket } from "./hooks/useWebSocket";
import { config } from "./lib/config";

function App() {
  const { connectionState, connectedClients, transactions, stats } =
    useWebSocket(config.apiUrl);

  useEffect(() => {
    document.title = config.appName;
  }, []);

  return (
    <div className="app-shell">
      <Header
        connectionState={connectionState}
        connectedClients={connectedClients}
      />
      <StatsBar stats={stats} />
      <main className="app-main">
        <TransactionFeed
          transactions={transactions}
          monitoringEnabled={stats?.enabled ?? true}
        />
        <SidePanel />
      </main>
    </div>
  );
}

export default App;
