import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Droplets, LogOut, Map, List, Info, Monitor } from 'lucide-react';

const DashboardLayout = () => {
  const location = useLocation();

  const navLinks = [
    { name: 'Monitor', path: '/dashboard', icon: Monitor },
    { name: 'Map', path: '/dashboard/map', icon: Map },
    { name: 'Log', path: '/dashboard/log', icon: List },
    { name: 'Info', path: '/dashboard/info', icon: Info },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Background glowing orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[40%] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Navigation */}
      <nav className="w-full z-50 border-b border-white/5 bg-background/80 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2">
              <Droplets className="w-6 h-6 text-primary" />
              <span className="font-outfit font-bold text-lg tracking-tight hidden sm:block">AsOne</span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-1 border-l border-white/10 pl-6">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`px-3 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors ${
                      isActive 
                        ? 'bg-white/10 text-foreground' 
                        : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    {link.name}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              <span className="text-muted-foreground text-xs">MQTT Connected</span>
            </div>
            
            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                JD
              </div>
              <span className="text-sm font-medium hidden sm:block">John Doe</span>
              <Link to="/" className="text-muted-foreground hover:text-red-400 transition-colors p-2" title="Sign out">
                <LogOut className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow z-10 relative">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation (optional, adding basic style) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-white/5 bg-background/80 backdrop-blur-md z-50 flex justify-around p-3">
        {navLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
             <Link
              key={link.name}
              to={link.path}
              className={`flex flex-col items-center gap-1 p-2 ${isActive ? 'text-primary' : 'text-muted-foreground'}`}
             >
               <link.icon className="w-5 h-5" />
               <span className="text-[10px]">{link.name}</span>
             </Link>
          )
        })}
      </div>
    </div>
  );
};

export default DashboardLayout;
