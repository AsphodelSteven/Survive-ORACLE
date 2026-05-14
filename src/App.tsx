import { useState } from 'react';
import { TopBar } from './components/layout/TopBar';
import { StatusBar } from './components/layout/StatusBar';
import { Sidebar } from './components/sidebar/Sidebar';
import { ChatView } from './components/chat/ChatView';
import { LibraryView } from './components/library/LibraryView';
import { usePowerMode } from './hooks/usePowerMode';
import { useStreamChat } from './hooks/useStreamChat';
import { useIndexStats } from './hooks/useIndexStats';

type View = 'chat' | 'library';

function App() {
  const [activeView, setActiveView] = useState<View>('chat');
  const [statsRefreshTick, setStatsRefreshTick] = useState(0);

  const { powerState, toggle, loading: powerLoading } = usePowerMode();
  const { messages, isStreaming, sendMessage, abort, clearMessages } = useStreamChat();
  const { stats, loading: statsLoading } = useIndexStats(statsRefreshTick);

  const refreshStats = () => setStatsRefreshTick(t => t + 1);

  return (
    <div className="flex flex-col h-screen bg-zinc-950">
      <div className="scanline-overlay" />

      <TopBar
        powerState={powerState}
        onTogglePower={toggle}
        powerLoading={powerLoading}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          stats={stats}
          loading={statsLoading}
          onRefresh={refreshStats}
        />

        <main className="flex-1 overflow-hidden">
          {activeView === 'chat' ? (
            <ChatView
              messages={messages}
              isStreaming={isStreaming}
              onSend={sendMessage}
              onAbort={abort}
              onClear={clearMessages}
            />
          ) : (
            <LibraryView
              stats={stats}
              onRefresh={refreshStats}
            />
          )}
        </main>
      </div>

      <StatusBar powerState={powerState} stats={stats} />
    </div>
  );
}

export default App;
