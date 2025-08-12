import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { QuickAccessSection } from "@/components/quick-access-section"
import { PopularVenuesSection } from "@/components/popular-venues-section"
import { CommunitySection } from "@/components/community-section"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <QuickAccessSection />
        <PopularVenuesSection />
        <CommunitySection />
      </main>
      <Footer />
    </div>
  )
}
