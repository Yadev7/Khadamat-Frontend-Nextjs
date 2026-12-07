'use client';

import ScrollToTop from '@/components/ScrollToTop';
import Hero from '@/components/Hero';
import TrustSection from '@/components/TrustSection';
import ServicesSection from '@/components/ServicesSection';
import FeaturedProfessionals from '@/components/FeaturedProfessionals';
import HowItWorks from '@/components/HowItWorks';
import ProfessionalCTA from '@/components/ProfessionalCTA';
import FaqSection from '@/components/FaqSection';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <>
      <main className="hide-scrollbar bg-canvas dark:bg-[#0e0b14]">
        <Hero />
        <TrustSection />
        <ServicesSection />
        <FeaturedProfessionals />
        <HowItWorks />
        <ProfessionalCTA />
        <FaqSection />
        <ScrollToTop />
      </main>
      <Footer />
    </>
  );
}
