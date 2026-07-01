import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { Thermometer, Wind, FlaskConical, Wifi, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

const MapPage = () => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);

  const [nodeData, setNodeData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMapData = async () => {
    try {
      const data = await api.data.getSummary();
      if (data && data.latest_reading) {
        setNodeData({
          id: data.latest_reading.node_id || 'N/A',
          name: data.latest_reading.node_name || 'Node',
          lat: data.latest_reading.latitude ?? -2.977668,
          lng: data.latest_reading.longitude ?? 104.707112,
          temp: data.latest_reading.temperature ?? '--',
          airQuality: data.latest_reading.air_quality ?? '--',
          ph: data.latest_reading.ph ?? '--',
          rssi: data.latest_reading.rssi ?? '--',
          quality: data.latest_reading.environment_quality ?? 'Good',
        });
      }
    } catch (err) {
      console.error("Failed to fetch map data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMapData();
    const interval = setInterval(fetchMapData, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!nodeData || !mapRef.current) return;

    const initMap = async () => {
      const L = (await import('leaflet')).default;

      if (!mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapRef.current).setView([nodeData.lat, nodeData.lng], 15);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(mapInstanceRef.current);

        markerInstanceRef.current = L.marker([nodeData.lat, nodeData.lng]).addTo(mapInstanceRef.current);
      } else {
        mapInstanceRef.current.setView([nodeData.lat, nodeData.lng], 15);
        markerInstanceRef.current.setLatLng([nodeData.lat, nodeData.lng]);
      }

      markerInstanceRef.current.bindPopup(`
        <div style="min-width:200px; font-family: sans-serif;">
          <h3 style="font-weight:bold; margin:0 0 4px;">${nodeData.name}</h3>
          <div style="font-size:11px; color:#888; font-family:monospace; margin-bottom:10px;">${nodeData.id}</div>
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span style="color:#666;">🌡 Temp</span>
            <strong>${nodeData.temp}°C</strong>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span style="color:#666;">💨 AQ</span>
            <strong>${nodeData.airQuality} ppm</strong>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span style="color:#666;">🧪 pH</span>
            <strong>${nodeData.ph}</strong>
          </div>
          <div style="display:flex; justify-content:space-between;">
            <span style="color:#666;">📶 RSSI</span>
            <strong>${nodeData.rssi} dBm</strong>
          </div>
        </div>
      `);
    };

    initMap();
  }, [nodeData]);

  return (
    <div className="flex flex-col md:flex-row relative" style={{ height: 'calc(100vh - 64px)' }}>
      {isLoading && (
        <div className="absolute top-4 right-6 flex items-center gap-2 text-white text-sm z-[1000] bg-black/50 px-4 py-2 rounded-full backdrop-blur">
          <Loader2 className="w-4 h-4 animate-spin" /> Updating...
        </div>
      )}
      
      <div className="w-full md:w-80 bg-background/50 border-r border-white/5 p-4 overflow-y-auto flex-shrink-0 z-10 hidden md:block backdrop-blur-md">
        <h2 className="font-bold text-lg mb-4">Deployed Nodes</h2>
        {nodeData ? (
          <div className="space-y-3">
            <div className="bg-black/20 p-3 rounded-lg border border-white/5 hover:border-white/20 transition-colors cursor-pointer">
              <div className="font-semibold">{nodeData.name}</div>
              <div className="text-xs text-muted-foreground font-mono mt-1">{nodeData.id}</div>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1 text-xs">
                  <Wifi className={`w-3 h-3 ${nodeData.rssi > -90 ? 'text-green-500' : nodeData.rssi > -110 ? 'text-yellow-500' : 'text-red-500'}`} />
                  {nodeData.rssi} dBm
                </div>
                <div className="text-xs px-2 py-0.5 rounded bg-white/5 border border-white/10">
                  {nodeData.quality}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1"><Thermometer className="w-3 h-3" /> {nodeData.temp}°C</div>
                <div className="flex items-center gap-1"><Wind className="w-3 h-3" /> {nodeData.airQuality} ppm</div>
                <div className="flex items-center gap-1"><FlaskConical className="w-3 h-3" /> pH {nodeData.ph}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">Loading node data...</div>
        )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-grow relative" style={{ minHeight: '400px' }}>
        <div ref={mapRef} style={{ height: '100%', width: '100%' }} />

        {/* Dark theme CSS override */}
        <style dangerouslySetInnerHTML={{ __html: `
          .leaflet-tile-pane {
            filter: brightness(0.6) invert(1) contrast(3) hue-rotate(200deg) saturate(0.3) brightness(0.7);
          }
          .leaflet-container {
            background-color: #0c0f12 !important;
          }
          .leaflet-popup-content-wrapper {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(8px);
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.5);
          }
          .leaflet-control-attribution {
            background: rgba(0, 0, 0, 0.5) !important;
            color: rgba(255, 255, 255, 0.4) !important;
            font-size: 10px !important;
          }
          .leaflet-control-attribution a {
            color: rgba(255, 255, 255, 0.5) !important;
          }
        `}} />
      </div>
    </div>
  );
};

export default MapPage;
