import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3Icon, CheckCircle2Icon, CopyIcon, XCircleIcon, ZapIcon, ClockIcon } from 'lucide-react';

interface AnalyticsPanelProps {
  totalScans: number;
  verifiedCount: number;
  duplicateCount: number;
  invalidCount: number;
  avgVerificationTimeMs?: number;
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({
  totalScans,
  verifiedCount,
  duplicateCount,
  invalidCount,
  avgVerificationTimeMs,
}) => {
  const successRate = useMemo(() => {
    if (totalScans === 0) return 0;
    return Math.round((verifiedCount / totalScans) * 100);
  }, [totalScans, verifiedCount]);

  const stats = [
    { label: 'Total Scans', value: totalScans, icon: <BarChart3Icon className="w-4 h-4" />, color: 'indigo' },
    { label: 'Verified', value: verifiedCount, icon: <CheckCircle2Icon className="w-4 h-4" />, color: 'emerald' },
    { label: 'Duplicate', value: duplicateCount, icon: <CopyIcon className="w-4 h-4" />, color: 'amber' },
    { label: 'Invalid', value: invalidCount, icon: <XCircleIcon className="w-4 h-4" />, color: 'red' },
    { label: 'Success Rate', value: `${successRate}%`, icon: <ZapIcon className="w-4 h-4" />, color: 'purple' },
    { label: 'Avg Time', value: avgVerificationTimeMs ? `${avgVerificationTimeMs}ms` : '-', icon: <ClockIcon className="w-4 h-4" />, color: 'blue' },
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
    <div className="space-y-4">
      <div className="flex items-center gap-2 px-1">
        <div className="w-1 h-4 bg-indigo-500 rounded-full" />
        <h3 className="text-sm font-black text-gray-700 uppercase tracking-widest">Performance Metrics</h3>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {stats.map((s) => (
          <motion.div
            key={s.label}
            className={`border ${colorMap[s.color]} rounded-2xl p-4 shadow-sm flex flex-col gap-2 relative overflow-hidden group transition-all`}
            whileHover={{ y: -2, scale: 1.02 }}
          >
            <div className="absolute top-0 right-0 w-12 h-12 bg-white/20 rounded-full -mr-6 -mt-6 group-hover:scale-150 transition-transform duration-500" />
            <div className="flex items-center gap-2 opacity-70">
              {s.icon}
              <span className="text-[9px] font-bold uppercase tracking-widest truncate">
                {s.label}
              </span>
            </div>
            <span className="text-2xl font-black tracking-tight leading-none">
              {s.value}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
