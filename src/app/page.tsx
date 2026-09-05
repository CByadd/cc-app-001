"use client";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FeaturedProducts from "@/components/FeaturedProducts";
import HomeProductList from "@/components/HomeProductList";
import WhyChooseUs from "@/components/WhyChooseUs";
import Testimonials from "@/components/Testimonials";
import InstagramGallery from "@/components/InstagramGallery";
import Footer from "@/components/Footer";

import WhatsAppButton from "@/components/WhatsAppButton";
import LeadCapturePopup from "@/components/LeadCapturePopup";

export default function Home() {
  return (
    <main className="relative min-h-screen">

      <Navbar />
      <Hero />
      <FeaturedProducts />
      <HomeProductList />
      <WhyChooseUs />
      <Testimonials />
      <InstagramGallery />
      <Footer />
      <WhatsAppButton />
      <LeadCapturePopup />
    </main>
  );
}
