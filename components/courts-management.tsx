"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { Plus, Edit, Trash2, Settings, Camera, Upload } from "lucide-react"
import Image from "next/image"

// Mock courts data
const mockCourts = [
  {
    id: 1,
    name: "Badminton Court 1",
    sport: "Badminton",
    type: "Indoor",
    status: "active",
    basePrice: 25,
    peakPrice: 35,
    capacity: 4,
    features: ["AC", "Professional Lighting", "Wooden Flooring"],
    amenities: ["Equipment Rental", "Towel Service"],
    description: "Premium badminton court with professional wooden flooring and excellent lighting.",
    images: ["/indoor-badminton-court.png", "/3d-badminton-court.png"],
    operatingHours: {
      weekday: { start: "06:00", end: "23:00" },
      weekend: { start: "07:00", end: "22:00" },
    },
    maintenanceSchedule: "Every Sunday 6:00 AM - 8:00 AM",
    utilization: 85,
    revenue: 12500,
  },
  {
    id: 2,
    name: "Badminton Court 2",
    sport: "Badminton",
    type: "Indoor",
    status: "active",
    basePrice: 25,
    peakPrice: 35,
    capacity: 4,
    features: ["AC", "Professional Lighting", "Wooden Flooring"],
    amenities: ["Equipment Rental"],
    description: "Second badminton court with identical specifications to Court 1.",
    images: ["/indoor-badminton-court.png"],
    operatingHours: {
      weekday: { start: "06:00", end: "23:00" },
      weekend: { start: "07:00", end: "22:00" },
    },
    maintenanceSchedule: "Every Sunday 8:00 AM - 10:00 AM",
    utilization: 78,
    revenue: 11200,
  },
  {
    id: 3,
    name: "Tennis Court 1",
    sport: "Tennis",
    type: "Indoor",
    status: "active",
    basePrice: 35,
    peakPrice: 50,
    capacity: 4,
    features: ["AC", "Professional Net", "Synthetic Surface"],
    amenities: ["Equipment Rental", "Ball Machine"],
    description: "Professional tennis court with synthetic surface and ball machine available.",
    images: ["/tennis-court-professional.png", "/3d-tennis-court.png"],
    operatingHours: {
      weekday: { start: "06:00", end: "23:00" },
      weekend: { start: "07:00", end: "22:00" },
    },
    maintenanceSchedule: "Every Monday 6:00 AM - 8:00 AM",
    utilization: 92,
    revenue: 18500,
  },
  {
    id: 4,
    name: "Squash Court 1",
    sport: "Squash",
    type: "Indoor",
    status: "maintenance",
    basePrice: 30,
    peakPrice: 40,
    capacity: 2,
    features: ["Glass Back Wall", "Professional Lighting", "Wooden Flooring"],
    amenities: ["Equipment Rental"],
    description: "Professional squash court with glass back wall for spectators.",
    images: ["/3d-squash-court.png"],
    operatingHours: {
      weekday: { start: "06:00", end: "23:00" },
      weekend: { start: "07:00", end: "22:00" },
    },
    maintenanceSchedule: "Currently under maintenance",
    utilization: 65,
    revenue: 8900,
  },
]

export function CourtsManagement() {
  const { toast } = useToast()
  const [courts, setCourts] = useState(mockCourts)
  const [selectedCourt, setSelectedCourt] = useState<any>(null)
  const [showAddCourt, setShowAddCourt] = useState(false)
  const [showEditCourt, setShowEditCourt] = useState(false)

  const handleStatusChange = (courtId: number, newStatus: string) => {
    setCourts(courts.map((court) => (court.id === courtId ? { ...court, status: newStatus } : court)))

    toast({
      title: "Court Status Updated",
      description: `Court status changed to ${newStatus}`,
    })
  }

  const handleDeleteCourt = (courtId: number) => {
    setCourts(courts.filter((court) => court.id !== courtId))
    toast({
      title: "Court Deleted",
      description: "Court has been successfully deleted.",
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500">Active</Badge>
      case "maintenance":
        return <Badge variant="secondary">Maintenance</Badge>
      case "inactive":
        return <Badge variant="destructive">Inactive</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Courts Overview</h2>
          <p className="text-muted-foreground">Manage your courts, pricing, and availability</p>
        </div>
        <Dialog open={showAddCourt} onOpenChange={setShowAddCourt}>
          <DialogTrigger asChild>
            <Button className="stadium-glow">
              <Plus className="h-4 w-4 mr-2" />
              Add New Court
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Court</DialogTitle>
            </DialogHeader>
            <AddEditCourtForm onClose={() => setShowAddCourt(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Courts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courts.map((court) => (
          <Card key={court.id} className="overflow-hidden">
            <div className="relative h-48">
              <Image src={court.images[0] || "/placeholder.svg"} alt={court.name} fill className="object-cover" />
              <div className="absolute top-3 right-3">{getStatusBadge(court.status)}</div>
              <div className="absolute bottom-3 left-3">
                <Badge variant="outline" className="bg-white/90">
                  {court.sport}
                </Badge>
              </div>
            </div>

            <CardContent className="p-4">
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg">{court.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {court.type} • Capacity: {court.capacity}
                  </p>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Base Price:</span>
                  <span className="font-medium">₹{court.basePrice}/hr</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Peak Price:</span>
                  <span className="font-medium">₹{court.peakPrice}/hr</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Utilization:</span>
                  <span className="font-medium">{court.utilization}%</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Monthly Revenue:</span>
                  <span className="font-medium text-green-600">₹{court.revenue.toLocaleString()}</span>
                </div>

                <div className="flex gap-2 pt-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        <Settings className="h-3 w-3 mr-1" />
                        Manage
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl">
                      <DialogHeader>
                        <DialogTitle>Manage {court.name}</DialogTitle>
                      </DialogHeader>
                      <CourtManagementModal
                        court={court}
                        onStatusChange={handleStatusChange}
                        onDelete={handleDeleteCourt}
                      />
                    </DialogContent>
                  </Dialog>

                  <Select value={court.status} onValueChange={(value) => handleStatusChange(court.id, value)}>
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function CourtManagementModal({
  court,
  onStatusChange,
  onDelete,
}: {
  court: any
  onStatusChange: (id: number, status: string) => void
  onDelete: (id: number) => void
}) {
  return (
    <Tabs defaultValue="details" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="pricing">Pricing</TabsTrigger>
        <TabsTrigger value="schedule">Schedule</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
      </TabsList>

      <TabsContent value="details" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <Label>Court Name</Label>
              <Input value={court.name} readOnly />
            </div>
            <div>
              <Label>Sport</Label>
              <Input value={court.sport} readOnly />
            </div>
            <div>
              <Label>Type</Label>
              <Input value={court.type} readOnly />
            </div>
            <div>
              <Label>Capacity</Label>
              <Input value={court.capacity} readOnly />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Description</Label>
              <Textarea value={court.description} readOnly rows={3} />
            </div>
            <div>
              <Label>Features</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {court.features.map((feature: string) => (
                  <Badge key={feature} variant="outline" className="text-xs">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <Label>Amenities</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {court.amenities.map((amenity: string) => (
                  <Badge key={amenity} variant="secondary" className="text-xs">
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-4 border-t">
          <Button variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Edit Details
          </Button>
          <Button variant="outline">
            <Camera className="h-4 w-4 mr-2" />
            Manage Photos
          </Button>
          <Button variant="destructive" onClick={() => onDelete(court.id)}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Court
          </Button>
        </div>
      </TabsContent>

      <TabsContent value="pricing" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Base Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Regular Hours (₹/hour)</Label>
                <Input type="number" value={court.basePrice} />
              </div>
              <div>
                <Label>Peak Hours (₹/hour)</Label>
                <Input type="number" value={court.peakPrice} />
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="dynamic-pricing" />
                <Label htmlFor="dynamic-pricing">Enable Dynamic Pricing</Label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Peak Hours</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Weekday Peak Start</Label>
                <Input type="time" defaultValue="18:00" />
              </div>
              <div>
                <Label>Weekday Peak End</Label>
                <Input type="time" defaultValue="22:00" />
              </div>
              <div>
                <Label>Weekend Peak Start</Label>
                <Input type="time" defaultValue="09:00" />
              </div>
              <div>
                <Label>Weekend Peak End</Label>
                <Input type="time" defaultValue="21:00" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-2 pt-4 border-t">
          <Button>Save Pricing Changes</Button>
          <Button variant="outline">Reset to Default</Button>
        </div>
      </TabsContent>

      <TabsContent value="schedule" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Operating Hours</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Weekday Start</Label>
                <Input type="time" value={court.operatingHours.weekday.start} />
              </div>
              <div>
                <Label>Weekday End</Label>
                <Input type="time" value={court.operatingHours.weekday.end} />
              </div>
              <div>
                <Label>Weekend Start</Label>
                <Input type="time" value={court.operatingHours.weekend.start} />
              </div>
              <div>
                <Label>Weekend End</Label>
                <Input type="time" value={court.operatingHours.weekend.end} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Maintenance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Current Schedule</Label>
                <Input value={court.maintenanceSchedule} readOnly />
              </div>
              <div>
                <Label>Next Maintenance</Label>
                <Input type="datetime-local" />
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="auto-maintenance" />
                <Label htmlFor="auto-maintenance">Auto-schedule maintenance</Label>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-2 pt-4 border-t">
          <Button>Save Schedule Changes</Button>
          <Button variant="outline">Schedule Maintenance</Button>
        </div>
      </TabsContent>

      <TabsContent value="analytics" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{court.utilization}%</div>
              <div className="text-sm text-muted-foreground">Utilization Rate</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">₹{court.revenue.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Monthly Revenue</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">4.8</div>
              <div className="text-sm text-muted-foreground">Average Rating</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Performance Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Peak booking hours:</span>
                <span className="font-medium">6:00 PM - 9:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Most popular day:</span>
                <span className="font-medium">Saturday</span>
              </div>
              <div className="flex justify-between">
                <span>Average booking duration:</span>
                <span className="font-medium">1.2 hours</span>
              </div>
              <div className="flex justify-between">
                <span>Repeat customer rate:</span>
                <span className="font-medium">68%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

function AddEditCourtForm({ onClose }: { onClose: () => void }) {
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast({
      title: "Court Added",
      description: "New court has been successfully added.",
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Court Name</Label>
          <Input id="name" placeholder="e.g., Badminton Court 3" required />
        </div>
        <div>
          <Label htmlFor="sport">Sport</Label>
          <Select required>
            <SelectTrigger>
              <SelectValue placeholder="Select sport" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="badminton">Badminton</SelectItem>
              <SelectItem value="tennis">Tennis</SelectItem>
              <SelectItem value="squash">Squash</SelectItem>
              <SelectItem value="football">Football</SelectItem>
              <SelectItem value="basketball">Basketball</SelectItem>
              <SelectItem value="cricket">Cricket</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="type">Court Type</Label>
          <Select required>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="indoor">Indoor</SelectItem>
              <SelectItem value="outdoor">Outdoor</SelectItem>
              <SelectItem value="semi-indoor">Semi-Indoor</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="capacity">Capacity</Label>
          <Input id="capacity" type="number" placeholder="e.g., 4" required />
        </div>
        <div>
          <Label htmlFor="basePrice">Base Price (₹/hour)</Label>
          <Input id="basePrice" type="number" placeholder="e.g., 25" required />
        </div>
        <div>
          <Label htmlFor="peakPrice">Peak Price (₹/hour)</Label>
          <Input id="peakPrice" type="number" placeholder="e.g., 35" required />
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" placeholder="Describe the court features and amenities..." rows={3} />
      </div>

      <div>
        <Label>Features</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {[
            "AC",
            "Professional Lighting",
            "Wooden Flooring",
            "Synthetic Surface",
            "Glass Back Wall",
            "Professional Net",
          ].map((feature) => (
            <div key={feature} className="flex items-center space-x-2">
              <input type="checkbox" id={feature} className="rounded" />
              <Label htmlFor={feature} className="text-sm">
                {feature}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label>Amenities</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {["Equipment Rental", "Towel Service", "Ball Machine", "Coaching Available", "Refreshments", "Parking"].map(
            (amenity) => (
              <div key={amenity} className="flex items-center space-x-2">
                <input type="checkbox" id={amenity} className="rounded" />
                <Label htmlFor={amenity} className="text-sm">
                  {amenity}
                </Label>
              </div>
            ),
          )}
        </div>
      </div>

      <div>
        <Label>Court Images</Label>
        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
          <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
          <p className="text-xs text-muted-foreground">PNG, JPG up to 10MB</p>
        </div>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" className="flex-1">
          Add Court
        </Button>
        <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
          Cancel
        </Button>
      </div>
    </form>
  )
}
