import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3Icon, CheckCircle2Icon, CopyIcon, XCircleIcon, ZapIcon, ClockIcon } from 'lucide-react';

interface AnalyticsPanelProps {
  totalScans: number;
  verifiedCount: number;
  duplicateCount: number;
  invalidCount: number;
  avgVerificationTimeMs?: number;
  compact?: boolean;
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({
  totalScans,
  verifiedCount,
  duplicateCount,
  invalidCount,
  avgVerificationTimeMs,
  compact = false,
}) => {
  const successRate = useMemo(() => {
    if (totalScans === 0) return 0;
    return Math.round((verifiedCount / totalScans) * 100);
  }, [totalScans, verifiedCount]);

  const stats = [
    { label: 'Total Scans', value: totalScans, icon: <BarChart3Icon className={compact ? "w-3 h-3" : "w-4 h-4"} />, color: 'indigo' },
    { label: 'Verified', value: verifiedCount, icon: <CheckCircle2Icon className={compact ? "w-3 h-3" : "w-4 h-4"} />, color: 'emerald' },
    { label: 'Duplicate', value: duplicateCount, icon: <CopyIcon className={compact ? "w-3 h-3" : "w-4 h-4"} />, color: 'amber' },
    { label: 'Invalid', value: invalidCount, icon: <XCircleIcon className={compact ? "w-3 h-3" : "w-4 h-4"} />, color: 'red' },
    { label: 'Success Rate', value: `${successRate}%`, icon: <ZapIcon className={compact ? "w-3 h-3" : "w-4 h-4"} />, color: 'purple' },
    { label: 'Avg Time', value: avgVerificationTimeMs ? `${avgVerificationTimeMs}ms` : '-', icon: <ClockIcon className={compact ? "w-3 h-3" : "w-4 h-4"} />, color: 'blue' },
  ];

  const colorMap: Record<string, string> = {
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100',
    red: 'text-red-600 bg-red-50 border-red-100',
    purple: 'text-purple-600 bg-purple-50 border-purple-100',
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
  };

  return (
    <div className={compact ? "space-y-2" : "space-y-4"}>
      {!compact && (
        <div className="flex items-center gap-2 px-1">
          <div className="w-1 h-4 bg-indigo-500 rounded-full" />
          <h3 className="text-sm font-black text-gray-700 uppercase tracking-widest">Performance Metrics</h3>
        </div>
      )}
      <div className={compact ? "grid grid-cols-3 gap-2" : "grid grid-cols-2 md:grid-cols-3 gap-3"}>
        {stats.map((s) => (
          <motion.div
            key={s.label}
            className={`border ${colorMap[s.color]} rounded-xl ${compact ? "p-3" : "p-4"} shadow-sm flex flex-col gap-1 relative overflow-hidden group transition-all`}
            whileHover={{ y: -1, scale: 1.02 }}
          >
            <div className="absolute top-0 right-0 w-8 h-8 bg-white/20 rounded-full -mr-4 -mt-4 group-hover:scale-150 transition-transform duration-500" />
            <div className="flex items-center gap-1.5 opacity-70">
              {s.icon}
              <span className="text-[8px] font-bold uppercase tracking-widest truncate">
                {s.label}
              </span>
            </div>
            <span className={`${compact ? "text-lg" : "text-2xl"} font-black tracking-tight leading-none`}>
              {s.value}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
