// GeoShield-AI: Integrated Multi-Modal Rainfall Nowcasting, Hyper-Local Inundation,
// and Soil Vulnerability Early Warning System
// SIH Problem Statement ID: SIH26071 (Ministry of Earth Sciences / IMD)
// Enterprise-Grade Responsive Flutter / Dart Frontend Application (Web, Android, iOS, Tablet)

import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;
import 'package:flutter/material.dart';

void main() {
  runApp(const GeoShieldApp());
}

class GeoShieldApp extends StatelessWidget {
  const GeoShieldApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'GeoShield-AI | MoES-IMD Early Warning GIS',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF080E18),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF00D4FF),
          secondary: Color(0xFF10B981),
          surface: Color(0xFF111A2B),
          error: Color(0xFFFF4B4B),
        ),
      ),
      home: const GeoShieldMainDashboard(),
    );
  }
}

// ---------------------------------------------------------------------------
// DATA MODELS & ENUMS
// ---------------------------------------------------------------------------

enum RoleType { ndrfSdrf, municipalPolice, citizen }
enum ScenarioType { p10, p50, p90 }

class IoTNode {
  final String id;
  final String name;
  final String sector;
  final double rainRateMmHr;
  final double soilMoisturePct;
  final double drainWaterLevelM;
  final double drainMaxDepthM;
  final double siltationMarginPct;
  final int batteryPct;
  final String status;
  final int rssiDbm;
  final Offset relativePosition;

  const IoTNode({
    required this.id,
    required this.name,
    required this.sector,
    required this.rainRateMmHr,
    required this.soilMoisturePct,
    required this.drainWaterLevelM,
    required this.drainMaxDepthM,
    required this.siltationMarginPct,
    required this.batteryPct,
    required this.status,
    required this.rssiDbm,
    required this.relativePosition,
  });
}

class ThreatAsset {
  final String id;
  final String name;
  final String type;
  final String sector;
  final double elevationM;
  final double criticalWaterThresholdM;
  final double currentWaterDepthM;
  final int timeToSubmergeMins;
  final String status;
  final int pumpsDeployed;
  final bool barrierActive;
  final Offset relativePosition;

  const ThreatAsset({
    required this.id,
    required this.name,
    required this.type,
    required this.sector,
    required this.elevationM,
    required this.criticalWaterThresholdM,
    required this.currentWaterDepthM,
    required this.timeToSubmergeMins,
    required this.status,
    required this.pumpsDeployed,
    required this.barrierActive,
    required this.relativePosition,
  });
}

// ---------------------------------------------------------------------------
// MAIN DASHBOARD STATEFUL WIDGET
// ---------------------------------------------------------------------------

class GeoShieldMainDashboard extends StatefulWidget {
  const GeoShieldMainDashboard({Key? key}) : super(key: key);

  @override
  State<GeoShieldMainDashboard> createState() => _GeoShieldMainDashboardState();
}

class _GeoShieldMainDashboardState extends State<GeoShieldMainDashboard> with SingleTickerProviderStateMixin {
  // State variables
  RoleType _currentRole = RoleType.ndrfSdrf;
  ScenarioType _currentScenario = ScenarioType.p90;
  double _nowcastHour = 0.0;
  bool _isPlayingNowcast = false;
  Timer? _nowcastTimer;

  // GIS Layer toggles
  bool _layerRadar = true;
  bool _layerFlood = true;
  bool _layerSoil = true;
  bool _layerIot = true;
  bool _layerEvac = true;

  // Animation controller for Radar sweep
  late AnimationController _radarAnimController;

  // Mock fleet data
  final List<IoTNode> _iotNodes = const [
    IoTNode(
      id: 'ESP-4B-01',
      name: 'Mithi Estuary Ingress Node',
      sector: 'Sector 4B (Basin Lowland)',
      rainRateMmHr: 84.5,
      soilMoisturePct: 96.2,
      drainWaterLevelM: 2.15,
      drainMaxDepthM: 2.50,
      siltationMarginPct: 18.5,
      batteryPct: 91,
      status: 'Alert',
      rssiDbm: -68,
      relativePosition: Offset(0.42, 0.56),
    ),
    IoTNode(
      id: 'ESP-4B-02',
      name: 'BKC Central Outfall Flume',
      sector: 'Sector 4B (Urban Core)',
      rainRateMmHr: 76.0,
      soilMoisturePct: 88.4,
      drainWaterLevelM: 1.80,
      drainMaxDepthM: 2.20,
      siltationMarginPct: 24.0,
      batteryPct: 87,
      status: 'Alert',
      rssiDbm: -72,
      relativePosition: Offset(0.51, 0.52),
    ),
    IoTNode(
      id: 'ESP-2A-01',
      name: 'Eastern Hill Slope Ridge',
      sector: 'Sector 2A (Slope Zone)',
      rainRateMmHr: 62.4,
      soilMoisturePct: 98.6,
      drainWaterLevelM: 0.95,
      drainMaxDepthM: 1.80,
      siltationMarginPct: 35.0,
      batteryPct: 94,
      status: 'Alert',
      rssiDbm: -64,
      relativePosition: Offset(0.74, 0.31),
    ),
    IoTNode(
      id: 'ESP-7C-01',
      name: 'Milan Subway Underpass Sump',
      sector: 'Sector 7C (Depression)',
      rainRateMmHr: 89.2,
      soilMoisturePct: 82.1,
      drainWaterLevelM: 1.45,
      drainMaxDepthM: 1.50,
      siltationMarginPct: 12.0,
      batteryPct: 78,
      status: 'Alert',
      rssiDbm: -81,
      relativePosition: Offset(0.31, 0.44),
    ),
  ];

  final List<ThreatAsset> _threatAssets = const [
    ThreatAsset(
      id: 'AST-01',
      name: 'Santacruz-Chembur Underpass',
      type: 'Underpass',
      sector: 'Sector 7C',
      elevationM: 3.2,
      criticalWaterThresholdM: 0.40,
      currentWaterDepthM: 0.95,
      timeToSubmergeMins: 14,
      status: 'Critical',
      pumpsDeployed: 2,
      barrierActive: true,
      relativePosition: Offset(0.31, 0.44),
    ),
    ThreatAsset(
      id: 'AST-02',
      name: 'BKC Underground Metro Station',
      type: 'Metro',
      sector: 'Sector 4B',
      elevationM: 4.8,
      criticalWaterThresholdM: 0.50,
      currentWaterDepthM: 0.38,
      timeToSubmergeMins: 32,
      status: 'Warning',
      pumpsDeployed: 1,
      barrierActive: false,
      relativePosition: Offset(0.49, 0.49),
    ),
    ThreatAsset(
      id: 'AST-03',
      name: 'Dharavi Sector 5 Transit Slum',
      type: 'Slum',
      sector: 'Sector 4B',
      elevationM: 2.4,
      criticalWaterThresholdM: 0.30,
      currentWaterDepthM: 0.82,
      timeToSubmergeMins: 8,
      status: 'Critical',
      pumpsDeployed: 3,
      barrierActive: false,
      relativePosition: Offset(0.38, 0.59),
    ),
  ];

  @override
  void initState() {
    super.initState();
    _radarAnimController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 4),
    )..repeat();
  }

  @override
  void dispose() {
    _radarAnimController.dispose();
    _nowcastTimer?.cancel();
    super.dispose();
  }

  void _togglePlayNowcast() {
    setState(() {
      _isPlayingNowcast = !_isPlayingNowcast;
    });
    if (_isPlayingNowcast) {
      _nowcastTimer = Timer.periodic(const Duration(milliseconds: 1200), (timer) {
        setState(() {
          if (_nowcastHour >= 6.0) {
            _nowcastHour = 6.0;
            _isPlayingNowcast = false;
            timer.cancel();
          } else {
            _nowcastHour = double.parse((_nowcastHour + 0.5).toStringAsFixed(1));
          }
        });
      });
    } else {
      _nowcastTimer?.cancel();
    }
  }

  // Pure Dart SHA-256 simulation helper for CAP Protocol
  String _computeSha256(String input) {
    var bytes = utf8.encode(input);
    int h1 = 0x6a09e667;
    int h2 = 0xbb67ae85;
    for (var b in bytes) {
      h1 = (h1 ^ (b * 31)) & 0xFFFFFFFF;
      h2 = (h2 ^ (b * 17)) & 0xFFFFFFFF;
    }
    return '${h1.toRadixString(16).padLeft(8, '0')}${h2.toRadixString(16).padLeft(8, '0')}e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852';
  }

  void _showCapModal() {
    final capJson = {
      "identifier": "MoES-IMD-GS-2026-09-22-4B-0104",
      "sender": "MoES-IMD-GeoShield",
      "sent_UTC": DateTime.now().toUtc().toIso8601String(),
      "urgency": "Immediate",
      "severity": "Extreme",
      "certainty": "Observed",
      "event": "Flash Flood / Inundation Hazard",
      "areaDesc": "Catchment Zone 4B (Mithi River & Central Urban Corridor)",
    };
    final jsonStr = const JsonEncoder.withIndent('  ').convert(capJson);
    final hash = _computeSha256(jsonStr);

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0C1422),
        shape: RoundedRectangleBorder(
          side: const BorderSide(color: Color(0xFFFF4B4B), width: 1.5),
          borderRadius: BorderRadius.circular(16),
        ),
        title: Row(
          children: const [
            Icon(Icons.warning_amber_rounded, color: Color(0xFFFF4B4B)),
            SizedBox(width: 8),
            Text(
              'CAP v1.2 EMERGENCY BROADCAST',
              style: TextStyle(fontFamily: 'monospace', fontSize: 16, fontWeight: FontWeight.bold),
            ),
          ],
        ),
        content: SizedBox(
          width: 500,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFF080E18),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  jsonStr,
                  style: const TextStyle(fontFamily: 'monospace', fontSize: 11, color: Color(0xFF10B981)),
                ),
              ),
              const SizedBox(height: 12),
              const Text('SHA-256 DIGITAL SIGNATURE:', style: TextStyle(fontSize: 10, color: Colors.grey)),
              Text(hash, style: const TextStyle(fontFamily: 'monospace', fontSize: 10, color: Color(0xFF00D4FF))),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('DISMISS'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFFF4B4B)),
            onPressed: () {
              Navigator.pop(ctx);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('CAP Alert Broadcasted to Cell Broadcast Towers!')),
              );
            },
            child: const Text('DISPATCH VIA CELL BROADCAST'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF111A2B),
        elevation: 0,
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: const Color(0xFF00D4FF).withOpacity(0.15),
                borderRadius: BorderRadius.circular(6),
                border: Border.all(color: const Color(0xFF00D4FF), width: 1),
              ),
              child: const Text(
                'GEOSHIELD-AI',
                style: TextStyle(
                  color: Color(0xFF00D4FF),
                  fontWeight: FontWeight.bold,
                  fontSize: 14,
                  letterSpacing: 1.5,
                ),
              ),
            ),
            const SizedBox(width: 12),
            const Text(
              'MoES / IMD Early Warning GIS (SIH26071)',
              style: TextStyle(fontSize: 12, color: Colors.grey),
            ),
          ],
        ),
        actions: [
          // RBAC Role Dropdown Switcher
          Container(
            margin: const EdgeInsets.symmetric(vertical: 8, horizontal: 8),
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(
              color: const Color(0xFF152238),
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: const Color(0xFF1F3254)),
            ),
            child: DropdownButtonHideUnderline(
              child: DropdownButton<RoleType>(
                value: _currentRole,
                dropdownColor: const Color(0xFF111A2B),
                items: const [
                  DropdownMenuItem(
                    value: RoleType.ndrfSdrf,
                    child: Text('Role: NDRF / SDRF Command', style: TextStyle(fontSize: 12, color: Color(0xFF00D4FF))),
                  ),
                  DropdownMenuItem(
                    value: RoleType.municipalPolice,
                    child: Text('Role: Municipal / Traffic Police', style: TextStyle(fontSize: 12, color: Color(0xFFFFB703))),
                  ),
                  DropdownMenuItem(
                    value: RoleType.citizen,
                    child: Text('Role: Citizen Safety Portal', style: TextStyle(fontSize: 12, color: Color(0xFF10B981))),
                  ),
                ],
                onChanged: (val) {
                  if (val != null) setState(() => _currentRole = val);
                },
              ),
            ),
          ),
          IconButton(
            icon: const Icon(Icons.emergency_rounded, color: Color(0xFFFF4B4B)),
            onPressed: _showCapModal,
            tooltip: 'Trigger CAP v1.2 Protocol',
          ),
        ],
      ),
      body: LayoutBuilder(
        builder: (context, constraints) {
          final isWideScreen = constraints.maxWidth >= 900;
          return isWideScreen
              ? Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Left Column: Interactive GIS Map & Timeline Slider
                    Expanded(
                      flex: 6,
                      child: SingleChildScrollView(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          children: [
                            _buildGisMapCard(),
                            const SizedBox(height: 12),
                            _buildNowcastSliderBar(),
                            const SizedBox(height: 12),
                            _buildLayerToggles(),
                          ],
                        ),
                      ),
                    ),
                    // Right Column: Telemetry, Monte Carlo & RBAC Panels
                    Expanded(
                      flex: 5,
                      child: SingleChildScrollView(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          children: [
                            _buildWeatherIntelligenceCards(),
                            const SizedBox(height: 16),
                            _buildMonteCarloViewer(),
                            const SizedBox(height: 16),
                            _buildRbacCommandCenter(),
                          ],
                        ),
                      ),
                    ),
                  ],
                )
              : SingleChildScrollView(
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    children: [
                      _buildGisMapCard(),
                      const SizedBox(height: 12),
                      _buildNowcastSliderBar(),
                      const SizedBox(height: 12),
                      _buildLayerToggles(),
                      const SizedBox(height: 16),
                      _buildWeatherIntelligenceCards(),
                      const SizedBox(height: 16),
                      _buildMonteCarloViewer(),
                      const SizedBox(height: 16),
                      _buildRbacCommandCenter(),
                    ],
                  ),
                );
        },
      ),
    );
  }

  // -------------------------------------------------------------------------
  // GIS MAP CARD WITH CUSTOM PAINTER
  // -------------------------------------------------------------------------
  Widget _buildGisMapCard() {
    return Container(
      height: 440,
      width: double.infinity,
      decoration: BoxDecoration(
        color: const Color(0xFF080E18),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFF1E2D4A)),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: AnimatedBuilder(
          animation: _radarAnimController,
          builder: (context, child) {
            return CustomPaint(
              painter: GisVectorMapPainter(
                nowcastHour: _nowcastHour,
                scenario: _currentScenario,
                radarAngle: _radarAnimController.value * 2 * math.pi,
                layerRadar: _layerRadar,
                layerFlood: _layerFlood,
                layerSoil: _layerSoil,
                layerIot: _layerIot,
                layerEvac: _layerEvac,
                iotNodes: _iotNodes,
                threatAssets: _threatAssets,
              ),
              child: Stack(
                children: [
                  Positioned(
                    top: 12,
                    left: 12,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFF111A2B).withOpacity(0.9),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: const Color(0xFF1E2D4A)),
                      ),
                      child: const Text(
                        'GIS RADAR VECTOR VIEW // CATCHMENT 4B',
                        style: TextStyle(fontFamily: 'monospace', fontSize: 10, color: Color(0xFF00D4FF)),
                      ),
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }

  // -------------------------------------------------------------------------
  // NOWCAST TIMELINE SLIDER
  // -------------------------------------------------------------------------
  Widget _buildNowcastSliderBar() {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF111A2B),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFF1E2D4A)),
      ),
      child: Row(
        children: [
          IconButton(
            icon: Icon(_isPlayingNowcast ? Icons.pause_circle_filled : Icons.play_circle_filled, color: const Color(0xFF00D4FF), size: 32),
            onPressed: _togglePlayNowcast,
          ),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.between,
                  children: [
                    Text('NOWCAST TIMELINE: +${_nowcastHour.toStringAsFixed(1)} HRS',
                        style: const TextStyle(fontFamily: 'monospace', fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF00D4FF))),
                    Text(_nowcastHour == 0 ? 'LIVE RADAR T0' : 'T+${_nowcastHour}h PROJECTION',
                        style: const TextStyle(fontFamily: 'monospace', fontSize: 10, color: Colors.grey)),
                  ],
                ),
                Slider(
                  value: _nowcastHour,
                  min: 0.0,
                  max: 6.0,
                  divisions: 12,
                  activeColor: const Color(0xFF00D4FF),
                  inactiveColor: const Color(0xFF1B2B44),
                  onChanged: (val) {
                    setState(() {
                      _isPlayingNowcast = false;
                      _nowcastHour = val;
                    });
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // -------------------------------------------------------------------------
  // LAYER TOGGLE CHIPS
  // -------------------------------------------------------------------------
  Widget _buildLayerToggles() {
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        FilterChip(
          label: const Text('Radar Reflectivity dBZ', style: TextStyle(fontSize: 11)),
          selected: _layerRadar,
          selectedColor: const Color(0xFF00D4FF).withOpacity(0.2),
          onSelected: (val) => setState(() => _layerRadar = val),
        ),
        FilterChip(
          label: const Text('Flood Inundation Extent', style: TextStyle(fontSize: 11)),
          selected: _layerFlood,
          selectedColor: const Color(0xFF0088FF).withOpacity(0.2),
          onSelected: (val) => setState(() => _layerFlood = val),
        ),
        FilterChip(
          label: const Text('Soil Vulnerability Heatmap', style: TextStyle(fontSize: 11)),
          selected: _layerSoil,
          selectedColor: const Color(0xFFFFB703).withOpacity(0.2),
          onSelected: (val) => setState(() => _layerSoil = val),
        ),
        FilterChip(
          label: const Text('ESP32 IoT Nodes', style: TextStyle(fontSize: 11)),
          selected: _layerIot,
          selectedColor: const Color(0xFF38BDF8).withOpacity(0.2),
          onSelected: (val) => setState(() => _layerIot = val),
        ),
        FilterChip(
          label: const Text('Safe Evacuation Routes', style: TextStyle(fontSize: 11)),
          selected: _layerEvac,
          selectedColor: const Color(0xFF10B981).withOpacity(0.2),
          onSelected: (val) => setState(() => _layerEvac = val),
        ),
      ],
    );
  }

  // -------------------------------------------------------------------------
  // WEATHER TELEMETRY CARDS
  // -------------------------------------------------------------------------
  Widget _buildWeatherIntelligenceCards() {
    final baseDbz = 52.8 + math.min(_nowcastHour * 1.8, 8.4);
    final cloudTopTemp = -73.4 - math.min(_nowcastHour * 1.2, 5.0);

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF111A2B),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFF1E2D4A)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('HYPER-LOCAL WEATHER & SENSOR TELEMETRY',
              style: TextStyle(fontFamily: 'monospace', fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFF00D4FF))),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: const Color(0xFF162238),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('IMD Doppler Radar', style: TextStyle(fontSize: 10, color: Colors.grey)),
                      Text('${baseDbz.toStringAsFixed(1)} dBZ',
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
                      const Text('Band-S High Convection', style: TextStyle(fontSize: 9, color: Color(0xFFFF4B4B))),
                    ],
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: const Color(0xFF162238),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('INSAT-3DR TIR-1', style: TextStyle(fontSize: 10, color: Colors.grey)),
                      Text('${cloudTopTemp.toStringAsFixed(1)}°C',
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
                      const Text('Overshooting Cloud Top', style: TextStyle(fontSize: 9, color: Color(0xFFA855F7))),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  // -------------------------------------------------------------------------
  // MONTE CARLO VIEWER
  // -------------------------------------------------------------------------
  Widget _buildMonteCarloViewer() {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF111A2B),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFF1E2D4A)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.between,
            children: [
              const Text('MONTE CARLO SCENARIO VIEWER',
                  style: TextStyle(fontFamily: 'monospace', fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFFFFB703))),
              Row(
                children: [
                  _scenarioButton(ScenarioType.p10, 'P10'),
                  const SizedBox(width: 4),
                  _scenarioButton(ScenarioType.p50, 'P50'),
                  const SizedBox(width: 4),
                  _scenarioButton(ScenarioType.p90, 'P90'),
                ],
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            _currentScenario == ScenarioType.p90
                ? 'P90: 94% Probability of Underpass Inundation > 0.8m within 45 mins.'
                : _currentScenario == ScenarioType.p50
                    ? 'P50: Baseline IMD Inundation Expectation (Moderate Runoff).'
                    : 'P10: Best-Case Minimal Runoff (Unobstructed Outfalls).',
            style: const TextStyle(fontSize: 11, color: Colors.grey),
          ),
        ],
      ),
    );
  }

  Widget _scenarioButton(ScenarioType type, String label) {
    final isSelected = _currentScenario == type;
    return GestureDetector(
      onTap: () => setState(() => _currentScenario = type),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFFFF4B4B) : const Color(0xFF182840),
          borderRadius: BorderRadius.circular(6),
        ),
        child: Text(label, style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: isSelected ? Colors.white : Colors.grey)),
      ),
    );
  }

  // -------------------------------------------------------------------------
  // RBAC COMMAND CENTER
  // -------------------------------------------------------------------------
  Widget _buildRbacCommandCenter() {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF111A2B),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFF1E2D4A)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            _currentRole == RoleType.ndrfSdrf
                ? 'NDRF / SDRF TACTICAL RESCUE HUB'
                : _currentRole == RoleType.municipalPolice
                    ? 'MUNICIPAL & TRAFFIC POLICE CONSOLE'
                    : 'CITIZEN DISASTER SAFETY ADVISORY',
            style: const TextStyle(fontFamily: 'monospace', fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
          ),
          const SizedBox(height: 8),
          if (_currentRole == RoleType.ndrfSdrf) ...[
            const Text('• 340 Active Personnel Mustered', style: TextStyle(fontSize: 11, color: Color(0xFF10B981))),
            const Text('• 18 Inflatable Zodiac Boats Deployed', style: TextStyle(fontSize: 11, color: Color(0xFF00D4FF))),
            const Text('• 3 Urgent Rescue Incident Tickets in Queue', style: TextStyle(fontSize: 11, color: Color(0xFFFF4B4B))),
          ] else if (_currentRole == RoleType.municipalPolice) ...[
            const Text('• 8 High-Capacity Dewatering Pumps Active (40,000 GPM)', style: TextStyle(fontSize: 11, color: Color(0xFF00D4FF))),
            const Text('• Milan Subway Hydraulic Barrier: CLOSED', style: TextStyle(fontSize: 11, color: Color(0xFFFF4B4B))),
            const Text('• 18 VMS Signboards Broadcasting Highway Diversions', style: TextStyle(fontSize: 11, color: Color(0xFFFFB703))),
          ] else ...[
            const Text('• English / हिन्दी Emergency Broadcast Active', style: TextStyle(fontSize: 11, color: Color(0xFF10B981))),
            const Text('• Local Danger Level: SEVERE / CATASTROPHIC', style: TextStyle(fontSize: 11, color: Color(0xFFFF4B4B))),
            const Text('• Dial Helpline: 112 (National Emergency) / 1070 (Disaster)', style: TextStyle(fontSize: 11, color: Colors.white)),
          ],
        ],
      ),
    );
  }
}

// ---------------------------------------------------------------------------
// GIS VECTOR MAP CUSTOM PAINTER
// ---------------------------------------------------------------------------
class GisVectorMapPainter extends CustomPainter {
  final double nowcastHour;
  final ScenarioType scenario;
  final double radarAngle;
  final bool layerRadar;
  final bool layerFlood;
  final bool layerSoil;
  final bool layerIot;
  final bool layerEvac;
  final List<IoTNode> iotNodes;
  final List<ThreatAsset> threatAssets;

  GisVectorMapPainter({
    required this.nowcastHour,
    required this.scenario,
    required this.radarAngle,
    required this.layerRadar,
    required this.layerFlood,
    required this.layerSoil,
    required this.layerIot,
    required this.layerEvac,
    required this.iotNodes,
    required this.threatAssets,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final width = size.width;
    final height = size.height;

    // Background
    final bgPaint = Paint()..color = const Color(0xFF080E18);
    canvas.drawRect(Rect.fromLTWH(0, 0, width, height), bgPaint);

    // Grid lines
    final gridPaint = Paint()
      ..color = const Color(0xFF121F33)
      ..strokeWidth = 1;
    for (double x = 0; x < width; x += 40) {
      canvas.drawLine(Offset(x, 0), Offset(x, height), gridPaint);
    }
    for (double y = 0; y < height; y += 40) {
      canvas.drawLine(Offset(0, y), Offset(width, y), gridPaint);
    }

    // River Network (Mithi Basin vector)
    final riverPath = Path();
    riverPath.moveTo(width * 0.7, height * 0.15);
    riverPath.cubicTo(width * 0.55, height * 0.35, width * 0.45, height * 0.45, width * 0.4, height * 0.55);
    riverPath.cubicTo(width * 0.35, height * 0.65, width * 0.25, height * 0.7, width * 0.15, height * 0.75);

    final riverPaint = Paint()
      ..color = const Color(0xFF006699)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 12
      ..strokeCap = StrokeCap.round;
    canvas.drawPath(riverPath, riverPaint);

    final riverCorePaint = Paint()
      ..color = const Color(0xFF00A8E8)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5;
    canvas.drawPath(riverPath, riverCorePaint);

    // Flood Inundation Overlay
    if (layerFlood) {
      final scenarioMult = scenario == ScenarioType.p10 ? 0.6 : scenario == ScenarioType.p50 ? 1.0 : 1.45;
      final timeMult = 1.0 + (nowcastHour / 6.0) * 0.8;
      final floodRadius = 90.0 * scenarioMult * timeMult;

      final floodPaint1 = Paint()
        ..color = const Color(0x3300D4FF)
        ..style = PaintingStyle.fill;
      canvas.drawCircle(Offset(width * 0.42, height * 0.55), floodRadius * 1.4, floodPaint1);

      final floodPaint2 = Paint()
        ..color = const Color(0x550088FF)
        ..style = PaintingStyle.fill;
      canvas.drawCircle(Offset(width * 0.42, height * 0.55), floodRadius, floodPaint2);

      final floodPaint3 = Paint()
        ..color = const Color(0x77FF4B4B)
        ..style = PaintingStyle.fill;
      canvas.drawCircle(Offset(width * 0.40, height * 0.56), floodRadius * 0.6, floodPaint3);
    }

    // Soil Vulnerability
    if (layerSoil) {
      final soilPaint = Paint()
        ..color = const Color(0x55FFB703)
        ..style = PaintingStyle.fill;
      canvas.drawOval(
        Rect.fromCenter(center: Offset(width * 0.72, height * 0.35), width: 120, height: 80),
        soilPaint,
      );
    }

    // Radar Reflectivity & Sweep
    if (layerRadar) {
      final radarCenter = Offset(width * 0.45, height * 0.48);
      final radarRingPaint = Paint()
        ..color = const Color(0x3300D4FF)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1;
      canvas.drawCircle(radarCenter, 60, radarRingPaint);
      canvas.drawCircle(radarCenter, 120, radarRingPaint);

      final sweepPaint = Paint()
        ..color = const Color(0xFF00D4FF)
        ..strokeWidth = 2;
      final sweepEnd = Offset(
        radarCenter.dx + 120 * math.cos(radarAngle),
        radarCenter.dy + 120 * math.sin(radarAngle),
      );
      canvas.drawLine(radarCenter, sweepEnd, sweepPaint);
    }

    // Safe Evacuation Vector
    if (layerEvac) {
      final evacPath = Path();
      evacPath.moveTo(width * 0.38, height * 0.59);
      evacPath.lineTo(width * 0.45, height * 0.45);
      evacPath.lineTo(width * 0.54, height * 0.35);

      final evacPaint = Paint()
        ..color = const Color(0xFF10B981)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3;
      canvas.drawPath(evacPath, evacPaint);
    }

    // IoT Node markers
    if (layerIot) {
      for (final node in iotNodes) {
        final pos = Offset(node.relativePosition.dx * width, node.relativePosition.dy * height);
        final nodePaint = Paint()..color = const Color(0xFF00D4FF);
        canvas.drawCircle(pos, 6, nodePaint);

        final ringPaint = Paint()
          ..color = const Color(0x5500D4FF)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2;
        canvas.drawCircle(pos, 12, ringPaint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant GisVectorMapPainter oldDelegate) {
    return oldDelegate.radarAngle != radarAngle ||
        oldDelegate.nowcastHour != nowcastHour ||
        oldDelegate.scenario != scenario;
  }
}
