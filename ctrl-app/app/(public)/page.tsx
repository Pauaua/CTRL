import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import VideoSection from "@/components/landing/VideoSection";
import AccesoSection from "@/components/landing/AccesoSection";
import ContactoForm from "@/components/landing/ContactoForm";
import Footer from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Hero />
        <VideoSection />
        <AccesoSection />
        <ContactoForm />
      </main>
      <Footer />
    </div>
  );
}
