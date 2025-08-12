"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts"
import {
  TrendingUp,
  CalendarIcon,
  Users,
  DollarSign,
  Star,
  Download,
  Filter,
  BarChart3,
  PieChartIcon,
  Activity,
} from "lucide-react"
import { useState } from "react"

// Mock analytics data
const revenueData = [
  { month: "Jan", revenue: 45000, bookings: 120, customers: 85 },
  { month: "Feb", revenue: 52000, bookings: 140, customers: 95 },
  { month: "Mar", revenue: 48000, bookings: 130, customers: 88 },
  { month: "Apr", revenue: 61000, bookings: 165, customers: 110 },
  { month: "May", revenue: 55000, bookings: 150, customers: 102 },
  { month: "Jun", revenue: 67000, bookings: 180, customers: 124 },
  { month: "Jul", revenue: 72000, bookings: 195, customers: 135 },
  { month: "Aug", revenue: 68000, bookings: 185, customers: 128 },
  { month: "Sep", revenue: 75000, bookings: 205, customers: 142 },
  { month: "Oct", revenue: 71000, bookings: 192, customers: 138 },
  { month: "Nov", revenue: 78000, bookings: 210, customers: 148 },
  { month: "Dec", revenue: 82000, bookings: 225, customers: 156 },
]

const dailyRevenueData = [
  { day: "Mon", revenue: 2400, bookings: 8 },
  { day: "Tue", revenue: 2800, bookings: 10 },
  { day: "Wed", revenue: 2200, bookings: 7 },
  { day: "Thu", revenue: 3200, bookings: 12 },
  { day: "Fri", revenue: 3800, bookings: 14 },
  { day: "Sat", revenue: 4500, bookings: 18 },
  { day: "Sun", revenue: 4200, bookings: 16 },
]

const sportDistribution = [
  { name: "Badminton", value: 45, revenue: 28500, color: "#22c55e" },
  { name: "Tennis", value: 30, revenue: 24600, color: "#3b82f6" },
  { name: "Squash", value: 15, revenue: 12300, color: "#f59e0b" },
  { name: "Football", value: 10, revenue: 8200, color: "#ef4444" },
]

const peakHoursData = [
  { hour: "6 AM", bookings: 5 },
  { hour: "7 AM", bookings: 8 },
  { hour: "8 AM", bookings: 12 },
  { hour: "9 AM", bookings: 15 },
  { hour: "10 AM", bookings: 18 },
  { hour: "11 AM", bookings: 14 },
  { hour: "12 PM", bookings: 10 },
  { hour: "1 PM", bookings: 8 },
  { hour: "2 PM", bookings: 12 },
  { hour: "3 PM", bookings: 16 },
  { hour: "4 PM", bookings: 20 },
  { hour: "5 PM", bookings: 25 },
  { hour: "6 PM", bookings: 32 },
  { hour: "7 PM", bookings: 28 },
  { hour: "8 PM", bookings: 24 },
  { hour: "9 PM", bookings: 18 },
  { hour: "10 PM", bookings: 12 },
  { hour: "11 PM", bookings: 6 },
]

const customerSegments = [
  { segment: "Regular Players", count: 85, percentage: 54, color: "#22c55e" },
  { segment: "Casual Players", count: 45, percentage: 29, color: "#3b82f6" },
  { segment: "Tournament Players", count: 18, percentage: 12, color: "#f59e0b" },
  { segment: "Corporate Groups", count: 8, percentage: 5, color: "#ef4444" },
]

export function AnalyticsDashboard() {
  const [dateRange, setDateRange] = useState("last30days")
  const [selectedMetric, setSelectedMetric] = useState("revenue")

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Analytics Filters
            </span>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last7days">Last 7 days</SelectItem>
                <SelectItem value="last30days">Last 30 days</SelectItem>
                <SelectItem value="last3months">Last 3 months</SelectItem>
                <SelectItem value="last6months">Last 6 months</SelectItem>
                <SelectItem value="lastyear">Last year</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedMetric} onValueChange={setSelectedMetric}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select metric" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="revenue">Revenue</SelectItem>
                <SelectItem value="bookings">Bookings</SelectItem>
                <SelectItem value="customers">Customers</SelectItem>
                <SelectItem value="utilization">Utilization</SelectItem>
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[200px] justify-start text-left font-normal bg-transparent">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  Custom Range
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" initialFocus />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹82,000</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +15.2% from last month
            </div>
            <div className="text-xs text-muted-foreground mt-1">Target: ₹85,000 (96.5%)</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">225</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +8.3% from last month
            </div>
            <div className="text-xs text-muted-foreground mt-1">Avg: 7.3 bookings/day</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +12.1% from last month
            </div>
            <div className="text-xs text-muted-foreground mt-1">Retention: 68%</div>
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
            <div className="text-xs text-muted-foreground mt-1">124 reviews this month</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`₹${value}`, "Revenue"]} />
                <Area type="monotone" dataKey="revenue" stroke="#22c55e" fill="#22c55e" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Daily Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Daily Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyRevenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip formatter={(value) => [`₹${value}`, "Revenue"]} />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sport Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              Sport Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={sportDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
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
            <div className="space-y-2 mt-4">
              {sportDistribution.map((entry) => (
                <div key={entry.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span>{entry.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{entry.value}%</div>
                    <div className="text-xs text-muted-foreground">₹{entry.revenue.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card>
          <CardHeader>
            <CardTitle>Peak Hours Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={peakHoursData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="bookings" stroke="#f59e0b" strokeWidth={2} dot={{ fill: "#f59e0b" }} />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Peak Hour:</span>
                <span className="font-medium">6:00 PM - 7:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Lowest Hour:</span>
                <span className="font-medium">6:00 AM - 7:00 AM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Average:</span>
                <span className="font-medium">15.2 bookings/hour</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Segments */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Segments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {customerSegments.map((segment) => (
                <div key={segment.segment} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{segment.segment}</span>
                    <span className="text-muted-foreground">
                      {segment.count} ({segment.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${segment.percentage}%`,
                        backgroundColor: segment.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Customers:</span>
                  <span className="font-medium">156</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">New This Month:</span>
                  <span className="font-medium text-green-600">+18</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Churn Rate:</span>
                  <span className="font-medium">5.2%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Insights & Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-green-50 border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="font-medium text-green-800">Strong Performance</span>
              </div>
              <p className="text-sm text-green-700">
                Revenue is up 15.2% this month. Peak hours (6-8 PM) are consistently booked.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="h-4 w-4 text-yellow-600" />
                <span className="font-medium text-yellow-800">Opportunity</span>
              </div>
              <p className="text-sm text-yellow-700">
                Morning slots (6-10 AM) have low utilization. Consider promotional pricing.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-800">Customer Growth</span>
              </div>
              <p className="text-sm text-blue-700">
                18 new customers this month. Focus on retention programs for casual players.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
