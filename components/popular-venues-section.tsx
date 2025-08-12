import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Star, Clock, Wifi, Car, Zap, Users } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

const featuredVenues = [
  {
    id: 1,
    name: "SportZone Arena",
    location: "Koramangala, Bangalore",
    rating: 4.8,
    reviews: 124,
    sports: ["Badminton", "Tennis", "Squash"],
    priceFrom: 25,
    image: "/modern-sports-complex.png",
    amenities: ["Parking", "WiFi", "Changing Room", "Cafeteria"],
    distance: "2.3 km",
    availability: "Available Now",
  },
  {
    id: 2,
    name: "Green Turf Football Club",
    location: "HSR Layout, Bangalore",
    rating: 4.6,
    reviews: 89,
    sports: ["Football", "Cricket"],
    priceFrom: 50,
    image: "/football-turf-ground.png",
    amenities: ["Floodlights", "Parking", "Refreshments"],
    distance: "3.1 km",
    availability: "2 slots left",
  },
  {
    id: 3,
    name: "Ace Tennis Academy",
    location: "Indiranagar, Bangalore",
    rating: 4.9,
    reviews: 156,
    sports: ["Tennis", "Table Tennis"],
    priceFrom: 35,
    image: "/tennis-court-professional.png",
    amenities: ["Professional Coaching", "Equipment Rental", "Parking"],
    distance: "1.8 km",
    availability: "Available Now",
  },
  {
    id: 4,
    name: "Shuttle Champions",
    location: "Whitefield, Bangalore",
    rating: 4.7,
    reviews: 203,
    sports: ["Badminton"],
    priceFrom: 20,
    image: "/indoor-badminton-court.png",
    amenities: ["AC Courts", "Equipment Rental", "Parking", "Cafeteria"],
    distance: "4.2 km",
    availability: "Available Now",
  },
]

export function PopularVenuesSection() {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">Popular Venues Near You</h2>
            <p className="mt-4 text-lg text-muted-foreground">Top-rated sports facilities in your area</p>
          </div>
          <Button variant="outline" asChild className="hidden sm:flex bg-transparent">
            <Link href="/venues">View All Venues</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featuredVenues.map((venue) => (
            <Card
              key={venue.id}
              className="group cursor-pointer overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-xl"
            >
              <div className="relative">
                <Image
                  src={venue.image || "/placeholder.svg"}
                  alt={venue.name}
                  width={300}
                  height={200}
                  className="h-40 sm:h-48 w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute top-2 sm:top-3 left-2 sm:left-3">
                  <Badge variant="secondary" className="bg-white/90 text-foreground text-xs">
                    <MapPin className="h-2 w-2 sm:h-3 sm:w-3 mr-1" />
                    {venue.distance}
                  </Badge>
                </div>
                <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
                  <Badge
                    variant={venue.availability === "Available Now" ? "default" : "secondary"}
                    className={`text-xs ${venue.availability === "Available Now" ? "bg-green-500 stadium-glow" : ""}`}
                  >
                    {venue.availability}
                  </Badge>
                </div>
              </div>

              <CardContent className="p-3 sm:p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-foreground text-base sm:text-lg leading-tight pr-2">
                    {venue.name}
                  </h3>
                  <div className="flex items-center gap-1 text-xs sm:text-sm flex-shrink-0">
                    <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{venue.rating}</span>
                    <span className="text-muted-foreground hidden sm:inline">({venue.reviews})</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground mb-3">
                  <MapPin className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span className="truncate">{venue.location}</span>
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {venue.sports.map((sport) => (
                    <Badge key={sport} variant="outline" className="text-xs">
                      {sport}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                    <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span>From ₹{venue.priceFrom}/hr</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {venue.amenities.slice(0, 2).map((amenity) => (
                    <div key={amenity} className="flex items-center gap-1 text-xs text-muted-foreground">
                      {amenity === "Parking" && <Car className="h-2 w-2 sm:h-3 sm:w-3" />}
                      {amenity === "WiFi" && <Wifi className="h-2 w-2 sm:h-3 sm:w-3" />}
                      {amenity === "Floodlights" && <Zap className="h-2 w-2 sm:h-3 sm:w-3" />}
                      {amenity === "AC Courts" && <Zap className="h-2 w-2 sm:h-3 sm:w-3" />}
                      {!["Parking", "WiFi", "Floodlights", "AC Courts"].includes(amenity) && (
                        <Users className="h-2 w-2 sm:h-3 sm:w-3" />
                      )}
                      <span className="truncate">{amenity}</span>
                    </div>
                  ))}
                  {venue.amenities.length > 2 && (
                    <span className="text-xs text-muted-foreground">+{venue.amenities.length - 2}</span>
                  )}
                </div>

                <Button className="w-full stadium-glow text-sm" asChild>
                  <Link href={`/venues/${venue.id}`}>View Details</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Button variant="outline" asChild>
            <Link href="/venues">View All Venues</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
