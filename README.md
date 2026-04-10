<div align="center">

# 🌐 ChronoVerse
**Enterprise Global Supply Chain & Risk Simulation Platform**

</div>

---

ChronoVerse is a state-of-the-art interactive telemetry dashboard designed for high-level logistical risk assessment. It enables users to visualize global supply chain routes, trigger simulated disruption events (such as extreme weather or labor strikes), and mathematically model the cascading delays and financial impact in real-time.

## ✨ Core Features

- **Interactive 3D WebGL Globe:** Powered by `react-globe.gl` and `three.js`, featuring an immersive dark-sky aesthetic that plots operational Hubs and interconnected shipping arcs.
- **Disruption Simulator Engine:** A scalable event system governed by `Zustand`. Trigger anomalies (e.g., "Category 5 Typhoon", "Rotterdam Port Strike") to instantly alter global route capacities.
- **Impact Analytics Dashboard:** Glassmorphic overlay panels utilizing `recharts` to track live telemetry, including real-time Financial Impact calculations and a dynamic Global Risk Profile index.
- **Premium Tactical UI:** Built without generic component libraries. It leverages pure Vanilla CSS to create a bespoke, high-performance "military dark mode" characterized by deep obsidian backgrounds, frosted glass panels, and vibrant alert accents.

## 🛠 Tech Stack

* **Core:** React 18, Vite, TypeScript
* **State Management:** Zustand
* **3D Visualization:** `react-globe.gl`, `three.js`
* **Data Visualization:** `recharts`
* **Styling:** Custom Vanilla CSS with CSS Variables
* **Icons:** `lucide-react`

## 🚀 Getting Started

To run the simulation platform locally:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Arnav-Bhardwaj1/ChronoVerse.git
   cd ChronoVerse
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Initialize simulation:** Open `http://localhost:5173` in your browser. Drag to rotate the globe and use the left panel to execute simulation scenarios.

---

<div align="center">
  <i>Developed for elite logistical resilience planning.</i>
</div>
