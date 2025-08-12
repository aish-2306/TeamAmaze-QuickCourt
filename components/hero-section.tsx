"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, MapPin, Calendar, Users } from "lucide-react"
import Link from "next/link"

const heroSlides = [
  {
    title: "Find Your Perfect Court",
    subtitle: "Book badminton courts, tennis tables, and turf grounds instantly",
    image: "/badminton-court-action.png",
    cta: "Explore Venues",
  },
  {
    title: "Join the Community",
    subtitle: "Connect with players, create matches, and level up your game",
    image: "/tennis-match.png",
    cta: "Find Players",
  },
  {
    title: "Book in Seconds",
    subtitle: "Quick booking, instant confirmation, seamless experience",
    image: "/football-turf-ground.png",
    cta: "Book Now",
  },
]

export function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const currentHero = heroSlides[currentSlide]

  return (
    <section className="relative h-[80vh] min-h-[600px] overflow-hidden">
      {/* Background Image with Parallax Effect */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000 ease-in-out"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.6)), url('${currentHero.image}')`,
        }}
      />

      {/* Animated Court Lines Overlay */}
      <div className="absolute inset-0 court-lines opacity-20" />

      {/* Content */}
      <div className="relative z-10 flex h-full items-center">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl">
            {/* Main Heading */}
            <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black text-white leading-tight">
              <span className="block animate-fade-in-up">{currentHero.title}</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-4 sm:mt-6 max-w-2xl text-base sm:text-lg lg:text-xl xl:text-2xl text-gray-200 leading-relaxed">
              {currentHero.subtitle}
            </p>

            {/* Search Bar */}
            <div className="mt-6 sm:mt-8 max-w-2xl">
              <div className="flex flex-col gap-3 sm:gap-4 rounded-xl sm:rounded-2xl bg-white/95 p-4 sm:p-6 shadow-2xl backdrop-blur-sm sm:flex-row">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 sm:h-5 sm:w-5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search for courts, sports, or locations..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 sm:pl-10 h-10 sm:h-12 text-sm sm:text-base border-0 bg-transparent focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>
                </div>
                <Button
                  size="lg"
                  className="h-10 sm:h-12 px-6 sm:px-8 stadium-glow font-semibold text-sm sm:text-base"
                  asChild
                >
                  <Link href={`/venues${searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ""}`}>
                    Find Courts
                  </Link>
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="mt-6 sm:mt-8 grid grid-cols-3 gap-2 sm:gap-4 lg:gap-8">
              <div className="text-center">
                <div className="flex items-center justify-center flex-col sm:flex-row">
                  <MapPin className="h-4 w-4 sm:h-6 sm:w-6 text-primary mb-1 sm:mb-0 sm:mr-2" />
                  <span className="font-scoreboard text-xl sm:text-2xl lg:text-3xl font-bold text-white">500+</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm lg:text-base text-gray-300">Venues</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center flex-col sm:flex-row">
                  <Calendar className="h-4 w-4 sm:h-6 sm:w-6 text-primary mb-1 sm:mb-0 sm:mr-2" />
                  <span className="font-scoreboard text-xl sm:text-2xl lg:text-3xl font-bold text-white">10K+</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm lg:text-base text-gray-300">Bookings</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center flex-col sm:flex-row">
                  <Users className="h-4 w-4 sm:h-6 sm:w-6 text-primary mb-1 sm:mb-0 sm:mr-2" />
                  <span className="font-scoreboard text-xl sm:text-2xl lg:text-3xl font-bold text-white">5K+</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm lg:text-base text-gray-300">Players</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 space-x-2">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-3 w-3 rounded-full transition-all duration-300 ${
              index === currentSlide ? "bg-primary scale-125 stadium-glow" : "bg-white/50 hover:bg-white/75"
            }`}
          />
        ))}
      </div>
    </section>
  )
}
