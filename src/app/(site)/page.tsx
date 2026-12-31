import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { FeaturedPackages } from "@/components/home/featured-packages";
import { HowItWorks } from "@/components/home/how-it-works";
import { CategoryGrid } from "@/components/home/category-grid";
import { WhyChoose } from "@/components/home/why-choose";
import { Testimonials } from "@/components/home/testimonials";
import { PartnerCta } from "@/components/home/partner-cta";

export const metadata: Metadata = {
  title: "CaterPro — Catering packages, booked with clarity",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedPackages />
      <HowItWorks />
      <CategoryGrid />
      <WhyChoose />
      <Testimonials />
      <PartnerCta />
    </>
  );
}
