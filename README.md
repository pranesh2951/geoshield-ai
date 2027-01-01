# GeoShield AI — Disaster GIS & Simulation Suite

Consolidated geospatial disaster intelligence interface and simulation environment built by **Team Grus Minions (`grusminions`)**.

## Architecture (Simulated)

```mermaid
flowchart LR
    GIS["Disaster GIS Interface\n(geoshield-ai-disaster-gis/)"] <--> Sim["Hazard & Evacuation Simulation\n(simulation/geoshield-ai_simulation/)"]
    Sim --> Engine["simulationEngine.ts\n(Monte Carlo & Radar Nowcast)"]
    GIS --> Alerts["CAP Alert & RBAC Action Views\n(Simulated)"]
```

> **Simulation Notice:** Geospatial alerts, radar nowcasting, and evacuation routing in this repository use **mock/simulated datasets** for R&D demonstration. See [rainguard-ai](https://github.com/pranesh2951/rainguard-ai) for the live Cloudflare Worker platform.

## Repository Structure

- `geoshield-ai-disaster-gis/` — Disaster GIS frontend/application code
- `simulation/` — Simulation environment merged from `geo_shield_simulation` (history preserved)
- `.github/workflows/ci.yml` — Automated Python syntax CI check

## Technology Stack

TypeScript · React · Dart · Python · HTML · CSS

## Validation & Status

- **Maturity:** `Prototype`
- **CI:** Python `compileall` workflow passing on `main`. Cached `.pyc` artifacts removed and gitignored.

## Attribution & License

Original authorship: **Team Grus Minions (`grusminions`)** with commit history preserved via `git subtree`. See [ATTRIBUTION.md](./ATTRIBUTION.md) and [LICENSE](./LICENSE) (Apache-2.0).
