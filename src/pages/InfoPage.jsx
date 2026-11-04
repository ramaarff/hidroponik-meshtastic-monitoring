import React from 'react';
import { Network, Database, Cpu, Brain, Zap } from 'lucide-react';

const InfoPage = () => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-12 text-center md:text-left">
        <h1 className="text-3xl font-bold mb-4">Project Information</h1>
        <p className="text-muted-foreground text-lg max-w-2xl">
          AsOne Hydroponic Monitoring System leverages Meshtastic IoT and Edge AI to provide comprehensive visibility into garden health.
        </p>
      </div>

      <div className="space-y-8">
        
        {/* Architecture Section */}
        <section className="glass-card p-8 rounded-2xl">
          <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
            <Network className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">System Architecture</h2>
          </div>
          <div className="bg-black/30 border border-white/5 rounded-xl p-6 mb-6 flex items-center justify-center min-h-[200px]">
             {/* Mock Architecture Diagram */}
             <div className="text-center text-muted-foreground">
               <div className="flex items-center justify-center gap-4 flex-wrap text-sm font-mono">
                  <div className="p-3 border border-dashed border-white/20 rounded bg-white/5">LoRa32 Nodes</div>
                  <span>→</span>
                  <div className="p-3 border border-dashed border-white/20 rounded bg-white/5">Meshtastic Mesh (919MHz)</div>
                  <span>→</span>
                  <div className="p-3 border border-dashed border-white/20 rounded bg-white/5">MQTT Broker</div>
                  <span>→</span>
                  <div className="p-3 border border-dashed border-white/20 rounded bg-white/5">Backend & DB</div>
                  <span>→</span>
                  <div className="p-3 border border-primary/40 rounded bg-primary/10 text-primary">Web Dashboard</div>
               </div>
             </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
             <div>
               <h3 className="font-semibold text-foreground mb-2">Data Transmission</h3>
               <p>Each LoRa32 node transmits a payload every 30 minutes. The system uses the LongFast channel setting over the MY_919 frequency plan.</p>
             </div>
             <div>
               <h3 className="font-semibold text-foreground mb-2">Data Storage</h3>
               <p>Telemetry is pushed via MQTT, processed by a LightGBM classification worker, and persisted in a PostgreSQL database.</p>
             </div>
          </div>
        </section>

        {/* Sensor Specs */}
        <section className="glass-card p-8 rounded-2xl">
          <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
            <Cpu className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Monitored Parameters</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
               <div>
                 <h4 className="font-semibold text-white">Water pH</h4>
                 <p className="text-sm text-muted-foreground mt-1">Optimal hydroponic range is 5.5–6.5. Outside this range, plants experience nutrient lockout.</p>
               </div>
               <div>
                 <h4 className="font-semibold text-white">Temperature</h4>
                 <p className="text-sm text-muted-foreground mt-1">Ideal grow range is 18–26°C. Impacts plant metabolism and dissolved oxygen in water.</p>
               </div>
               <div>
                 <h4 className="font-semibold text-white">Humidity</h4>
                 <p className="text-sm text-muted-foreground mt-1">Optimal 50–70% RH. High humidity restricts transpiration and increases fungal risk.</p>
               </div>
            </div>
            <div className="space-y-4">
               <div>
                 <h4 className="font-semibold text-white">Air Quality (VOC)</h4>
                 <p className="text-sm text-muted-foreground mt-1">Indicates ventilation adequacy and plant respiration activity.</p>
               </div>
               <div>
                 <h4 className="font-semibold text-white">Rain Status</h4>
                 <p className="text-sm text-muted-foreground mt-1">Binary weather indicator critical for exposed outdoor setups.</p>
               </div>
            </div>
          </div>
        </section>

        {/* AI Model */}
        <section className="glass-card p-8 rounded-2xl">
          <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
            <Brain className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Machine Learning Classification</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            A LightGBM gradient boosting model is running on the backend worker. It assesses the combined feature vector of all sensors to assign a single, actionable environmental quality score.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: 'Great', color: 'border-green-500/30 text-green-400 bg-green-500/5' },
              { label: 'Good', color: 'border-blue-500/30 text-blue-400 bg-blue-500/5' },
              { label: 'Normal', color: 'border-yellow-500/30 text-yellow-400 bg-yellow-500/5' },
              { label: 'Bad', color: 'border-orange-500/30 text-orange-400 bg-orange-500/5' },
              { label: 'Need Attention', color: 'border-red-500/30 text-red-400 bg-red-500/5' },
            ].map(cls => (
              <div key={cls.label} className={`border rounded-lg p-3 text-center text-xs font-bold ${cls.color}`}>
                {cls.label}
              </div>
            ))}
          </div>
        </section>

      </div>                            
    </div>
  );
};

export default InfoPage;
