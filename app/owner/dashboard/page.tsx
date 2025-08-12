import { Navbar } from "@/components/navbar"
import { OwnerSidebar } from "@/components/owner-sidebar"
import { DashboardOverview } from "@/components/dashboard-overview"
import { Footer } from "@/components/footer"

export default function OwnerDashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <OwnerSidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="font-heading text-3xl font-bold text-foreground">Dashboard Overview</h1>
              <p className="text-muted-foreground mt-2">
                Welcome back! Here's what's happening with your facilities today.
              </p>
            </div>
            <DashboardOverview />
          </div>
        </main>
      </div>
      <Footer />
    </div>
  )
}
