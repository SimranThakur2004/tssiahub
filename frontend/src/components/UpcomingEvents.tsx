import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { EventCard } from './EventCard';
import { EventCardSkeleton } from './EventCardSkeleton';
import { CalendarIcon } from 'lucide-react';

interface UpcomingEventsProps {
  onEventClick: (eventId: string) => void;
}

export function UpcomingEvents({ onEventClick }: UpcomingEventsProps) {
  const { events, isLoadingEvents } = useAuth();
  const upcoming = events.filter((e) => {
    const eventDate = new Date(e.date + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return eventDate >= today;
  });

  return (
    <section id="events" className="py-24 bg-white">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
          <div>
            <p className="text-blue-600 font-bold text-[10px] uppercase tracking-[0.4em] mb-4">Upcoming</p>
            <h2 className="text-4xl md:text-6xl font-black text-[#1A1A1A] uppercase tracking-tight">Active Events</h2>
          </div>
          {upcoming.length > 0 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 rounded-full">
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
                {upcoming.length} Strategic Nodes Live
              </span>
            </div>
          )}
        </div>

        {isLoadingEvents ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        ) : upcoming.length > 0 ? (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
            {upcoming.map((event, i) => (
              <motion.div
                key={event.id}
                className="break-inside-avoid"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <EventCard event={event} onClick={() => onEventClick(event.id)} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <CalendarIcon className="w-12 h-12 text-gray-200 mx-auto mb-6" />
            <p className="text-[#1A1A1A] text-lg font-black uppercase tracking-tight">No events detected</p>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-2">Initialize later for updates</p>
          </div>
        )}
      </div>
    </section>
  );
}