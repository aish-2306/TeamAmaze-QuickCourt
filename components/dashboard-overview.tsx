"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { TrendingUp, Calendar, Users, DollarSign, Star, Clock, MapPin, AlertCircle, CheckCircle } from "lucide-react"

// Mock data
const revenueData = [
  { month: "Jan", revenue: 45000, bookings: 120 },
  { month: "Feb", revenue: 52000, bookings: 140 },
  { month: "Mar", revenue: 48000, bookings: 130 },
  { month: "Apr", revenue: 61000, bookings: 165 },
  { month: "May", revenue: 55000, bookings: 150 },
  { month: "Jun", revenue: 67000, bookings: 180 },
]

const courtUtilization = [
  { name: "Badminton Court 1", utilization: 85, color: "#22c55e" },
  { name: "Badminton Court 2", utilization: 78, color: "#3b82f6" },
  { name: "Tennis Court 1", utilization: 92, color: "#f59e0b" },
  { name: "Squash Court 1", utilization: 65, color: "#ef4444" },
]

const sportDistribution = [
  { name: "Badminton", value: 45, color: "#22c55e" },
  { name: "Tennis", value: 30, color: "#3b82f6" },
  { name: "Squash", value: 25, color: "#f59e0b" },
]

const recentBookings = [
  {
    id: 1,
    customer: "Rajesh Kumar",
    avatar: "/male-player-avatar.png",
    court: "Badminton Court 1",
    time: "10:00 AM - 11:00 AM",
    date: "Today",
    status: "confirmed",
    amount: 25,
  },
  {
    id: 2,
    customer: "Priya Sharma",
    avatar: "/placeholder-i1ifa.png",
    court: "Tennis Court 1",
    time: "2:00 PM - 3:00 PM",
    date: "Today",
    status: "pending",
    amount: 35,
  },
  {
    id: 3,
    customer: "Amit Patel",
    avatar: "/tennis-player-avatar.png",
    court: "Squash Court 1",
    time: "6:00 PM - 7:00 PM",
    date: "Tomorrow",
    status: "confirmed",
    amount: 30,
  },
]

export function DashboardOverview() {
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹67,000</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +12% from last month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">180</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +8% from last month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">124</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +15% from last month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.8</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +0.2 from last month
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`₹${value}`, "Revenue"]} />
                <Bar dataKey="revenue" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sport Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Sport Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sportDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sportDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}%`, "Bookings"]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4">
              {sportDistribution.map((entry) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="text-sm">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Court Utilization */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Court Utilization
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {courtUtilization.map((court) => (
              <div key={court.name} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{court.name}</span>
                  <span className="text-muted-foreground">{court.utilization}%</span>
                </div>
                <Progress value={court.utilization} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Today's Schedule */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Today's Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                <div>
                  <p className="text-sm font-medium">9:00 AM - 10:00 AM</p>
                  <p className="text-xs text-muted-foreground">Badminton Court 1</p>
                </div>
                <Badge variant="default" className="bg-green-500">
                  Active
                </Badge>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                <div>
                  <p className="text-sm font-medium">10:00 AM - 11:00 AM</p>
                  <p className="text-xs text-muted-foreground">Tennis Court 1</p>
                </div>
                <Badge variant="secondary">Upcoming</Badge>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                <div>
                  <p className="text-sm font-medium">2:00 PM - 3:00 PM</p>
                  <p className="text-xs text-muted-foreground">Squash Court 1</p>
                </div>
                <Badge variant="outline">Available</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Bookings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Bookings</CardTitle>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src={booking.avatar || "/placeholder.svg"} alt={booking.customer} />
                    <AvatarFallback>{booking.customer.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{booking.customer}</p>
                    <p className="text-sm text-muted-foreground">{booking.court}</p>
                    <p className="text-xs text-muted-foreground">
                      {booking.date} • {booking.time}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-semibold">₹{booking.amount}</p>
                    <Badge
                      variant={booking.status === "confirmed" ? "default" : "secondary"}
                      className={booking.status === "confirmed" ? "bg-green-500" : ""}
                    >
                      {booking.status === "confirmed" ? (
                        <CheckCircle className="h-3 w-3 mr-1" />
                      ) : (
                        <AlertCircle className="h-3 w-3 mr-1" />
                      )}
                      {booking.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
