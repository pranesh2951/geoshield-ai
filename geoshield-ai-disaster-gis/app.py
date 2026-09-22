import streamlit as st
import plotly.graph_objects as go
import numpy as np
import pandas as pd
import json
import hashlib
from datetime import datetime, timezone

# -----------------------------------------------------------------------------
# PAGE CONFIGURATION - TACTICAL DARK THEME FOR GEOSHIELD-AI (SIH26071)
# -----------------------------------------------------------------------------
st.set_page_config(
    page_title="GeoShield-AI | MoES-IMD Early Warning GIS",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Custom Tactical CSS Injection for Military/Disaster GIS HUD aesthetic
st.markdown("""
<style>
    /* Dark GIS Theme */
    .stApp {
        background-color: #080E18;
        color: #E2E8F0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    
    /* Top Bar Card */
    .tactical-header {
        background: linear-gradient(90deg, #0B1322 0%, #111A2B 100%);
        border: 1px solid #1A2E4E;
        border-radius: 12px;
        padding: 14px 20px;
        margin-bottom: 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }
    
    .hud-chip {
        display: inline-block;
        padding: 3px 8px;
        border-radius: 4px;
        font-family: monospace;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.5px;
    }
    
    .chip-cyan {
        background: rgba(0, 212, 255, 0.15);
        color: #00D4FF;
        border: 1px solid rgba(0, 212, 255, 0.4);
    }
    
    .chip-red {
        background: rgba(255, 75, 75, 0.15);
        color: #FF6B6B;
        border: 1px solid rgba(255, 75, 75, 0.4);
    }
    
    .chip-green {
        background: rgba(16, 185, 129, 0.15);
        color: #10B981;
        border: 1px solid rgba(16, 185, 129, 0.4);
    }

    /* Metric cards */
    .metric-box {
        background: #111A2B;
        border: 1px solid #1E2D4A;
        border-radius: 10px;
        padding: 12px 16px;
    }
    
    /* Action & Status Badges */
    .badge-critical {
        background: #7F1D1D;
        color: #FECACA;
        padding: 2px 6px;
        border-radius: 4px;
        font-weight: bold;
        font-size: 10px;
    }
    .badge-warning {
        background: #78350F;
        color: #FDE68A;
        padding: 2px 6px;
        border-radius: 4px;
        font-weight: bold;
        font-size: 10px;
    }
    .badge-nominal {
        background: #064E3B;
        color: #A7F3D0;
        padding: 2px 6px;
        border-radius: 4px;
        font-weight: bold;
        font-size: 10px;
    }
</style>
""", unsafe_allow_html=True)

# -----------------------------------------------------------------------------
# SESSION STATE INITIALIZATION
# -----------------------------------------------------------------------------
if 'threat_assets' not in st.session_state:
    st.session_state.threat_assets = [
        {"id": "AST-01", "name": "Santacruz-Chembur Link Underpass", "type": "Underpass", "sector": "Sector 7C", "criticalWaterM": 0.40, "currentWaterM": 0.95, "timeMins": 14, "status": "critical", "pumps": 2, "barrier": True},
        {"id": "AST-02", "name": "BKC Underground Metro Station Line 3", "type": "Metro", "sector": "Sector 4B", "criticalWaterM": 0.50, "currentWaterM": 0.38, "timeMins": 32, "status": "warning", "pumps": 1, "barrier": False},
        {"id": "AST-03", "name": "Dharavi Sector 5 Transit Slum", "type": "Slum", "sector": "Sector 4B", "criticalWaterM": 0.30, "currentWaterM": 0.82, "timeMins": 8, "status": "critical", "pumps": 3, "barrier": False},
        {"id": "AST-04", "name": "Milan Subway Arterial Vehicular Dip", "type": "Underpass", "sector": "Sector 7C", "criticalWaterM": 0.35, "currentWaterM": 1.15, "timeMins": 5, "status": "critical", "pumps": 4, "barrier": True},
        {"id": "AST-05", "name": "Kurla 220kV Electrical Grid Substation", "type": "Substation", "sector": "Sector 2B", "criticalWaterM": 0.60, "currentWaterM": 0.22, "timeMins": 55, "status": "nominal", "pumps": 1, "barrier": False},
        {"id": "AST-06", "name": "Sion Municipal Trauma Care Hospital", "type": "Hospital", "sector": "Sector 4B", "criticalWaterM": 0.45, "currentWaterM": 0.28, "timeMins": 42, "status": "warning", "pumps": 2, "barrier": False},
    ]

if 'rescue_tickets' not in st.session_state:
    st.session_state.rescue_tickets = [
        {"id": "TKT-901", "priority": "red", "sector": "Sector 4B (Dharavi Transit)", "victims": 6, "desc": "Ground-floor tenements submerged to window sill; elderly couple requiring stretcher evacuation.", "status": "pending", "unit": None},
        {"id": "TKT-902", "priority": "red", "sector": "Sector 7C (Milan Subway Underpass)", "victims": 2, "desc": "BEST feeder bus stalled in 1.15m water; passengers trapped on roof racks.", "status": "dispatched", "unit": "NDRF Quick Response Team 4"},
        {"id": "TKT-903", "priority": "yellow", "sector": "Sector 2B (Kurla Railway Colony)", "victims": 4, "desc": "Storm drain surcharge spilling into residential courtyards; transformer sparking.", "status": "pending", "unit": None},
    ]

if 'crowdsourced_reports' not in st.session_state:
    st.session_state.crowdsourced_reports = []

# -----------------------------------------------------------------------------
# SIDEBAR CONTROLS & RBAC ROLE SWITCHER
# -----------------------------------------------------------------------------
with st.sidebar:
    st.markdown("""
    <div style="display:flex; align-items:center; gap:8px; margin-bottom:12px;">
        <span style="font-size:24px;">🛡️</span>
        <div>
            <h3 style="margin:0; color:#00D4FF; font-family:monospace; font-weight:800; letter-spacing:1px;">GEOSHIELD-AI</h3>
            <p style="margin:0; font-size:10px; color:#94A3B8; font-family:monospace;">MoES / IMD • SIH26071</p>
        </div>
    </div>
    """, unsafe_allow_html=True)
    
    st.markdown("---")
    
    # Role-Based Access Control Switcher
    st.markdown("### 👤 Operational Role (RBAC)")
    current_role = st.selectbox(
        "Select Active Persona Console",
        options=["NDRF / SDRF Command", "Municipal & Traffic Police", "Public / Citizen Safety Portal"],
        index=0
    )
    
    st.markdown("---")
    
    # Timeline Nowcast Scrubber
    st.markdown("### ⏱️ Nowcast Scrubber (0–6 Hours)")
    nowcast_hour = st.slider(
        "Simulation Lead Time (Hours)",
        min_value=0.0,
        max_value=6.0,
        value=0.0,
        step=0.5,
        format="+%.1fh"
    )
    st.caption(f"Currently simulating T0 + {nowcast_hour}h compound rain & surge envelope.")
    
    st.markdown("---")
    
    # Uncertainty Scenario
    st.markdown("### 🎲 Monte Carlo Risk Envelope")
    scenario = st.radio(
        "Confidence Scenario",
        options=["P10 (Best-Case / 10th Pct)", "P50 (Expected Baseline)", "P90 (Worst-Case Cloudburst)"],
        index=2
    )
    
    st.markdown("---")
    
    # GIS Layer Toggles
    st.markdown("### 🗺️ GIS Vector Layers")
    layer_radar = st.checkbox("IMD Doppler Radar dBZ Sweep", value=True)
    layer_flood = st.checkbox("Dynamic Flood Inundation Extent", value=True)
    layer_soil = st.checkbox("Soil Vulnerability / Slope Liquefaction", value=True)
    layer_iot = st.checkbox("ESP32 IoT Mesh Nodes", value=True)
    layer_evac = st.checkbox("Safe Evacuation Corridors", value=True)
    
    st.markdown("---")
    st.caption("⚡ Powered by Streamlit Community Cloud • Free Tier Deployment Ready")

# -----------------------------------------------------------------------------
# TOP HUD BAR
# -----------------------------------------------------------------------------
col_header_left, col_header_right = st.columns([3, 1])

with col_header_left:
    st.markdown("""
    <div style="background:#111A2B; border:1px solid #1E2D4A; border-radius:10px; padding:12px 18px; margin-bottom:12px;">
        <div style="display:flex; align-items:center; gap:10px;">
            <span class="hud-chip chip-cyan">SIH26071</span>
            <span class="hud-chip chip-red">LIVE CATCHMENT 4B: MITHI BASIN</span>
            <span class="hud-chip chip-green">IoT MESH ONLINE (8 NODES)</span>
        </div>
        <p style="margin:6px 0 0 0; font-size:12px; color:#94A3B8; font-family:monospace;">
            Ministry of Earth Sciences (MoES) / IMD Integrated Rainfall Nowcast, Hyper-Local Inundation & Soil Liquefaction Defense System
        </p>
    </div>
    """, unsafe_allow_html=True)

with col_header_right:
    now_utc = datetime.now(timezone.utc).strftime("%H:%M:%S UTC")
    st.markdown(f"""
    <div style="background:#111A2B; border:1px solid #1E2D4A; border-radius:10px; padding:12px; text-align:center; margin-bottom:12px;">
        <span style="font-size:11px; color:#94A3B8; font-family:monospace;">SOC CLOCK</span>
        <div style="font-size:16px; font-weight:bold; color:#00D4FF; font-family:monospace;">{now_utc}</div>
        <span style="font-size:10px; color:#10B981; font-family:monospace;">OPERATIONAL TIER 1</span>
    </div>
    """, unsafe_allow_html=True)

# -----------------------------------------------------------------------------
# WEATHER INTELLIGENCE & SENSOR TELEMETRY METRICS
# -----------------------------------------------------------------------------
dbz_val = round(52.8 + min(nowcast_hour * 1.8, 8.4), 1)
cloud_temp = round(-73.4 - min(nowcast_hour * 1.2, 5.0), 1)
runoff_cusecs = int(1420 + nowcast_hour * 280)
soil_sat = round(94.2 + min(nowcast_hour * 0.9, 5.2), 1)

c1, c2, c3, c4 = st.columns(4)
with c1:
    st.metric(label="📡 Doppler Radar Reflectivity", value=f"{dbz_val} dBZ", delta=f"+{round(nowcast_hour * 1.8, 1)} dBZ (Band-S)", delta_color="inverse")
with c2:
    st.metric(label="🛰️ INSAT-3DR Cloud Top", value=f"{cloud_temp} °C", delta="Overshooting Top (-80C threshold)", delta_color="inverse")
with c3:
    st.metric(label="🌊 Estuary Discharge Flux", value=f"{runoff_cusecs} m³/s", delta="Tide Gate Lock @ 16:30 IST", delta_color="inverse")
with c4:
    st.metric(label="⛰️ Hill Slope Soil Moisture", value=f"{soil_sat}%", delta="Critical Liquefaction Danger", delta_color="inverse")

# -----------------------------------------------------------------------------
# MAIN SPLIT LAYOUT: GIS MAP (LEFT) & MONTE CARLO RISK DEFENSE (RIGHT)
# -----------------------------------------------------------------------------
left_col, right_col = st.columns([7, 5])

# -----------------------
# LEFT: GIS MAP PLOTLY
# -----------------------
with left_col:
    st.subheader("🗺️ Interactive Catchment GIS Radar & Inundation Map")
    
    # Build Tactical Plotly Map Canvas
    fig = go.Figure()
    
    # 1. Base Grid Background
    fig.update_layout(
        plot_bgcolor="#080E18",
        paper_bgcolor="#0C1422",
        xaxis=dict(showgrid=True, gridcolor="#132034", zeroline=False, range=[0, 100], title="Catchment Grid Easting (km)"),
        yaxis=dict(showgrid=True, gridcolor="#132034", zeroline=False, range=[0, 100], title="Catchment Grid Northing (km)"),
        margin=dict(l=20, r=20, t=30, b=20),
        height=500,
        legend=dict(
            orientation="h",
            yanchor="bottom",
            y=1.02,
            xanchor="right",
            x=1,
            font=dict(size=10, color="#CBD5E1")
        )
    )
    
    # 2. Mithi River Hydrological Flowline
    river_x = [85, 70, 58, 48, 42, 35, 25, 12]
    river_y = [20, 35, 48, 55, 62, 68, 72, 75]
    fig.add_trace(go.Scatter(
        x=river_x, y=river_y,
        mode="lines",
        line=dict(color="#00D4FF", width=6, shape="spline"),
        name="Mithi River Hydro Flowline",
        hoverinfo="text",
        text=["Estuary Outfall (Mahim Bay)" if i == 7 else f"Mithi River Station #{i+1}" for i in range(len(river_x))]
    ))
    
    # 3. Dynamic Flood Inundation Zone
    if layer_flood:
        scenario_mult = 0.6 if "P10" in scenario else (1.0 if "P50" in scenario else 1.5)
        flood_rad = 12 * scenario_mult * (1.0 + (nowcast_hour / 6.0) * 0.8)
        
        # Outer Inundation (Shallow 0.2m)
        fig.add_shape(
            type="circle",
            xref="x", yref="y",
            x0=42 - flood_rad, y0=58 - flood_rad,
            x1=42 + flood_rad, y1=58 + flood_rad,
            fillcolor="rgba(0, 212, 255, 0.20)",
            line=dict(color="#00D4FF", width=1, dash="dot"),
        )
        # Deep Submergence Zone (>1.0m)
        fig.add_shape(
            type="circle",
            xref="x", yref="y",
            x0=42 - (flood_rad * 0.55), y0=58 - (flood_rad * 0.55),
            x1=42 + (flood_rad * 0.55), y1=58 + (flood_rad * 0.55),
            fillcolor="rgba(255, 75, 75, 0.45)",
            line=dict(color="#FF4B4B", width=2),
        )
        fig.add_trace(go.Scatter(
            x=[42], y=[58],
            mode="text",
            text=[f"🌊 Inundation Core: {round(0.8 + (nowcast_hour*0.25)*scenario_mult, 2)}m"],
            textposition="top center",
            showlegend=False
        ))

    # 4. Soil Liquefaction Hazard Zone
    if layer_soil:
        fig.add_shape(
            type="rect",
            x0=65, y0=68, x1=85, y1=88,
            fillcolor="rgba(255, 183, 3, 0.25)",
            line=dict(color="#FFB703", width=2, dash="dash"),
        )
        fig.add_trace(go.Scatter(
            x=[75], y=[78],
            mode="text",
            text=["⚠️ High Liquefaction Zone (Eastern Slope)"],
            textposition="middle center",
            showlegend=False
        ))

    # 5. Radar Sweep Rings
    if layer_radar:
        for r in [20, 40]:
            fig.add_shape(
                type="circle",
                x0=50 - r, y0=50 - r, x1=50 + r, y1=50 + r,
                line=dict(color="rgba(0, 212, 255, 0.25)", width=1, dash="dot")
            )
        fig.add_trace(go.Scatter(
            x=[50, 50 + 40 * np.cos(np.pi / 4)],
            y=[50, 50 + 40 * np.sin(np.pi / 4)],
            mode="lines",
            line=dict(color="#00D4FF", width=2),
            name="IMD Doppler Radar Beam (35km)"
        ))

    # 6. ESP32 IoT Mesh Nodes
    if layer_iot:
        iot_x = [42, 51, 74, 31]
        iot_y = [56, 52, 31, 44]
        iot_labels = ["ESP-4B-01 (Mithi Estuary)", "ESP-4B-02 (BKC Central)", "ESP-2A-01 (Slope Ridge)", "ESP-7C-01 (Milan Underpass)"]
        fig.add_trace(go.Scatter(
            x=iot_x, y=iot_y,
            mode="markers+text",
            marker=dict(symbol="diamond", size=11, color="#38BDF8", line=dict(color="#FFFFFF", width=1.5)),
            text=["Node 1", "Node 2", "Node 3", "Node 4"],
            textposition="bottom right",
            hovertext=iot_labels,
            name="ESP32 IoT Sensors"
        ))

    # 7. Safe Evacuation Paths & Shelters
    if layer_evac:
        # Shelter locations
        sh_x = [30, 68]
        sh_y = [75, 55]
        fig.add_trace(go.Scatter(
            x=sh_x, y=sh_y,
            mode="markers+text",
            marker=dict(symbol="star", size=14, color="#10B981", line=dict(color="#FFFFFF", width=2)),
            text=["🏫 Sion Shelter", "🏢 BKC Relief Hub"],
            textposition="top right",
            name="Safe Shelters (Elevated)"
        ))
        # Corridors
        fig.add_trace(go.Scatter(
            x=[42, 35, 30], y=[58, 68, 75],
            mode="lines",
            line=dict(color="#10B981", width=3, dash="dot"),
            name="Safe Evacuation Corridor"
        ))
    
    st.plotly_chart(fig, use_container_width=True)
    
    # Legend Explanation Bar
    st.caption("🟢 Green Star = Elevated Safe Shelters | 🔷 Cyan Diamond = Active ESP32 Mesh | 🔴 Red Ring = High Submergence Core")

# -----------------------
# RIGHT: UNCERTAINTY & DEFENSE
# -----------------------
with right_col:
    st.subheader("🎲 Monte Carlo Uncertainty & Risk Engine")
    
    p90_prob = min(99, int(68 + nowcast_hour * 5.2))
    p50_prob = min(95, int(42 + nowcast_hour * 4.8))
    p10_prob = max(10, int(18 + nowcast_hour * 2.0))
    
    st.markdown(f"""
    <div style="background:#111A2B; border:1px solid #1E2D4A; border-radius:10px; padding:12px; margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-weight:bold; color:#FFB703;">Compound Hazard Probability</span>
            <span class="hud-chip chip-red">{p90_prob}% RISK</span>
        </div>
        <div style="margin-top:8px;">
            <div style="display:flex; justify-content:space-between; font-size:11px; color:#94A3B8; margin-bottom:3px;">
                <span>P90 (Worst-Case Cloudburst):</span>
                <span style="color:#FF4B4B; font-weight:bold;">{p90_prob}%</span>
            </div>
            <div style="background:#080E18; border-radius:4px; height:6px; overflow:hidden;">
                <div style="background:#FF4B4B; width:{p90_prob}%; height:100%;"></div>
            </div>
            
            <div style="display:flex; justify-content:space-between; font-size:11px; color:#94A3B8; margin-top:6px; margin-bottom:3px;">
                <span>P50 (Ensemble Mean Baseline):</span>
                <span style="color:#FFB703; font-weight:bold;">{p50_prob}%</span>
            </div>
            <div style="background:#080E18; border-radius:4px; height:6px; overflow:hidden;">
                <div style="background:#FFB703; width:{p50_prob}%; height:100%;"></div>
            </div>

            <div style="display:flex; justify-content:space-between; font-size:11px; color:#94A3B8; margin-top:6px; margin-bottom:3px;">
                <span>P10 (Minimal Outfall Runoff):</span>
                <span style="color:#10B981; font-weight:bold;">{p10_prob}%</span>
            </div>
            <div style="background:#080E18; border-radius:4px; height:6px; overflow:hidden;">
                <div style="background:#10B981; width:{p10_prob}%; height:100%;"></div>
            </div>
        </div>
    </div>
    """, unsafe_allow_html=True)

    st.subheader("🛡️ Critical Infrastructure Defense Console")
    
    # Interactive asset defense actions
    for i, asset in enumerate(st.session_state.threat_assets[:3]):
        st.markdown(f"""
        <div style="background:#0E1726; border:1px solid #1C2C45; border-radius:8px; padding:10px; margin-bottom:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong style="color:#FFFFFF; font-size:13px;">{asset['name']}</strong>
                <span class="{'badge-critical' if asset['status']=='critical' else 'badge-warning'}">{asset['status'].upper()}</span>
            </div>
            <div style="font-size:11px; color:#94A3B8; margin-top:4px;">
                Water Depth: <span style="color:#00D4FF; font-weight:bold;">{asset['currentWaterM']}m</span> (Threshold: {asset['criticalWaterM']}m) • Submergence ETA: <span style="color:#FF4B4B; font-weight:bold;">{asset['timeMins']} mins</span>
            </div>
        </div>
        """, unsafe_allow_html=True)
        
        btn_col1, btn_col2 = st.columns(2)
        with btn_col1:
            if st.button(f"Deploy Dewatering Pump (+1)", key=f"pump_{asset['id']}"):
                asset['pumps'] += 1
                asset['currentWaterM'] = max(0.1, round(asset['currentWaterM'] - 0.15, 2))
                asset['timeMins'] += 15
                st.success(f"Deployed pump to {asset['id']}. Water reduced by 0.15m!")
                st.rerun()
        with btn_col2:
            barrier_label = "Lower Flood Barrier" if asset['barrier'] else "Raise Hydraulic Barrier"
            if st.button(barrier_label, key=f"barrier_{asset['id']}"):
                asset['barrier'] = not asset['barrier']
                asset['timeMins'] += (25 if asset['barrier'] else -25)
                st.info(f"Updated barrier state for {asset['id']}!")
                st.rerun()

# -----------------------------------------------------------------------------
# ROLE-BASED OPERATIONAL COMMAND PANELS
# -----------------------------------------------------------------------------
st.markdown("---")

if "NDRF" in current_role:
    st.subheader("🚒 NDRF / SDRF Tactical Rescue Hub")
    col_ndrf1, col_ndrf2 = st.columns([7, 5])
    
    with col_ndrf1:
        st.markdown("#### High-Priority Water Rescue Incident Tickets")
        for ticket in st.session_state.rescue_tickets:
            with st.container():
                st.markdown(f"""
                <div style="background:#111A2B; border-left:4px solid {'#FF4B4B' if ticket['priority']=='red' else '#FFB703'}; border-radius:8px; padding:12px; margin-bottom:8px;">
                    <div style="display:flex; justify-content:space-between;">
                        <span style="font-family:monospace; font-weight:bold; color:#00D4FF;">{ticket['id']} • {ticket['sector']}</span>
                        <span style="font-size:11px; color:#A7F3D0; font-family:monospace;">STATUS: {ticket['status'].upper()}</span>
                    </div>
                    <p style="margin:4px 0; font-size:12px; color:#CBD5E1;">{ticket['desc']}</p>
                    <div style="font-size:11px; color:#94A3B8;">Victims Trapped: <strong>{ticket['victims']} people</strong></div>
                </div>
                """, unsafe_allow_html=True)
                
                if ticket['status'] == 'pending':
                    if st.button(f"⚡ Dispatch Quick Response Unit to {ticket['id']}", key=f"tkt_{ticket['id']}"):
                        ticket['status'] = 'dispatched'
                        ticket['unit'] = 'NDRF Rescue Unit 2 (Zodiac Boat #4)'
                        st.success(f"Rescue team dispatched to {ticket['id']}!")
                        st.rerun()

    with col_ndrf2:
        st.markdown("#### Rescue Fleet Staging Matrix")
        st.write("• **Total Active Personnel:** 340 Jawans & Officers Mustered")
        st.write("• **Inflatable Zodiac Rescue Boats:** 18 Deployed / 6 Reserved")
        st.write("• **Amphibious ARV Carriers:** 4 Active along Western Express Highway")
        st.write("• **Emergency Radio Channel:** VHF Tactical 156.800 MHz (Channel 16)")

elif "Municipal" in current_role:
    st.subheader("🚧 Municipal Corporation & Traffic Police Command Console")
    m_col1, m_col2 = st.columns(2)
    
    with m_col1:
        st.markdown("#### Stormwater Dewatering Pump Network")
        st.write("• **Total High-Capacity Pumps:** 24 Operational")
        st.write("• **Total Discharge Rate:** 48,000 GPM (Gallons/Min)")
        st.write("• **Estuary Flood Gates:** Gate 1-4 Open (High Tide Lock in 45m)")
        
        if st.button("🚨 Emergency All-Pumps Max RPM Override"):
            st.warning("Emergency signal sent to all 24 pumping stations: MAX OVERDRIVE ENGAGED.")

    with m_col2:
        st.markdown("#### Variable Messaging Highway Signs (VMS)")
        st.info("VMS Sign 1 (WEH Kalanagar): 'MILAN SUBWAY INUNDATED > 1.0M. DIVERT VIA BKC CONNECTOR.'")
        st.info("VMS Sign 2 (Sion Flyover): 'EASTERN EXPRESSWAY SLOW RUNOFF. REDUCE SPEED TO 30 KM/H.'")

else:
    # Public / Citizen Safety Portal
    st.subheader("📢 Public / Citizen Safety & Disaster Telemetry Portal")
    cit_col1, cit_col2 = st.columns([6, 6])
    
    with cit_col1:
        st.markdown("""
        <div style="background:#1B1315; border:1px solid #FF4B4B; border-radius:10px; padding:16px; margin-bottom:12px;">
            <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-size:22px;">⚠️</span>
                <h4 style="margin:0; color:#FF4B4B; font-family:monospace;">IMD FLASH FLOOD EMERGENCY ADVISORY</h4>
            </div>
            <p style="margin:8px 0; font-size:13px; color:#FEE2E2;">
                <strong>English:</strong> Extreme cloudburst detected over Mithi Catchment. Stay on elevated floors. Avoid Milan Subway, Kurla Station, and BKC Lowlands.
            </p>
            <p style="margin:8px 0; font-size:13px; color:#FEE2E2;">
                <strong>हिन्दी (Hindi):</strong> मीठी नदी जलग्रहण क्षेत्र में भारी बादल फटने की चेतावनी। कृपया निचले इलाकों से दूर रहें और सुरक्षित आश्रयों में शरण लें।
            </p>
            <div style="font-size:12px; color:#FCA5A5; font-family:monospace; margin-top:8px;">
                🚨 Emergency Numbers: <strong>112 (National)</strong> | <strong>1077 (Disaster Control)</strong>
            </div>
        </div>
        """, unsafe_allow_html=True)

    with cit_col2:
        st.markdown("#### 📸 Report Local Flooding / Trapped Citizens")
        with st.form("citizen_report_form"):
            c_name = st.text_input("Your Name / Citizen Handle", value="Citizen Reporter")
            c_phone = st.text_input("Mobile Contact (SMS Verification)", value="+91 98200 XXXXX")
            c_sector = st.selectbox("Catchment Sector", options=["Sector 4B (Dharavi)", "Sector 7C (Milan Subway)", "Sector 2B (Kurla)", "Sector 2A (Slope)"])
            c_depth = st.slider("Estimated Water Depth (cm)", 5, 250, 60, step=5)
            c_trapped = st.checkbox("URGENT: Citizens actively trapped or needing medical evacuation", value=False)
            c_notes = st.text_area("Situation Description", placeholder="e.g. Water entering houses, stalled cars, power lines damaged...")
            
            submitted = st.form_submit_button("Submit Crowdsourced Telemetry")
            if submitted:
                new_rep = {
                    "id": f"CROWD-{np.random.randint(1000, 9999)}",
                    "reporter": c_name,
                    "phone": c_phone,
                    "sector": c_sector,
                    "depth_cm": c_depth,
                    "trapped": c_trapped,
                    "notes": c_notes,
                    "time": datetime.now().strftime("%H:%M:%S")
                }
                st.session_state.crowdsourced_reports.append(new_rep)
                if c_trapped:
                    st.session_state.rescue_tickets.insert(0, {
                        "id": f"TKT-{np.random.randint(100, 999)}",
                        "priority": "red",
                        "sector": c_sector,
                        "victims": 3,
                        "desc": f"[CITIZEN SOS]: {c_notes} (Water Depth: {c_depth}cm)",
                        "status": "pending",
                        "unit": None
                    })
                st.success("✅ Report ingested and forwarded to NDRF Quick Response Dispatch!")

# -----------------------------------------------------------------------------
# CAP v1.2 COMMON ALERTING PROTOCOL CRYPTOGRAPHIC BROADCAST
# -----------------------------------------------------------------------------
st.markdown("---")
st.subheader("🔐 OASIS Common Alerting Protocol (CAP v1.2) Engine")

with st.expander("View OASIS CAP v1.2 JSON Payload & SHA-256 Digital Signature"):
    cap_payload = {
        "identifier": f"MoES-IMD-GS-{datetime.now().strftime('%Y%m%d')}-4B-0104",
        "sender": "MoES-IMD-GeoShield-AI",
        "sent_UTC": datetime.now(timezone.utc).isoformat(),
        "status": "Actual",
        "msgType": "Alert",
        "scope": "Public",
        "info": {
            "category": "Met",
            "event": "Flash Flood & Inundation Warning",
            "urgency": "Immediate",
            "severity": "Extreme",
            "certainty": "Observed",
            "area": {
                "areaDesc": "Mithi Catchment Zone 4B & Milan Subway Arterial Corridor",
                "polygon": "19.065,72.845 19.080,72.855 19.072,72.870 19.055,72.850"
            },
            "parameter": [
                {"valueName": "NowcastHorizon", "value": f"+{nowcast_hour}h"},
                {"valueName": "DopplerReflectivity_dBZ", "value": str(dbz_val)},
                {"valueName": "RiskScenario", "value": scenario}
            ]
        }
    }
    
    json_str = json.dumps(cap_payload, indent=2)
    sha256_hash = hashlib.sha256(json_str.encode('utf-8')).hexdigest()
    
    st.code(json_str, language="json")
    st.markdown(f"**Cryptographic Non-Repudiation SHA-256 Hash:** `{sha256_hash}`")
    
    if st.button("📡 Transmit CAP v1.2 Alert to Cell Broadcast Towers"):
        st.success(f"CAP Alert {cap_payload['identifier']} broadcasted to 14 telecom cell towers in Catchment 4B!")

# -----------------------------------------------------------------------------
# FOOTER
# -----------------------------------------------------------------------------
st.markdown("""
<div style="text-align:center; padding:20px; font-family:monospace; font-size:11px; color:#64748B; border-top:1px solid #142338; margin-top:30px;">
    GeoShield-AI Disaster GIS • Ministry of Earth Sciences (MoES) / IMD & NDRF Unified Early Warning System<br/>
    SIH Problem Statement ID: SIH26071 • Streamlit Community Cloud Edition (app.py)
</div>
""", unsafe_allow_html=True)
