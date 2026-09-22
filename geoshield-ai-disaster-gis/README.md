# GeoShield-AI (SIH26071) - Streamlit Community Cloud Deployment Guide

This repository contains the complete free-tier hostable **Streamlit** application for **GeoShield-AI: Integrated Multi-Modal Rainfall Nowcasting, Hyper-Local Inundation, and Soil Vulnerability Early Warning System (MoES / IMD - SIH26071)**.

## How to Host on Streamlit Community Cloud for FREE

1. **Push this repository to GitHub** (public or private).
2. Go to [share.streamlit.io](https://share.streamlit.io/) and log in with your GitHub account.
3. Click **"New app"**.
4. Configure the deployment settings:
   - **Repository:** `your-username/your-repo`
   - **Branch:** `main`
   - **Main file path:** `app.py`
5. Click **"Deploy!"**. Streamlit will automatically read `requirements.txt` and launch your live URL in under 2 minutes.

## Core Files in this Repo
- `app.py`: The complete, single-file interactive Streamlit application (Doppler Radar, Nowcasting 0-6h, Monte Carlo Risk Envelopes, Multi-Role RBAC, Asset Defense, Crowdsourcing, and CAP v1.2 OASIS broadcasts).
- `requirements.txt`: Python package requirements (`streamlit`, `plotly`, `pandas`, `numpy`, `requests`).
- `.streamlit/config.toml`: Preconfigured tactical dark theme and server settings.
