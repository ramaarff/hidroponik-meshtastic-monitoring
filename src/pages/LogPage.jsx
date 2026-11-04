import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

const QualityBadge = ({ quality }) => {
  const colors = {
    'Great': 'bg-green-500/10 text-green-500',
    'Good': 'bg-blue-500/10 text-blue-500',
    'Normal': 'bg-yellow-500/10 text-yellow-500',
    'Bad': 'bg-orange-500/10 text-orange-500',
    'Need Attention': 'bg-red-500/10 text-red-500'
  };
  return (
    <span className={`px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider ${colors[quality] || 'bg-gray-500/10 text-gray-400'}`}>
      {quality}
    </span>
  );
};

const LogPage = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  
  const fetchLogs = async () => {
    try {
      setError('');
      // Fetch up to 100 recent logs
      const response = await api.data.getLogs(0, 100);
      setLogs(response.data || []);
    } catch (err) {
      console.error("Failed to fetch logs:", err);
      setError('Failed to load log data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    
    // Poll every 30 minutes
    const interval = setInterval(fetchLogs, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Filter logs by search term (nodeId or quality)
  const filteredLogs = logs.filter(log => 
    log.node_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.environment_quality?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const displayedData = filteredLogs.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
  const totalPages = Math.ceil(filteredLogs.length / rowsPerPage) || 1;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 relative">
      {isLoading && (
        <div className="absolute top-8 right-6 flex items-center gap-2 text-primary text-sm">
          <Loader2 className="w-4 h-4 animate-spin" /> Fetching logs...
        </div>
      )}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Data Log</h1>
          <p className="text-muted-foreground">Historical sensor readings and environment classifications.</p>
        </div>
        
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium">
            <Download className="w-4 h-4" /> JSON
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card p-4 rounded-xl mb-6 flex flex-wrap gap-4 items-center">
        <div className="relative flex-grow max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search Node ID..." 
            className="w-full bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2 px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-sm cursor-pointer hover:bg-white/5 transition-colors">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span>Quality Filter</span>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-sm cursor-pointer hover:bg-white/5 transition-colors">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span>Date Range</span>
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-card rounded-xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-black/40 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 font-medium">Timestamp</th>
                <th className="px-6 py-4 font-medium">Node ID</th>
                <th className="px-6 py-4 font-medium">Temp (°C)</th>
                <th className="px-6 py-4 font-medium">Hum (%)</th>
                <th className="px-6 py-4 font-medium">AQ (ppm)</th>
                <th className="px-6 py-4 font-medium">pH</th>
                <th className="px-6 py-4 font-medium">Rain</th>
                <th className="px-6 py-4 font-medium">Signal (dBm/dB)</th>
                <th className="px-6 py-4 font-medium">Quality</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {displayedData.map((row) => {
                const phNum = parseFloat(row.ph);
                const isPhBad = phNum < 5.5 || phNum > 6.5;

                return (
                  <tr key={row.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                      {new Date(row.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-mono">{row.node_id}</td>
                    <td className="px-6 py-4">{row.temperature !== null ? row.temperature : '--'}</td>
                    <td className="px-6 py-4">{row.humidity !== null ? row.humidity : '--'}</td>
                    <td className="px-6 py-4">{row.air_quality !== null ? row.air_quality : '--'}</td>
                    <td className={`px-6 py-4 font-bold ${isPhBad ? 'text-red-400' : 'text-primary'}`}>
                      {row.water_ph !== null ? row.water_ph : '--'}
                    </td>
                    <td className="px-6 py-4">
                      {row.is_raining ? <span className="text-blue-400">Yes</span> : <span className="text-muted-foreground">No</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-muted-foreground">
                      {row.rssi !== null ? row.rssi : '--'} / {row.snr !== null ? row.snr : '--'}
                    </td>
                    <td className="px-6 py-4">
                      <QualityBadge quality={row.environment_quality || 'Unknown'} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        <div className="bg-black/40 px-6 py-4 border-t border-white/5 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Showing {filteredLogs.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, filteredLogs.length)} of {filteredLogs.length} entries</span>
          <div className="flex gap-2">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="p-1 rounded-md hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-colors ${
                      currentPage === page 
                        ? 'bg-primary/20 text-primary' 
                        : 'hover:bg-white/10 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="p-1 rounded-md hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogPage;
