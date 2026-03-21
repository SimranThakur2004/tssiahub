import { motion } from 'framer-motion';
import { ZapIcon, ShieldCheckIcon, BarChart3Icon, UsersIcon } from 'lucide-react';

const features = [
  {
    icon: ZapIcon,
    title: 'Instant Registration',
    desc: 'Attendees register in under 60 seconds with our streamlined multi-step form.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: ShieldCheckIcon,
    title: 'QR Verification',
    desc: 'Real-time QR code scanning with audio-visual feedback for fast check-ins.',
    color: 'bg-green-50 text-green-600',
  },
  {
    icon: BarChart3Icon,
    title: 'Live Analytics',
    desc: 'Monitor attendance, registrations, and participant data in real-time.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: UsersIcon,
    title: 'Multi-Role Access',
    desc: 'Separate portals for admins and verifiers with role-specific permissions.',
    color: 'bg-amber-50 text-amber-600',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="py-20 bg-[#F8F9FC]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-blue-600 font-semibold text-sm mb-2">TSSIA EVENT HUB</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
            Everything You Need to Run <span className="text-blue-600">Great Events</span>
          </h2>
          <p className="text-gray-500 text-base leading-relaxed">
            A unified platform designed for industrial event operators who need reliability, speed, and clarity.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition-all"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${f.color} mb-4`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-gray-900 text-sm mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}