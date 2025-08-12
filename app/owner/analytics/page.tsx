import { Navbar } from "@/components/navbar"
import { OwnerSidebar } from "@/components/owner-sidebar"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { Footer } from "@/components/footer"

export default function OwnerAnalyticsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <OwnerSidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="font-heading text-3xl font-bold text-foreground">Analytics & Reports</h1>
              <p className="text-muted-foreground mt-2">Track your facility performance and revenue insights.</p>
            </div>
            <AnalyticsDashboard />
          </div>
        </main>
      </div>
      <Footer />
    </div>
  )
}
