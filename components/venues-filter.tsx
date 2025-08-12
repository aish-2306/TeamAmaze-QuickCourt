"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Search, MapPin, X } from "lucide-react"

interface VenuesFilterProps {
  onFilterChange: (filters: any) => void
}

export function VenuesFilter({ onFilterChange }: VenuesFilterProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [location, setLocation] = useState("")
  const [selectedSports, setSelectedSports] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState([0, 1000])
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  const [venueType, setVenueType] = useState<string[]>([])
  const [rating, setRating] = useState([0])

  const sports = ["Badminton", "Tennis", "Football", "Basketball", "Cricket", "Table Tennis", "Squash", "Swimming"]

  const amenities = [
    "Parking",
    "WiFi",
    "Changing Room",
    "Cafeteria",
    "Equipment Rental",
    "Coaching",
    "Floodlights",
    "AC",
  ]

  const venueTypes = ["Indoor", "Outdoor", "Semi-Indoor"]

  const handleSportChange = (sport: string, checked: boolean) => {
    const updated = checked ? [...selectedSports, sport] : selectedSports.filter((s) => s !== sport)
    setSelectedSports(updated)
    onFilterChange({ sports: updated })
  }

  const handleAmenityChange = (amenity: string, checked: boolean) => {
    const updated = checked ? [...selectedAmenities, amenity] : selectedAmenities.filter((a) => a !== amenity)
    setSelectedAmenities(updated)
    onFilterChange({ amenities: updated })
  }

  const handleVenueTypeChange = (type: string, checked: boolean) => {
    const updated = checked ? [...venueType, type] : venueType.filter((t) => t !== type)
    setVenueType(updated)
    onFilterChange({ venueType: updated })
  }

  const clearFilters = () => {
    setSearchQuery("")
    setLocation("")
    setSelectedSports([])
    setPriceRange([0, 1000])
    setSelectedAmenities([])
    setVenueType([])
    setRating([0])
    onFilterChange({})
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Search className="h-5 w-5" />
            Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="search">Search venues</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Search by venue name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="location"
                placeholder="Enter location..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sports Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {sports.map((sport) => (
              <div key={sport} className="flex items-center space-x-2">
                <Checkbox
                  id={sport}
                  checked={selectedSports.includes(sport)}
                  onCheckedChange={(checked) => handleSportChange(sport, checked as boolean)}
                />
                <Label htmlFor={sport} className="text-sm">
                  {sport}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Price Range */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Price Range (per hour)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Slider value={priceRange} onValueChange={setPriceRange} max={1000} min={0} step={50} className="w-full" />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>₹{priceRange[0]}</span>
              <span>₹{priceRange[1]}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Venue Type */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Venue Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {venueTypes.map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={type}
                  checked={venueType.includes(type)}
                  onCheckedChange={(checked) => handleVenueTypeChange(type, checked as boolean)}
                />
                <Label htmlFor={type} className="text-sm">
                  {type}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rating */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Minimum Rating</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Slider value={rating} onValueChange={setRating} max={5} min={0} step={0.5} className="w-full" />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>0 ⭐</span>
              <span>{rating[0]} ⭐</span>
              <span>5 ⭐</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Amenities */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Amenities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {amenities.map((amenity) => (
              <div key={amenity} className="flex items-center space-x-2">
                <Checkbox
                  id={amenity}
                  checked={selectedAmenities.includes(amenity)}
                  onCheckedChange={(checked) => handleAmenityChange(amenity, checked as boolean)}
                />
                <Label htmlFor={amenity} className="text-sm">
                  {amenity}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Filters */}
      {(selectedSports.length > 0 || selectedAmenities.length > 0 || venueType.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              Active Filters
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {selectedSports.map((sport) => (
                <Badge key={sport} variant="secondary" className="text-xs">
                  {sport}
                  <button onClick={() => handleSportChange(sport, false)} className="ml-1 hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {selectedAmenities.map((amenity) => (
                <Badge key={amenity} variant="secondary" className="text-xs">
                  {amenity}
                  <button onClick={() => handleAmenityChange(amenity, false)} className="ml-1 hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {venueType.map((type) => (
                <Badge key={type} variant="secondary" className="text-xs">
                  {type}
                  <button onClick={() => handleVenueTypeChange(type, false)} className="ml-1 hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
