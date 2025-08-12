"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { VenuesFilter } from "@/components/venues-filter"
import { VenuesList } from "@/components/venues-list"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Filter } from "lucide-react"

export default function VenuesPage() {
  const [filters, setFilters] = useState({})

  const handleFilterChange = (newFilters: any) => {
    setFilters((prev) => ({ ...prev, ...newFilters }))
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Find Sports Venues</h1>
          <p className="text-muted-foreground">Discover and book the perfect sports facility for your needs</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Filters */}
          <div className="hidden lg:block lg:col-span-1">
            <VenuesFilter onFilterChange={handleFilterChange} />
          </div>

          {/* Mobile Filter Button */}
          <div className="lg:hidden mb-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-full bg-transparent">
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px] overflow-y-auto">
                <div className="py-4">
                  <VenuesFilter onFilterChange={handleFilterChange} />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Venues List */}
          <div className="lg:col-span-3">
            <VenuesList filters={filters} />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
