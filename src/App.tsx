import React, { useEffect } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { WorldMap } from './components/map/WorldMap';
import { SimulatorPanel } from './components/simulator/SimulatorPanel';
import { RiskAnalytics } from './components/dashboard/RiskAnalytics';
import { WarRoomView } from './components/resilience/WarRoomView';
import { ChronoTimeline } from './components/simulator/ChronoTimeline';
import { useSimulationStore } from './store/useSimulationStore';

function App() {
  const { viewMode, isAutoResponseActive, runStrategyIteration } = useSimulationStore();

  // Strategy Execution Loop
  useEffect(() => {
    let interval: number | undefined;
    
    if (isAutoResponseActive) {
      interval = setInterval(() => {
        runStrategyIteration();
      }, 3000) as any;
    }

    return () => clearInterval(interval);
  }, [isAutoResponseActive, runStrategyIteration]);

  // Snapshot telemetry Loop
  useEffect(() => {
    const interval = setInterval(() => {
      useSimulationStore.getState().takeSnapshot();
    }, 10000); // Take snapshot every 10s

    return () => clearInterval(interval);
  }, []);

  return (
    <AppLayout>
      {viewMode === 'live_map' ? (
        <>
          {/* Background Layer: 3D Map */}
          <WorldMap />
          
          {/* Overlay Layer: Panels */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex justify-between">
            <div className="pointer-events-auto h-full overflow-hidden shrink-0">
              <SimulatorPanel />
            </div>
            
            <div className="pointer-events-auto h-full overflow-hidden shrink-0">
              <RiskAnalytics />
            </div>
          </div>
          
          <ChronoTimeline />
        </>
      ) : (
        <WarRoomView />
      )}
    </AppLayout>
  );
}

export default App;
