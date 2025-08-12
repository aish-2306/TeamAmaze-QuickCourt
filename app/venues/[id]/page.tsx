import { Navbar } from "@/components/navbar"
import { VenueHero } from "@/components/venue-hero"
import { VenueDetails } from "@/components/venue-details"
import { VenueBooking } from "@/components/venue-booking"
import { VenueReviews } from "@/components/venue-reviews"
import { Footer } from "@/components/footer"
import { notFound } from "next/navigation"

// Mock venue data - in real app, this would come from API
const venues = {
  "1": {
    id: 1,
    name: "SportZone Arena",
    location: "Koramangala, Bangalore",
    fullAddress: "123 Sports Complex, Koramangala 5th Block, Bangalore - 560095",
    rating: 4.8,
    reviews: 124,
    description:
      "Premier sports facility with state-of-the-art courts and professional amenities. Perfect for both casual players and serious athletes looking for top-quality playing experience.",
    sports: ["Badminton", "Tennis", "Squash"],
    priceFrom: 25,
    images: [
      "/modern-sports-complex.png",
      "/indoor-badminton-court.png",
      "/tennis-court-professional.png",
      "/sports-facility-interior.png",
      "/changing-room-facilities.png",
      "/cafeteria-area.png",
    ],
    amenities: [
      "Free Parking",
      "High-Speed WiFi",
      "Changing Rooms",
      "Cafeteria",
      "Equipment Rental",
      "Professional Coaching",
      "Air Conditioning",
      "CCTV Security",
    ],
    courts: [
      {
        id: 1,
        name: "Badminton Court 1",
        sport: "Badminton",
        type: "Indoor",
        price: 25,
        features: ["AC", "Professional Lighting", "Wooden Flooring"],
        image3d: "/3d-badminton-court.png",
      },
      {
        id: 2,
        name: "Badminton Court 2",
        sport: "Badminton",
        type: "Indoor",
        price: 25,
        features: ["AC", "Professional Lighting", "Wooden Flooring"],
        image3d: "/3d-badminton-court.png",
      },
      {
        id: 3,
        name: "Tennis Court 1",
        sport: "Tennis",
        type: "Indoor",
        price: 35,
        features: ["AC", "Professional Net", "Synthetic Surface"],
        image3d: "/3d-tennis-court.png",
      },
      {
        id: 4,
        name: "Squash Court 1",
        sport: "Squash",
        type: "Indoor",
        price: 30,
        features: ["Glass Back Wall", "Professional Lighting", "Wooden Flooring"],
        image3d: "/3d-squash-court.png",
      },
    ],
    operatingHours: {
      monday: "6:00 AM - 11:00 PM",
      tuesday: "6:00 AM - 11:00 PM",
      wednesday: "6:00 AM - 11:00 PM",
      thursday: "6:00 AM - 11:00 PM",
      friday: "6:00 AM - 11:00 PM",
      saturday: "6:00 AM - 11:00 PM",
      sunday: "7:00 AM - 10:00 PM",
    },
    contact: {
      phone: "+91 98765 43210",
      email: "info@sportzonearena.com",
      website: "www.sportzonearena.com",
    },
    distance: "2.3 km",
    availability: "Available Now",
    type: "Indoor",
  },
  "2": {
    id: 2,
    name: "Green Turf Football Club",
    location: "HSR Layout, Bangalore",
    fullAddress: "456 Green Sports Complex, HSR Layout Sector 2, Bangalore - 560102",
    rating: 4.6,
    reviews: 89,
    description:
      "Premium outdoor football facility with natural turf and professional floodlighting. Ideal for team matches and training sessions.",
    sports: ["Football", "Cricket"],
    priceFrom: 50,
    images: [
      "/football-turf-ground.png",
      "/outdoor-cricket-ground.png",
      "/floodlit-football-field.png",
      "/team-changing-rooms.png",
      "/spectator-seating.png",
      "/refreshment-counter.png",
    ],
    amenities: [
      "Floodlights",
      "Free Parking",
      "Refreshments",
      "Team Changing Rooms",
      "Spectator Seating",
      "Equipment Storage",
      "First Aid",
      "Security",
    ],
    courts: [
      {
        id: 1,
        name: "Football Field A",
        sport: "Football",
        type: "Outdoor",
        price: 50,
        features: ["Natural Turf", "Floodlights", "Goal Posts"],
        image3d: "/3d-football-field.png",
      },
      {
        id: 2,
        name: "Cricket Ground",
        sport: "Cricket",
        type: "Outdoor",
        price: 60,
        features: ["Natural Pitch", "Boundary Ropes", "Pavilion"],
        image3d: "/3d-cricket-ground.png",
      },
    ],
    operatingHours: {
      monday: "5:30 AM - 10:30 PM",
      tuesday: "5:30 AM - 10:30 PM",
      wednesday: "5:30 AM - 10:30 PM",
      thursday: "5:30 AM - 10:30 PM",
      friday: "5:30 AM - 10:30 PM",
      saturday: "5:30 AM - 11:00 PM",
      sunday: "6:00 AM - 10:00 PM",
    },
    contact: {
      phone: "+91 98765 43211",
      email: "info@greenturffc.com",
      website: "www.greenturffc.com",
    },
    distance: "3.1 km",
    availability: "2 slots left",
    type: "Outdoor",
  },
}

interface VenuePageProps {
  params: {
    id: string
  }
}

export default function VenuePage({ params }: VenuePageProps) {
  const venue = venues[params.id as keyof typeof venues]

  if (!venue) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <VenueHero venue={venue} />
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <VenueDetails venue={venue} />
              <VenueReviews venueId={venue.id} />
            </div>
            <div className="lg:col-span-1">
              <VenueBooking venue={venue} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
