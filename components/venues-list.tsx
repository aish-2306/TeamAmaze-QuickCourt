"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Star, Clock, Wifi, Car, Zap, Users, Heart } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

const mockVenues = [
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
    type: "Indoor",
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
    type: "Outdoor",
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
    type: "Outdoor",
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
    type: "Indoor",
  },
  {
    id: 5,
    name: "City Basketball Arena",
    location: "Electronic City, Bangalore",
    rating: 4.5,
    reviews: 78,
    sports: ["Basketball"],
    priceFrom: 40,
    image: "/indoor-basketball-court.png",
    amenities: ["Indoor Courts", "Parking", "Locker Room"],
    distance: "5.1 km",
    availability: "Available Now",
    type: "Indoor",
  },
  {
    id: 6,
    name: "Premier Cricket Ground",
    location: "Sarjapur, Bangalore",
    rating: 4.4,
    reviews: 92,
    sports: ["Cricket"],
    priceFrom: 80,
    image: "/outdoor-cricket-ground.png",
    amenities: ["Full Ground", "Pavilion", "Parking"],
    distance: "6.8 km",
    availability: "Book in advance",
    type: "Outdoor",
  },
]

interface VenuesListProps {
  filters?: any
}

export function VenuesList({ filters }: VenuesListProps) {
  const [favorites, setFavorites] = useState<number[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const venuesPerPage = 6

  const toggleFavorite = (venueId: number) => {
    setFavorites((prev) => (prev.includes(venueId) ? prev.filter((id) => id !== venueId) : [...prev, venueId]))
  }

  // Filter venues based on filters prop
  const filteredVenues = mockVenues.filter((venue) => {
    if (filters?.sports && filters.sports.length > 0) {
      if (!venue.sports.some((sport) => filters.sports.includes(sport))) {
        return false
      }
    }
    if (filters?.amenities && filters.amenities.length > 0) {
      if (!filters.amenities.some((amenity: string) => venue.amenities.includes(amenity))) {
        return false
      }
    }
    if (filters?.venueType && filters.venueType.length > 0) {
      if (!filters.venueType.includes(venue.type)) {
        return false
      }
    }
    return true
  })

  const totalPages = Math.ceil(filteredVenues.length / venuesPerPage)
  const startIndex = (currentPage - 1) * venuesPerPage
  const currentVenues = filteredVenues.slice(startIndex, startIndex + venuesPerPage)

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{filteredVenues.length} venues found</h2>
          <p className="text-muted-foreground">
            Showing {startIndex + 1}-{Math.min(startIndex + venuesPerPage, filteredVenues.length)} of{" "}
            {filteredVenues.length} results
          </p>
        </div>
      </div>

      {/* Venues Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {currentVenues.map((venue) => (
          <Card
            key={venue.id}
            className="group cursor-pointer overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            <div className="relative">
              <Image
                src={venue.image || "/placeholder.svg"}
                alt={venue.name}
                width={400}
                height={250}
                className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute top-3 left-3">
                <Badge variant="secondary" className="bg-white/90 text-foreground text-xs">
                  <MapPin className="h-3 w-3 mr-1" />
                  {venue.distance}
                </Badge>
              </div>
              <div className="absolute top-3 right-3 flex gap-2">
                <Badge
                  variant={venue.availability === "Available Now" ? "default" : "secondary"}
                  className={`text-xs ${venue.availability === "Available Now" ? "bg-green-500 stadium-glow" : ""}`}
                >
                  {venue.availability}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
                  onClick={(e) => {
                    e.preventDefault()
                    toggleFavorite(venue.id)
                  }}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      favorites.includes(venue.id) ? "fill-red-500 text-red-500" : "text-gray-600"
                    }`}
                  />
                </Button>
              </div>
            </div>

            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-foreground text-lg leading-tight pr-2">{venue.name}</h3>
                <div className="flex items-center gap-1 text-sm flex-shrink-0">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{venue.rating}</span>
                  <span className="text-muted-foreground">({venue.reviews})</span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{venue.location}</span>
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {venue.sports.map((sport) => (
                  <Badge key={sport} variant="outline" className="text-xs">
                    {sport}
                  </Badge>
                ))}
                <Badge variant="outline" className="text-xs">
                  {venue.type}
                </Badge>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>From ₹{venue.priceFrom}/hr</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-4">
                {venue.amenities.slice(0, 3).map((amenity) => (
                  <div key={amenity} className="flex items-center gap-1 text-xs text-muted-foreground">
                    {amenity === "Parking" && <Car className="h-3 w-3" />}
                    {amenity === "WiFi" && <Wifi className="h-3 w-3" />}
                    {amenity === "Floodlights" && <Zap className="h-3 w-3" />}
                    {amenity === "AC Courts" && <Zap className="h-3 w-3" />}
                    {!["Parking", "WiFi", "Floodlights", "AC Courts"].includes(amenity) && (
                      <Users className="h-3 w-3" />
                    )}
                    <span className="truncate">{amenity}</span>
                  </div>
                ))}
                {venue.amenities.length > 3 && (
                  <span className="text-xs text-muted-foreground">+{venue.amenities.length - 3}</span>
                )}
              </div>

              <Button className="w-full stadium-glow text-sm" asChild>
                <Link href={`/venues/${venue.id}`}>View Details</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              variant={currentPage === page ? "default" : "outline"}
              onClick={() => setCurrentPage(page)}
              className="w-10"
            >
              {page}
            </Button>
          ))}
          <Button
            variant="outline"
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {filteredVenues.length === 0 && (
        <div className="text-center py-12">
          <h3 className="text-lg font-semibold text-foreground mb-2">No venues found</h3>
          <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
        </div>
      )}
    </div>
  )
}
