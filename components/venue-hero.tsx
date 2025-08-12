"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { MapPin, Star, ChevronLeft, ChevronRight, X, Expand } from "lucide-react"

interface VenueHeroProps {
  venue: any
}

export function VenueHero({ venue }: VenueHeroProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showGallery, setShowGallery] = useState(false)

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % venue.images.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + venue.images.length) % venue.images.length)
  }

  return (
    <>
      <section className="relative h-[60vh] min-h-[500px] overflow-hidden">
        {/* Main Hero Image */}
        <div className="relative h-full">
          <Image
            src={venue.images[currentImageIndex] || "/placeholder.svg"}
            alt={venue.name}
            fill
            className="object-cover transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

          {/* Image Navigation */}
          <div className="absolute inset-y-0 left-4 flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={prevImage}
              className="h-12 w-12 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm"
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
          </div>
          <div className="absolute inset-y-0 right-4 flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={nextImage}
              className="h-12 w-12 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm"
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </div>

          {/* Gallery Button */}
          <div className="absolute bottom-4 right-4">
            <Button
              variant="secondary"
              onClick={() => setShowGallery(true)}
              className="bg-white/90 hover:bg-white text-black backdrop-blur-sm"
            >
              <Expand className="h-4 w-4 mr-2" />
              View All Photos ({venue.images.length})
            </Button>
          </div>

          {/* Image Indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
            {venue.images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`h-2 w-8 rounded-full transition-all duration-300 ${
                  index === currentImageIndex ? "bg-white" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Venue Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="container mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    {venue.type}
                  </Badge>
                  <Badge
                    variant={venue.availability === "Available Now" ? "default" : "secondary"}
                    className={
                      venue.availability === "Available Now" ? "bg-green-500 stadium-glow" : "bg-white/20 text-white"
                    }
                  >
                    {venue.availability}
                  </Badge>
                </div>
                <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold mb-2">{venue.name}</h1>
                <div className="flex items-center gap-4 text-sm sm:text-base">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{venue.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{venue.rating}</span>
                    <span className="text-white/80">({venue.reviews} reviews)</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {venue.sports.map((sport: string) => (
                  <Badge key={sport} variant="outline" className="bg-white/10 text-white border-white/30">
                    {sport}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Photo Gallery Modal */}
      <Dialog open={showGallery} onOpenChange={setShowGallery}>
        <DialogContent className="max-w-6xl h-[90vh] p-0">
          <div className="relative h-full">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowGallery(false)}
              className="absolute top-4 right-4 z-10 h-10 w-10 rounded-full bg-black/50 text-white hover:bg-black/70"
            >
              <X className="h-5 w-5" />
            </Button>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 p-4 h-full overflow-y-auto">
              {venue.images.map((image: string, index: number) => (
                <div
                  key={index}
                  className="relative aspect-video cursor-pointer group overflow-hidden rounded-lg"
                  onClick={() => {
                    setCurrentImageIndex(index)
                    setShowGallery(false)
                  }}
                >
                  <Image
                    src={image || "/placeholder.svg"}
                    alt={`${venue.name} - Photo ${index + 1}`}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
