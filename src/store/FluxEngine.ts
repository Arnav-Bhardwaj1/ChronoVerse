/**
 * FLUX ENGINE - Advanced Logistical Resilience Logic
 * Part of the Digital Twin: Global Flux Orchestrator expansion.
 */

export interface FluxPropagationNode {
  id: string;
  weight: number;
  connections: string[];
}

export class FluxCapacitorEngine {
  /**
   * Calculates the Logistical Drag for a given route.
   * Drag is a measure of how much resistance a route offers to flow, 
   * influenced by the instability of its source and target.
   */
  static calculateLogisticalDrag(volume: number, sourceStability: number, targetStability: number): number {
    const baseDrag = 1.0 - volume;
    const instabilityFactor = ( (1.0 - sourceStability) + (1.0 - targetStability) ) / 2;
    return baseDrag + (instabilityFactor * 1.5);
  }

  /**
   * Estimates the "Time-to-Failure" for a node under current flux pressure.
   */
  static estimateNodeTTF(fluxValue: number, activeIncidentCount: number): number {
    if (fluxValue > 90 && activeIncidentCount === 0) return Infinity;
    
    const pressure = (100 - fluxValue) / 100;
    const intensity = 1.0 + (activeIncidentCount * 0.5);
    
    // Returns hours until service degradation
    return Math.max(1, (100 / (pressure * intensity + 0.1)));
  }

  /**
   * Computes the Strategic Value of a location.
   * Locations with many connections have higher strategic value.
   */
  static calculateStrategicValue(connectionCount: number, avgVolume: number, isPort: boolean): number {
    const typeMultiplier = isPort ? 2.5 : 1.0;
    return (connectionCount * 10 + avgVolume * 50) * typeMultiplier;
  }

  /**
   * Simulates a "Flux Pulse" through the network to identify bottlenecks.
   * This is a simplified Graph Theory approach.
   */
  static runFluxScan(nodes: FluxPropagationNode[], entryPoints: string[]): Record<string, number> {
    const congestionMap: Record<string, number> = {};
    const queue = [...entryPoints];
    const visited = new Set<string>();

    entryPoints.forEach(id => congestionMap[id] = 1.0);

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);

      const currentNode = nodes.find(n => n.id === currentId);
      if (!currentNode) continue;

      const flowPerConnection = (congestionMap[currentId] * currentNode.weight) / Math.max(1, currentNode.connections.length);

      currentNode.connections.forEach(connId => {
        congestionMap[connId] = (congestionMap[connId] || 0) + flowPerConnection;
        if (!visited.has(connId)) queue.push(connId);
      });
    }

    return congestionMap;
  }

  /**
   * Determines the "Resilience Index" for a regional cluster.
   */
  static calculateClusterResilience(fluxValues: number[]): number {
    if (fluxValues.length === 0) return 1.0;
    const mean = fluxValues.reduce((a, b) => a + b, 0) / fluxValues.length;
    
    // Variance suggests instability in the cluster
    const variance = fluxValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / fluxValues.length;
    const stdDev = Math.sqrt(variance);

    // High stdDev or low mean reduces resilience
    return Math.max(0, (mean / 100) - (stdDev / 50));
  }
}
