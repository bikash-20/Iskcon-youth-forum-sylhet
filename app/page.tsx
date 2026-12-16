import HeroVideo from "@/components/HeroVideo";
import StickyPillars from "@/components/StickyPillars";
import AboutTeaser from "@/components/AboutTeaser";
import UpcomingEvents from "@/components/UpcomingEvents";
import CoordinatorMessage from "@/components/CoordinatorMessage";
import LiveDarshanCard from "@/components/LiveDarshanCard";
import FaqSection from "@/components/FaqSection";

export default function HomePage() {
  return (
    <>
      {/* Shared container scopes Hero's sticky overlap cleanly to the incoming Pillars sheet */}
      <div className="relative">
        <HeroVideo />
        <StickyPillars />
      </div>
      <AboutTeaser />
      <UpcomingEvents />
      <CoordinatorMessage />
      <LiveDarshanCard />
      <FaqSection />
    </>
  );
}
