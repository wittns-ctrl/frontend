import { CTABanner } from "../components/landing/CTABanner";
import { AboutSection } from "../components/landing/AboutSection";
import { ContactSection } from "../components/landing/ContactSection";
import { FAQ } from "../components/landing/FAQ";
import { FeatureCards } from "../components/landing/FeatureCards";
import { FeatureGrid } from "../components/landing/FeatureGrid";
import { FeaturesDetailed } from "../components/landing/FeaturesDetailed";
import { Hero } from "../components/landing/Hero";
import { LearningModes } from "../components/landing/LearningModes";
import { RoleComparison } from "../components/landing/RoleComparison";
import { ShowcaseAlternating } from "../components/landing/ShowcaseAlternating";
import { Team } from "../components/landing/Team";
import { Testimonials } from "../components/landing/Testimonials";
import { Layout } from "../components/Layout";
import { useScrollToHash } from "../hooks/useScrollToHash";

export default function LandingPage() {
  useScrollToHash();

  return (
    <Layout>
      <Hero />
      <FeatureCards />
      <LearningModes />
      <FeatureGrid />
      <ShowcaseAlternating />
      <Testimonials />
      <FeaturesDetailed />
      <RoleComparison />
      <Team />
      <AboutSection />
      <FAQ />
      <ContactSection />
      <CTABanner />
    </Layout>
  );
}
