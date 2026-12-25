import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { CalculatorTools } from "../components/CalculatorTools.jsx";
import { SiteFooter, SiteHeader } from "../components/SiteChrome.jsx";
import { usePublicContent } from "../hooks/usePublicContent.js";
import { defaultSiteSettings } from "../lib/siteDefaults.js";
import {
  AboutSection,
  ContactSection,
  CourseSelectionSection,
  ForexTableSection,
  HeroSection,
  PhilosophySection,
  TestimonialsSection,
  VipAccessSection,
} from "../sections/PublicSections.jsx";

export function PublicPage() {
  const { settings, courses, testimonials = [], loading, configured, error } = usePublicContent();
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const location = useLocation();
  const siteSettings = settings || defaultSiteSettings;

  useEffect(() => {
    const targetId = location.pathname === "/tools" ? "tools" : location.hash.slice(1);
    if (!targetId) return;

    const frameId = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ block: "start" });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [location.pathname, location.hash]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader settings={siteSettings} />
      {error && <p className="site-alert" role="alert">Live website content could not be refreshed: {error}</p>}
      <main id="main">
        <HeroSection settings={siteSettings} />
        <AboutSection settings={siteSettings} />
        <ForexTableSection />
        <VipAccessSection />
        <CourseSelectionSection settings={siteSettings} />
        <PhilosophySection />
        <TestimonialsSection testimonials={testimonials} />
        <CalculatorTools />
        <ContactSection
          settings={siteSettings}
          courses={courses}
          selectedCourseId={selectedCourseId}
          onCourseChange={setSelectedCourseId}
          configured={configured && !loading}
        />
      </main>
      <SiteFooter settings={siteSettings} />
    </>
  );
}
