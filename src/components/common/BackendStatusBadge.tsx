import React from 'react';
import { useApp } from '../../context/AppContext';
import { Server, WifiOff, RefreshCw } from 'lucide-react';

export const BackendStatusBadge: React.FC = () => {
  const { backendStatus, apiBaseUrl } = useApp();

  if (backendStatus === 'checking') {
    return (
      <div
        title={`Connecting to Java Servlet API (${apiBaseUrl})`}
        className="fixed bottom-3 left-3 z-40 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF7F2]/95 border border-[#EAE5DF] text-[11px] font-medium text-[#57534E] shadow-xs backdrop-blur-xs select-none"
      >
        <RefreshCw className="w-3 h-3 animate-spin text-[#B54723]" />
        <span>Checking Java API...</span>
      </div>
    );
  }

  if (backendStatus === 'connected') {
    return (
      <div
        title={`Connected to Java Servlet + MySQL API (${apiBaseUrl})`}
        className="fixed bottom-3 left-3 z-40 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#153E35] text-white border border-[#153E35] text-[11px] font-semibold shadow-sm select-none"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <Server className="w-3 h-3 text-emerald-300" />
        <span>Java Servlet API Live</span>
      </div>
    );
  }

  return (
    <div
      title={`Java Tomcat backend (${apiBaseUrl}) is offline — running in local Galgotias University preview mode`}
      className="fixed bottom-3 left-3 z-40 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF7F2]/95 border border-[#EAE5DF] text-[11px] font-medium text-[#57534E] shadow-xs backdrop-blur-xs select-none"
    >
      <span className="w-2 h-2 rounded-full bg-[#B54723]" />
      <WifiOff className="w-3 h-3 text-[#B54723]" />
      <span>Preview Mode (Local Seed)</span>
    </div>
  );
};
