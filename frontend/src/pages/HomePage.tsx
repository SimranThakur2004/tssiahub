/* eslint-disable @typescript-eslint/no-empty-function */
import { HeroSection } from '../components/HeroSection';
import { UpcomingEvents } from '../components/UpcomingEvents';
import { AboutSection } from '../components/AboutSection';

interface HomePageProps {
  onEventClick?: (eventId: string) => void;
}

export function HomePage({ onEventClick }: HomePageProps) {
  return (
    <main>
      <HeroSection onExploreClick={() => document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' })} />
      <UpcomingEvents onEventClick={onEventClick ?? (() => {})} />
      <AboutSection />
    </main>
  );
}