
import React, { useEffect, useRef } from 'react';
import { Log } from '../types';

interface LogConsoleProps {
  logs: Log[];
}

const LogConsole: React.FC<LogConsoleProps> = ({ logs }) => {
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getLogColor = (type: Log['type']) => {
    switch (type) {
      case 'success':
        return 'text-green-400';
      case 'error':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="mt-4 bg-gray-900 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm border border-gray-700">
      {logs.map((log, index) => (
        <div key={index} className={`flex items-start ${getLogColor(log.type)}`}>
          <span className="flex-shrink-0 mr-2">{log.timestamp.toLocaleTimeString()}</span>
          <p className="flex-grow break-words whitespace-pre-wrap">{log.message}</p>
        </div>
      ))}
      <div ref={consoleEndRef} />
    </div>
  );
};

export default LogConsole;
