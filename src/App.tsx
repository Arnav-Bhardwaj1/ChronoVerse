import React from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { WorldMap } from './components/map/WorldMap';
import { SimulatorPanel } from './components/simulator/SimulatorPanel';
import { RiskAnalytics } from './components/dashboard/RiskAnalytics';

function App() {
  return (
    <AppLayout>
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
    </AppLayout>
  );
}

export default App;
