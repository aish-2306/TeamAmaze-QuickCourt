"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, Users, Zap, Car, Wifi } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

const sportsCategories = [
  {
    id: 1,
    name: "Badminton",
    icon: "/3d-badminton-racket.png",
    venues: 45,
    color: "bg-blue-100 text-blue-600",
  },
  {
    id: 2,
    name: "Tennis",
    icon: "/3d-tennis-ball.png",
    venues: 32,
    color: "bg-green-100 text-green-600",
  },
  {
    id: 3,
    name: "Football",
    icon: "/3d-football.png",
    venues: 28,
    color: "bg-orange-100 text-orange-600",
  },
  {
    id: 4,
    name: "Basketball",
    icon: "/3d-basketball.png",
    venues: 18,
    color: "bg-purple-100 text-purple-600",
  },
  {
    id: 5,
    name: "Cricket",
    icon: "/3d-cricket-bat.png",
    venues: 15,
    color: "bg-red-100 text-red-600",
  },
  {
    id: 6,
    name: "Table Tennis",
    icon: "/3d-ping-pong-paddle.png",
    venues: 22,
    color: "bg-yellow-100 text-yellow-600",
  },
]

const quickBookVenues = [
  {
    id: 1,
    name: "SportZone Arena",
    location: "Koramangala, Bangalore",
    sport: "Badminton",
    price: "₹25/hr",
    image: "/indoor-badminton-court.png",
    amenities: ["AC", "Parking", "WiFi"],
    availability: "Available Now",
    rating: 4.8,
  },
  {
    id: 2,
    name: "Green Turf Club",
    location: "HSR Layout, Bangalore",
    sport: "Football",
    price: "₹50/hr",
    image: "/football-turf-ground.png",
    amenities: ["Floodlights", "Parking"],
    availability: "2 slots left",
    rating: 4.6,
  },
  {
    id: 3,
    name: "Ace Tennis Academy",
    location: "Indiranagar, Bangalore",
    sport: "Tennis",
    price: "₹35/hr",
    image: "/tennis-court-professional.png",
    amenities: ["Coaching", "Equipment"],
    availability: "Available Now",
    rating: 4.9,
  },
]

export function QuickAccessSection() {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Sports Categories */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl mb-4">Choose Your Sport</h2>
            <p className="text-lg text-muted-foreground">Find courts and facilities for your favorite sports</p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {sportsCategories.map((sport) => (
              <Card
                key={sport.id}
                className="group cursor-pointer overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-lg border-2 border-transparent hover:border-primary/20"
              >
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="relative mb-4">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 floating-animation">
                      <Image
                        src={sport.icon || "/placeholder.svg"}
                        alt={sport.name}
                        width={64}
                        height={64}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  <h3 className="font-semibold text-foreground text-sm sm:text-base mb-2">{sport.name}</h3>
                  <Badge variant="secondary" className={`text-xs ${sport.color}`}>
                    {sport.venues} venues
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Book Section */}
        <div>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">Quick Book</h2>
              <p className="mt-2 text-muted-foreground">Book instantly available courts near you</p>
            </div>
            <Button variant="outline" asChild className="hidden sm:flex bg-transparent">
              <Link href="/venues">View All</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {quickBookVenues.map((venue) => (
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
                  <div className="absolute top-3 right-3">
                    <Badge
                      variant={venue.availability === "Available Now" ? "default" : "secondary"}
                      className={`text-xs ${venue.availability === "Available Now" ? "bg-green-500 stadium-glow" : ""}`}
                    >
                      {venue.availability}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-foreground text-base leading-tight pr-2">{venue.name}</h3>
                    <div className="flex items-center gap-1 text-xs flex-shrink-0">
                      <span className="text-yellow-500">★</span>
                      <span className="font-medium">{venue.rating}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{venue.location}</span>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="outline" className="text-xs">
                      {venue.sport}
                    </Badge>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{venue.price}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {venue.amenities.map((amenity) => (
                      <div key={amenity} className="flex items-center gap-1 text-xs text-muted-foreground">
                        {amenity === "Parking" && <Car className="h-3 w-3" />}
                        {amenity === "WiFi" && <Wifi className="h-3 w-3" />}
                        {amenity === "Floodlights" && <Zap className="h-3 w-3" />}
                        {amenity === "AC" && <Zap className="h-3 w-3" />}
                        {!["Parking", "WiFi", "Floodlights", "AC"].includes(amenity) && <Users className="h-3 w-3" />}
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>

                  <Button className="w-full stadium-glow text-sm" asChild>
                    <Link href={`/venues/${venue.id}`}>Book Now</Link>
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
      </div>
    </section>
  )
}
