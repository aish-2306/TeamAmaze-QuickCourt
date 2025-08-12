"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, MapPin, Clock, Eye, EyeOff, Book, User } from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"

const mockBookings = [
  {
    id: 1,
    venue: "Skyline Badminton Court (Badminton)",
    date: "18 June 2025",
    time: "5:00 PM - 6:00 PM",
    location: "Rajkot, Gujarat",
    status: "Confirmed",
    statusColor: "bg-green-500",
  },
  {
    id: 2,
    venue: "Skyline Badminton Court (Badminton)",
    date: "18 June 2025",
    time: "5:00 PM - 6:00 PM",
    location: "Rajkot, Gujarat",
    status: "Confirmed",
    statusColor: "bg-green-500",
  },
]

export default function ProfilePage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("bookings")
  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    oldPassword: "",
    newPassword: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    toast({
      title: "Profile updated",
      description: "Your profile has been updated successfully.",
    })
  }

  const handleReset = () => {
    setFormData({
      fullName: user?.name || "",
      email: user?.email || "",
      oldPassword: "",
      newPassword: "",
    })
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please log in to view your profile</h1>
          <Button asChild>
            <a href="/auth/login">Login</a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b px-4 py-3">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <h1 className="text-xl font-bold">QUICKCOURT</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Book className="h-5 w-5" />
              <span className="text-sm">Book</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="text-sm">Mitchell Admin</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Left Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-2 border-gray-200 rounded-2xl">
              <CardContent className="p-6">
                {/* Profile Avatar */}
                <div className="text-center mb-6">
                  <Avatar className="w-20 h-20 mx-auto mb-4">
                    <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                    <AvatarFallback className="text-lg">{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <h3 className="font-semibold text-gray-900">{user.name}</h3>
                  <p className="text-sm text-gray-600">{user.id}</p>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>

                {/* Navigation Buttons */}
                <div className="space-y-2">
                  <Button
                    variant={activeTab === "profile" ? "default" : "outline"}
                    className={`w-full justify-start ${
                      activeTab === "profile" ? "bg-green-500 text-white" : "bg-transparent"
                    }`}
                    onClick={() => setActiveTab("profile")}
                  >
                    Edit Profile
                  </Button>
                  <Button
                    variant={activeTab === "bookings" ? "default" : "outline"}
                    className={`w-full justify-start ${
                      activeTab === "bookings" ? "bg-green-500 text-white" : "bg-transparent"
                    }`}
                    onClick={() => setActiveTab("bookings")}
                  >
                    All Bookings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === "bookings" && (
              <Card className="border-2 border-gray-200 rounded-2xl">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <Button variant="default" className="bg-green-500 text-white px-6 py-2 rounded-lg">
                      All Bookings
                    </Button>
                    <Button variant="outline" className="px-6 py-2 rounded-lg bg-transparent">
                      Cancelled
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {mockBookings.map((booking) => (
                      <Card key={booking.id} className="border border-gray-200 rounded-lg">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 mb-2">{booking.venue}</h4>
                              <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  <span>{booking.date}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  <span>{booking.time}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <MapPin className="h-4 w-4" />
                                <span>{booking.location}</span>
                              </div>
                              <div className="mt-2">
                                <Badge className={`${booking.statusColor} text-white`}>{booking.status}</Badge>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" className="bg-transparent">
                                Cancel Booking
                              </Button>
                              <Button size="sm" variant="outline" className="bg-transparent">
                                Write Review
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {mockBookings.length === 0 && (
                    <div className="text-center py-12">
                      <p className="text-gray-500">No cancel booking button for past dates</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {activeTab === "profile" && (
              <Card className="border-2 border-gray-200 rounded-2xl">
                <CardContent className="p-6">
                  <div className="grid lg:grid-cols-2 gap-8">
                    {/* Left Column - Profile Info */}
                    <div>
                      <div className="text-center mb-6">
                        <Avatar className="w-24 h-24 mx-auto mb-4">
                          <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                          <AvatarFallback className="text-xl">{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <h3 className="font-semibold text-gray-900">{user.name}</h3>
                        <p className="text-sm text-gray-600">{user.id}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>

                      <Button variant="default" className="w-full bg-green-500 text-white py-2 rounded-lg mb-4">
                        Edit Profile
                      </Button>
                      <Button variant="outline" className="w-full bg-transparent py-2 rounded-lg">
                        All Bookings
                      </Button>
                    </div>

                    {/* Right Column - Edit Form */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <Input
                          type="text"
                          value={formData.fullName}
                          onChange={(e) => handleInputChange("fullName", e.target.value)}
                          className="w-full h-10 px-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-0"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <Input
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                          className="w-full h-10 px-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-0"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Old Password</label>
                        <div className="relative">
                          <Input
                            type={showOldPassword ? "text" : "password"}
                            value={formData.oldPassword}
                            onChange={(e) => handleInputChange("oldPassword", e.target.value)}
                            className="w-full h-10 px-3 pr-10 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-0"
                          />
                          <button
                            type="button"
                            onClick={() => setShowOldPassword(!showOldPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showOldPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                        <div className="relative">
                          <Input
                            type={showNewPassword ? "text" : "password"}
                            value={formData.newPassword}
                            onChange={(e) => handleInputChange("newPassword", e.target.value)}
                            className="w-full h-10 px-3 pr-10 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-0"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-3 pt-4">
                        <Button
                          onClick={handleReset}
                          variant="outline"
                          className="flex-1 bg-transparent border-gray-300 text-gray-700"
                        >
                          Reset
                        </Button>
                        <Button onClick={handleSave} className="flex-1 bg-green-500 text-white hover:bg-green-600">
                          Save
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
