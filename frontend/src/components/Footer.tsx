import { FacebookIcon, InstagramIcon, LinkedinIcon, YoutubeIcon, MailIcon, PhoneIcon } from 'lucide-react';

export function Footer() {
  const links = {
    Organization: ['Home', 'Events', 'About Us'],
    Resources: ['Help Center', 'FAQ', 'Privacy Policy', 'Terms of Service'],
  };

  const socialLinks = [
    { Icon: FacebookIcon, href: 'https://www.facebook.com/TSSIAThane#' },
    { Icon: InstagramIcon, href: 'https://www.instagram.com/tssiatisa/' },
    { Icon: YoutubeIcon, href: 'https://www.youtube.com/channel/UCnZgO6CmTU7XROVhuuxn61Q' },
    { Icon: LinkedinIcon, href: 'https://www.linkedin.com/in/thane-small-scale-industries-assn-20a032ba' },
  ];

  return (
    <footer className="bg-gray-50 border-t border-gray-100 pt-24 pb-12 relative z-10">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-20">

          {/* Brand */}
          <div className="md:col-span-4 max-w-sm">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-bento logo-animate logo-glow cursor-pointer overflow-hidden border border-gray-100">
                <img src="/pp-removebg-preview.png" alt="TSSIA Logo" className="w-full h-full object-contain p-1.5" />
              </div>
              <span className="text-[#1A1A1A] font-black text-2xl uppercase tracking-tighter">
                TSSIA <span className="text-blue-600">EVENT HUB</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm font-medium leading-relaxed mb-10">
              Forging the digital architecture for industrial ecosystems and global strategic event coordination.
            </p>
            <div className="flex gap-4">
              {socialLinks.map(({ Icon, href }, idx) => (
                <a
                  key={idx}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-100 hover:shadow-sm rounded-xl transition-all"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          <div className="md:col-span-4 grid grid-cols-2 gap-8">
            {Object.entries(links).map(([section, items]) => (
              <div key={section}>
                <h3 className="text-[#1A1A1A] font-black text-[10px] uppercase tracking-[0.4em] mb-8">{section}</h3>
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li key={item}>
                      <a
                        href="#"
                        className="text-gray-400 hover:text-blue-600 text-[11px] font-bold uppercase tracking-widest transition-all"
                      >
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Newsletter / Support */}
          <div className="md:col-span-4">
            <h3 className="text-[#1A1A1A] font-black text-[10px] uppercase tracking-[0.4em] mb-8">Support Protocol</h3>
            <p className="text-gray-400 text-sm font-medium mb-8">Access our technical infrastructure support nodes.</p>
            <div className="flex flex-col gap-6">
              <div className="space-y-4">
                <a 
                  href="mailto:secretary@tssia.org" 
                  className="flex items-center gap-3 text-blue-600 hover:text-blue-700 transition-colors group"
                >
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                    <MailIcon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-black uppercase tracking-widest">secretary@tssia.org</span>
                </a>
                
                <div className="flex flex-col gap-3">
                  {[
                    '+91 77188 79764',
                    '+91 77188 79254',
                    '+91 22 2582 0429'
                  ].map((phone) => (
                    <a 
                      key={phone}
                      href={`tel:${phone.replace(/\s+/g, '')}`} 
                      className="flex items-center gap-3 text-gray-500 hover:text-blue-600 transition-colors group"
                    >
                      <div className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center group-hover:border-blue-100/50 transition-colors shadow-sm">
                        <PhoneIcon className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold tracking-tight">{phone}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-gray-300 text-[9px] font-bold uppercase tracking-[0.4em]">
            © 2026 TSSIA EVENT HUB. ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-8">
            <a href="#" className="text-gray-300 hover:text-blue-600 text-[9px] font-bold uppercase tracking-widest transition-all">Privacy Node</a>
            <a href="#" className="text-gray-300 hover:text-blue-600 text-[9px] font-bold uppercase tracking-widest transition-all">Protocol Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}