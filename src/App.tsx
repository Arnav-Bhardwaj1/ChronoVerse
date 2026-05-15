import React, { useEffect } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { WorldMap } from './components/map/WorldMap';
import { SimulatorPanel } from './components/simulator/SimulatorPanel';
import { RiskAnalytics } from './components/dashboard/RiskAnalytics';
import { WarRoomView } from './components/resilience/WarRoomView';
import { ChronoTimeline } from './components/simulator/ChronoTimeline';
import { SentinelHQ } from './components/sentinel/SentinelHQ';
import { SentinelAnalysisView } from './components/sentinel/SentinelAnalysisView';
import { useSimulationStore } from './store/useSimulationStore';
import { useTacticalStore } from './store/useTacticalStore';
import { useDigitalTwinStore } from './store/useDigitalTwinStore';
import { DigitalTwinHQ } from './components/digital-twin/DigitalTwinHQ';
import { useAetherStore } from './store/useAetherStore';
import { AetherCommandCenter } from './components/aether/AetherCommandCenter';

function App() {
  const { viewMode, isAutoResponseActive, runStrategyIteration, locations, routes, events, globalRiskScore } = useSimulationStore();
  const { updateTacticalLoop, isTacticalLoopActive } = useTacticalStore();
  const { updateFlux, updateMacroState } = useDigitalTwinStore();
  const { tick: aetherTick, initializeFleet } = useAetherStore();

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

  // Sentinel Tactical Loop
  useEffect(() => {
    let interval: number | undefined;
    
    if (isTacticalLoopActive) {
      interval = setInterval(() => {
        updateTacticalLoop();
      }, 2000) as any;
    }

    return () => clearInterval(interval);
  }, [isTacticalLoopActive, updateTacticalLoop]);

  // Snapshot telemetry Loop
  useEffect(() => {
    const interval = setInterval(() => {
      useSimulationStore.getState().takeSnapshot();
    }, 10000); // Take snapshot every 10s

    return () => clearInterval(interval);
  }, []);

  // Digital Twin Sync Loop
  useEffect(() => {
    const interval = setInterval(() => {
      if (locations.length > 0) {
        updateFlux(locations, routes, events);
        updateMacroState(globalRiskScore);
      }
    }, 5000); // Update flux indices every 5s

    return () => clearInterval(interval);
  }, [locations, routes, events, globalRiskScore, updateFlux, updateMacroState]);

  // Aether Fleet Loop
  useEffect(() => {
    initializeFleet();
    const interval = setInterval(() => {
      aetherTick();
    }, 1000);

    return () => clearInterval(interval);
  }, [initializeFleet, aetherTick]);

  // Main View Router
  const renderView = () => {
    switch (viewMode) {
      case 'live_map':
        return (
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
        );
      case 'war_room':
        return <WarRoomView />;
      case 'sentinel_hq':
        return <SentinelHQ />;
      case 'sentinel_analysis':
        return <SentinelAnalysisView />;
      case 'digital_twin':
        return <DigitalTwinHQ />;
      case 'aether_command':
        return <AetherCommandCenter />;
      default:
        return <WorldMap />;
    }
  };

  return (
    <AppLayout>
      {renderView()}
    </AppLayout>
  );
}

export default App;
