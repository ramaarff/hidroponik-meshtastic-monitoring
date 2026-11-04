import React, { useState, useEffect } from 'react';
import { Thermometer, Droplets, Wind, FlaskConical, Sun, CloudRain, Wifi, Brain, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

// Initial fallback state (used briefly during loading or if no data)
const initialNodeState = {
  id: '!043a62ec',
  name: 'Main Hydroponic Node',
  temp: '--',
  humidity: '--',
  airQuality: '--',
  ph: '--',
  isRaining: false,
  rssi: '--',
  snr: '--',
  quality: 'Unknown'
};

// Reusable card component
const TelemetryCard = ({ title, icon: Icon, value, unit, description }) => (
  <div className="bg-[#111315]/80 border border-white/5 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden backdrop-blur-sm shadow-xl hover:-translate-y-1 hover:border-green-500/30 hover:shadow-[0_10px_40px_rgba(34,197,94,0.12)] group">
    <div className="relative z-10">
      <div className="flex justify-between items-start mb-6">
        <h3 className="text-base font-outfit font-semibold text-muted-foreground tracking-tight group-hover:text-green-400/80 transition-colors">{title}</h3>
        <div className="w-8 h-8 rounded-lg bg-black/40 flex items-center justify-center border border-white/5 shadow-inner group-hover:border-green-500/30 transition-colors">
          <Icon className="w-4 h-4 text-muted-foreground group-hover:text-green-400 transition-colors" />
        </div>
      </div>
      <div className="mb-4 flex items-baseline">
        <span className="text-4xl font-bold font-outfit text-foreground tracking-tight">{value}</span>
        {unit && <span className="text-sm font-inter font-medium text-muted-foreground ml-2 uppercase tracking-wide">{unit}</span>}
      </div>
      <p className="text-sm font-inter text-muted-foreground/70 leading-relaxed mb-2 line-clamp-3">
        {description}
      </p>
    </div>
  </div>
);

const Dashboard = () => {
  const [node, setNode] = useState(initialNodeState);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSummary = async () => {
    try {
      setError('');
      const data = await api.data.getNodes();
      if (data && data.length > 0) {
        const nodeData = data[0];
        setNode({
          id: nodeData.node_id,
          name: 'Main Hydroponic Node',
          temp: nodeData.latest_reading?.temperature ?? '--',
          humidity: nodeData.latest_reading?.humidity ?? '--',
          airQuality: nodeData.latest_reading?.air_quality ?? '--',
          ph: nodeData.latest_reading?.water_ph ?? '--',
          isRaining: nodeData.latest_reading?.is_raining ?? false,
          rssi: nodeData.latest_reading?.rssi ?? '--',
          snr: nodeData.latest_reading?.snr ?? '--',
          quality: nodeData.latest_reading?.environment_quality ?? 'Unknown'
        });
      }
    } catch (err) {
      console.error("Failed to fetch summary:", err);
      setError('Failed to load latest data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchSummary();

    // Poll every 30 minutes (30 * 60 * 1000 ms)
    const interval = setInterval(fetchSummary, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getQualityColor = (quality) => {
    switch (quality) {
      case 'Great':
      case 'GREAT': return 'text-emerald-400';
      case 'Good':
      case 'GOOD': return 'text-green-500';
      case 'Normal':
      case 'NORMAL': return 'text-yellow-400';
      case 'Bad':
      case 'BAD': return 'text-orange-400';
      case 'Need Attention':
      case 'NEED ATTENTION': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="min-h-full relative pb-12">
      <div className="max-w-7xl mx-auto px-6 pt-8 relative z-10">
        {isLoading && (
          <div className="absolute top-4 right-6 flex items-center gap-2 text-primary text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Fetching latest data...
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
            {error}
          </div>
        )}

        {/* Top Header Card */}
        <div className="bg-[#0b0c0e]/90 border border-green-500/30 rounded-2xl p-6 mb-6 shadow-[0_0_40px_rgba(34,197,94,0.05)] flex flex-col md:flex-row gap-6 justify-between items-start md:items-center relative overflow-hidden backdrop-blur-md">
          <div className="flex gap-5 relative z-10 items-start">
            <div className="relative shrink-0">
              <div className="w-16 h-16 bg-[#15171a] border border-white/5 shadow-inner rounded-xl flex items-center justify-center">
                <Brain className={`w-8 h-8 ${getQualityColor(node.quality)} drop-shadow-[0_0_8px_currentColor]`} />
              </div>
              <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${getQualityColor(node.quality).replace('text-', 'bg-')} border-2 border-[#0b0c0e] shadow-[0_0_8px_currentColor]`}></div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Brain className={`w-3 h-3 ${getQualityColor(node.quality)}`} />
                <span className={`text-[9px] font-mono font-bold tracking-widest uppercase ${getQualityColor(node.quality)}`}>
                  Cognitive Machine Classification Outcomes
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold font-outfit mb-2 tracking-tight">
                LightGBM Environment Score: <span className={`${getQualityColor(node.quality)} drop-shadow-[0_0_12px_currentColor]`}>{node.quality}</span>
              </h2>
              <p className="text-xs text-muted-foreground/70 max-w-2xl leading-relaxed">
                Environmental safety variables calculated via LightGBM tree boosters using: BME680, Barometric, IAQ registers, and water quality probe metrics.
              </p>
            </div>
          </div>
        </div>

        {/* Telemetry Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <TelemetryCard
            title="BME680 System Temperature"
            icon={Thermometer}
            value={node.temp}
            unit="°C"
            description="Continuous atmospheric thermometer tracking regional ambient heat indexes. Crucial feature for environment health trees."
          />
          <TelemetryCard
            title="Atmospheric Relative Moisture"
            icon={Droplets}
            value={node.humidity}
            unit="%"
            description="Relative atmospheric moisture tracker. Precursor metric identifying local precipitation indices and dew-threshold markers."
          />
          <TelemetryCard
            title="Volatile IAQ Index"
            icon={Wind}
            value={node.airQuality}
            unit="AQI"
            description="Index of air purification. Sensed via IAQ gas resistance arrays. Diagnostic indicates gaseous and volatile elements. Gas..."
          />
          <TelemetryCard
            title="Water pH Quality Index"
            icon={FlaskConical}
            value={node.ph}
            unit="pH"
            description="Potable water level monitoring electrode. Provides automated validation identifying corrosive acidity or heavy mineral..."
          />
          <TelemetryCard
            title="Physical Weather Condition"
            icon={node.isRaining ? CloudRain : Sun}
            value={node.isRaining ? "Raining" : "Not Raining"}
            unit=""
            description="Instant optical precipitation indicators tracking localized storm cells or clear skies. Determines predictive models weights."
          />
          <TelemetryCard
            title="RF Link Quality Index"
            icon={Wifi}
            value={node.rssi}
            unit="dBm"
            description={`RF tracking parameters. RSSI: ${node.rssi} dBm. SNR: ${node.snr} dB. Monitored strictly to predict coverage dropouts.`}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
