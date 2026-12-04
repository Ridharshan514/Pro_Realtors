import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import Header from "@/components/CinematicNav";
import HeroSection from "@/components/HeroSection";
import PropertySearchBar from "@/components/PropertySearchBar";
import QuickSearch from "@/components/QuickSearch";
import FeaturedProperties from "@/components/FeaturedProperties";
import LatestListings from "@/components/LatestListings";
import StatsStrip from "@/components/StatsStrip";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import SmoothScroll from "@/components/SmoothScroll";
import LoadingScreen from "@/components/LoadingScreen";
import SEOHead from "@/components/SEOHead";

const Index = () => {
  const [loaded, setLoaded] = useState(false);
  const handleComplete = useCallback(() => setLoaded(true), []);

  return (
    <>
      <SEOHead
        title="Pro Realtors Sri Lanka | Property Sales, Rentals & Real Estate Services in Colombo"
        description="Pro Realtors is Sri Lanka's trusted real estate company. Buy, sell or rent houses, apartments, land & commercial properties across Colombo. Expert property professionals."
        canonical="/"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Pro Realtors",
          url: "https://prorealtors.lk",
          potentialAction: {
            "@type": "SearchAction",
            target: "https://prorealtors.lk/properties?search={search_term_string}",
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <AnimatePresence>
        {!loaded && <LoadingScreen onComplete={handleComplete} />}
      </AnimatePresence>

      <SmoothScroll>
        <main className="bg-background min-h-screen">
          <CustomCursor />
          <Header />
          <HeroSection />
          <PropertySearchBar />
          <QuickSearch />
          <FeaturedProperties />
          <LatestListings />
          <StatsStrip />
          <TestimonialsSection />
          <Footer />
        </main>
      </SmoothScroll>
    </>
  );
};

export default Index;
