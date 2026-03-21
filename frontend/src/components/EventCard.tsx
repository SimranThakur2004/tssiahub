import { motion } from 'framer-motion';
import { CalendarIcon, MapPinIcon, ArrowRightIcon, UsersIcon } from 'lucide-react';
import { Event } from '../context/AuthContext';

interface EventCardProps {
  event: Event;
  onClick: () => void;
}

export function EventCard({ event, onClick }: EventCardProps) {
  const formattedDate = new Date(event.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-blue-100 transition-all cursor-pointer group"
    >
      {/* Image area */}
      <div className="h-56 overflow-hidden relative">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full bg-gray-50 flex items-center justify-center">
            <CalendarIcon className="w-12 h-12 text-gray-200" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      <div className="p-8">
        {/* Badge */}
        {event.eventFor === 'members' && (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 text-blue-600 text-[8px] font-bold uppercase tracking-widest mb-6 rounded-full">
            <UsersIcon className="w-3 h-3" />
            Member Access
          </div>
        )}

        <h3 className="font-black text-[#1A1A1A] text-xl md:text-2xl uppercase tracking-tight mb-6 leading-[1.2] line-clamp-2 group-hover:text-blue-600 transition-colors">
          {event.title}
        </h3>

        <div className="space-y-4 mb-8">
          <div className="flex items-center gap-3 text-gray-400">
            <CalendarIcon className="w-4 h-4 shrink-0 text-blue-600/40" />
            <span className="text-[10px] font-bold uppercase tracking-widest">{formattedDate}</span>
          </div>
          {event.address && (
            <div className="flex items-center gap-3 text-gray-400">
              <MapPinIcon className="w-4 h-4 shrink-0 text-blue-600/40" />
              <span className="text-[10px] font-bold uppercase tracking-widest truncate">{event.address}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-gray-50">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
              {event.participantCount} Registrations
            </span>
          </div>
          <button className="flex items-center gap-2 text-blue-600 text-[10px] font-bold uppercase tracking-widest group/btn">
            Register <ArrowRightIcon className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
