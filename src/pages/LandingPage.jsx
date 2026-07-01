import React from 'react';
import { Link } from 'react-router-dom';
import {
  Droplets,
  Thermometer,
  Wind,
  FlaskConical,
  CloudRain,
  Wifi,
  Brain,
  Monitor,
  Map as MapIcon,
  List,
  LineChart
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">

      {/* Background glowing orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[40%] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Navigation */}
      <nav className="w-full z-50 border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-2 rounded-xl text-primary">
              <Droplets className="w-6 h-6" />
            </div>
            <span className="font-outfit font-bold text-xl tracking-tight hidden sm:block">
              AsOne <span className="font-light text-muted-foreground">Monitoring System</span>
            </span>
            <span className="font-outfit font-bold text-xl tracking-tight sm:hidden">
              AsOne
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/signin"
              className="px-5 py-2.5 text-sm font-medium hover:text-primary transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-[0_0_15px_rgba(20,184,104,0.3)] hover:shadow-[0_0_25px_rgba(20,184,104,0.5)]"
            >
              Make Account
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-grow z-10">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-24 pb-16 lg:py-32 flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Meshtastic IoT v1.0
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              Real-time <br />
              <span className="gradient-text">Hydroponic Garden</span> <br />
              Monitoring
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Deploy LoRa32 sensor nodes throughout your hydroponic setup. Monitor critical parameters like water pH, air quality, temperature, and humidity in real-time. Our LightGBM AI automatically classifies environmental quality to prevent crop damage and maximize yields.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <button
                onClick={() => document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(20,184,104,0.4)] flex items-center justify-center gap-2"
              >
                Get Started
              </button>
              <Link
                to="/signin"
                className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 font-semibold rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
          <div className="flex-1 w-full max-w-lg lg:max-w-none relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-2xl blur-2xl"></div>
            <div className="glass-card rounded-2xl p-2 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
              <img
                src="/assets/hero_illustration.jpeg"
                alt="Hydroponic Monitoring Dashboard"
                className="w-full h-auto rounded-xl shadow-2xl border border-white/5 relative z-10"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = '<div class="w-full aspect-[4/3] flex items-center justify-center text-muted-foreground text-sm border border-dashed border-white/20 rounded-xl bg-black/20">Dashboard Preview Interface</div>';
                }}
              />
            </div>
          </div>
        </section>

        {/* Parameters Strip */}
        <section className="border-y border-white/5 bg-black/20 backdrop-blur-sm relative z-20">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <p className="text-center text-sm font-medium text-muted-foreground mb-6 uppercase tracking-wider">Comprehensive Telemetry</p>
            <div className="flex flex-wrap justify-center gap-4 md:gap-8">
              {[
                { icon: Thermometer, label: 'Temperature' },
                { icon: Droplets, label: 'Humidity' },
                { icon: Wind, label: 'Air Quality' },
                { icon: FlaskConical, label: 'Water pH' },
                { icon: CloudRain, label: 'Rain' },
                { icon: Wifi, label: 'RSSI / SNR' },
                { icon: Brain, label: 'AI Quality Class', highlight: true },
              ].map((param, i) => (
                <div key={i} className={`flex items-center gap-2.5 px-4 py-2 rounded-full ${param.highlight ? 'bg-primary/10 border border-primary/30 text-primary' : 'bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors cursor-default'}`}>
                  <param.icon className={`w-5 h-5 ${param.highlight ? 'animate-pulse' : ''}`} />
                  <span className="text-sm font-medium">{param.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="capabilities" className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">System Capabilities</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Everything you need to secure your hydroponic harvest with long-range IoT and edge machine learning.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Monitor,
                title: 'Real-Time Monitoring',
                desc: 'Live visibility into water pH, air quality, and climate variables from all deployed nodes with sub-5-second latency.'
              },
              {
                icon: MapIcon,
                title: 'LoRa Mesh Map',
                desc: 'Interactive geospatial map plotting node locations and estimating radio coverage ranges across your facility.'
              },
              {
                icon: List,
                title: 'Historical Data Log',
                desc: 'Queryable time-series data storage. Filter, sort, and export CSV/JSON logs for trend analysis and review.'
              },
              {
                icon: Brain,
                title: 'AI Classification',
                desc: 'A LightGBM machine learning model assesses all sensor parameters to instantly output an environment quality score.'
              }
            ].map((feature, i) => (
              <div key={i} className="glass-card p-8 rounded-2xl hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(20,184,104,0.1)] transition-all group">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-sm">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/40 pt-16 pb-8 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <Droplets className="w-6 h-6 text-primary" />
                <span className="font-outfit font-bold text-xl tracking-tight">AsOne</span>
              </div>
              <p className="text-muted-foreground max-w-sm mb-6 text-sm leading-relaxed">
                Securing hydroponic yields with open-source LoRa networks and edge AI. Powered by Meshtastic IoT.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-white">System</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><Link to="/signin" className="hover:text-primary transition-colors">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-primary transition-colors">Make Account</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-white">About</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Architecture</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-muted-foreground">
            <p>&copy; 2026 AsOne Hydroponic Monitoring System v1.0. All rights reserved.</p>
            <div className="flex items-center gap-4 mt-4 md:mt-0">
              <span>Status: Operational</span>
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
