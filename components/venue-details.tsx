"use client"

import { useState } from "react"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  Globe,
  Wifi,
  Car,
  Zap,
  Users,
  Shield,
  Coffee,
  Dumbbell,
  Camera,
  Eye,
} from "lucide-react"

interface VenueDetailsProps {
  venue: any
}

export function VenueDetails({ venue }: VenueDetailsProps) {
  const [selectedCourt, setSelectedCourt] = useState(venue.courts[0])
  const [view3D, setView3D] = useState(false)

  const getAmenityIcon = (amenity: string) => {
    const iconMap: { [key: string]: any } = {
      "Free Parking": Car,
      Parking: Car,
      "High-Speed WiFi": Wifi,
      WiFi: Wifi,
      Floodlights: Zap,
      "Air Conditioning": Zap,
      AC: Zap,
      Cafeteria: Coffee,
      Refreshments: Coffee,
      "Professional Coaching": Dumbbell,
      Coaching: Dumbbell,
      "CCTV Security": Shield,
      Security: Shield,
      "Equipment Rental": Users,
      "Changing Rooms": Users,
      "Team Changing Rooms": Users,
      "Changing Room": Users,
      "Spectator Seating": Users,
      "First Aid": Shield,
    }
    return iconMap[amenity] || Users
  }

  return (
    <div className="space-y-8">
      {/* About Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            About {venue.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">{venue.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div>
              <h4 className="font-semibold mb-2">Address</h4>
              <p className="text-sm text-muted-foreground">{venue.fullAddress}</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Contact</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Phone className="h-3 w-3" />
                  <span>{venue.contact.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3 w-3" />
                  <span>{venue.contact.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-3 w-3" />
                  <span>{venue.contact.website}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Courts & 3D Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              Courts & Facilities
            </span>
            <Button variant="outline" size="sm" onClick={() => setView3D(!view3D)} className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              {view3D ? "2D View" : "3D Preview"}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="courts" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="courts">Available Courts</TabsTrigger>
              <TabsTrigger value="preview">Court Preview</TabsTrigger>
            </TabsList>

            <TabsContent value="courts" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {venue.courts.map((court: any) => (
                  <Card
                    key={court.id}
                    className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${
                      selectedCourt.id === court.id ? "ring-2 ring-primary shadow-lg" : ""
                    }`}
                    onClick={() => setSelectedCourt(court)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold">{court.name}</h4>
                        <Badge variant="outline">{court.sport}</Badge>
                      </div>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3" />
                          <span>₹{court.price}/hour</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {court.features.map((feature: string) => (
                            <Badge key={feature} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <div className="text-center">
                <h3 className="font-semibold text-lg mb-2">{selectedCourt.name}</h3>
                <p className="text-muted-foreground mb-4">{view3D ? "3D Interactive Preview" : "Court Layout"}</p>
              </div>

              <div className="relative aspect-video rounded-lg overflow-hidden bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900 dark:to-green-800">
                {view3D ? (
                  <div className="relative h-full">
                    <Image
                      src={selectedCourt.image3d || "/placeholder.svg"}
                      alt={`${selectedCourt.name} 3D Preview`}
                      fill
                      className="object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3">
                        <h4 className="font-semibold text-sm">{selectedCourt.name}</h4>
                        <p className="text-xs text-muted-foreground">{selectedCourt.features.join(" • ")}</p>
                      </div>
                    </div>
                    {/* 3D Animation Overlay */}
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-blue-500 text-white animate-pulse">3D View</Badge>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full court-lines">
                    <div className="text-center space-y-4">
                      <div className="w-32 h-20 border-4 border-white rounded-lg mx-auto relative">
                        <div className="absolute inset-2 border-2 border-white/60 rounded"></div>
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/60"></div>
                      </div>
                      <div className="space-y-1">
                        <p className="font-medium text-green-800 dark:text-green-200">
                          {selectedCourt.sport} Court Layout
                        </p>
                        <p className="text-sm text-green-600 dark:text-green-300">Professional Standard Dimensions</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                {selectedCourt.features.map((feature: string, index: number) => (
                  <div key={feature} className="p-3 rounded-lg bg-muted">
                    <div className="text-2xl mb-1">
                      {index === 0 ? "❄️" : index === 1 ? "💡" : index === 2 ? "🏗️" : "✨"}
                    </div>
                    <p className="text-xs font-medium">{feature}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Amenities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Amenities & Facilities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {venue.amenities.map((amenity: string) => {
              const IconComponent = getAmenityIcon(amenity)
              return (
                <div
                  key={amenity}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                >
                  <IconComponent className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="text-sm font-medium">{amenity}</span>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Operating Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Operating Hours
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.entries(venue.operatingHours).map(([day, hours]) => (
              <div key={day} className="flex justify-between items-center p-3 rounded-lg bg-muted">
                <span className="font-medium capitalize">{day}</span>
                <span className="text-sm text-muted-foreground font-mono">{hours}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
