import { Navbar } from "@/components/navbar"
import { OwnerSidebar } from "@/components/owner-sidebar"
import { CourtsManagement } from "@/components/courts-management"
import { Footer } from "@/components/footer"

export default function OwnerCourtsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <OwnerSidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="font-heading text-3xl font-bold text-foreground">Courts Management</h1>
              <p className="text-muted-foreground mt-2">Manage your courts, pricing, and availability settings.</p>
            </div>
            <CourtsManagement />
          </div>
        </main>
      </div>
      <Footer />
    </div>
  )
}
