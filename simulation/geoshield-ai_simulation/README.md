# Project GeoShield-AI: Stage 1 High-Fidelity Simulation & Command Dashboard
**Ministry of Earth Sciences (MoES) / India Meteorological Department (IMD)**  
**Smart India Hackathon (SIH) Problem Statement ID:** SIH26071

## Overview
GeoShield-AI is a deterministic, self-contained geospatial AI simulation engine & tactical command center.
It features:
1. **Multi-Source Ingest & Spatio-Temporal Nowcasting (0-6h horizon)**: Deep learning ConvLSTM / U-Net precipitation advection vector over a ~1 km spatial domain (50x50 grid).
2. **Coupled Topographic Inundation Dynamics**: 2D digital elevation model (DEM), slope gradients, soil saturation thresholds, and drainage outflow capacities.
3. **Soil Vulnerability Index (SVI) & Slope Shear Hazard**: Geotechnical Factor of Safety (FS) for landslide and liquefaction risk coupled with live ESP32 edge telemetry (48 nodes).
4. **Uncertainty-Aware Monte Carlo Simulation (N=500)**: Stochastic variance on rainfall volume, soil porosity, and drainage clogging, providing P10/P50/P90 exceedance envelopes and 0-6h fan charts.
5. **Dynamic Evacuation Routing (GIS Network Graph)**: Evaluates road edge closures against local water depth matrix (depth > 0.3m marked submerged) and computes shortest safe routes via Dijkstra pathfinding.
6. **Common Alerting Protocol (CAP v1.2) & Multi-Agency Dispatch**: Role-based tactical consoles (NDRF/SDRF, Municipal/Police, Public Citizen) and cryptographic SHA-256 signed CAP JSON alert payload exports.

---

## Running with Streamlit

### Prerequisites
- Python 3.9+
- Standard packages in `requirements.txt`:
  ```bash
  pip install -r requirements.txt
  ```

### Launch Command
```bash
streamlit run app.py
```

Open your browser at `http://localhost:8501`.
No API keys, external databases, or heavy C-GIS libraries (GDAL/Fiona) are needed.
