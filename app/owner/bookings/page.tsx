import { Navbar } from "@/components/navbar"
import { OwnerSidebar } from "@/components/owner-sidebar"
import { BookingsManagement } from "@/components/bookings-management"
import { Footer } from "@/components/footer"

export default function OwnerBookingsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <OwnerSidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="font-heading text-3xl font-bold text-foreground">Bookings Management</h1>
              <p className="text-muted-foreground mt-2">Manage all your facility bookings and reservations.</p>
            </div>
            <BookingsManagement />
          </div>
        </main>
      </div>
      <Footer />
    </div>
  )
}
