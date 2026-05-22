import Header from "@/components/landing/Header";
import HeroSection from "@/components/landing/HeroSection";
import HowItWorks from "@/components/landing/HowItWorks";
import FeaturedCars from "@/components/landing/FeaturedCars";
import WhyChooseUs from "@/components/landing/WhyChooseUs";
import ClientTypes from "@/components/landing/ClientTypes";
import StatsSection from "@/components/landing/StatsSection";
import CTASection from "@/components/landing/CTASection";
import Footer from "@/components/landing/Footer";

const Index = () => (
  <div className="min-h-screen">
    <Header />
    <HeroSection />
    <HowItWorks />
    <FeaturedCars />
    <WhyChooseUs />
    <StatsSection />
    <ClientTypes />
    <CTASection />
    <Footer />
  </div>
);

export default Index;
