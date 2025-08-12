"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import {
  Search,
  Filter,
  CalendarIcon,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
} from "lucide-react"
import { format, addDays, subDays } from "date-fns"

// Mock bookings data
const mockBookings = [
  {
    id: "BK001",
    customer: {
      name: "Rajesh Kumar",
      email: "rajesh@example.com",
      phone: "+91 98765 43210",
      avatar: "/male-player-avatar.png",
    },
    court: "Badminton Court 1",
    sport: "Badminton",
    date: new Date(),
    timeSlot: "10:00 AM - 11:00 AM",
    duration: 1,
    amount: 25,
    status: "confirmed",
    paymentStatus: "paid",
    bookingDate: subDays(new Date(), 2),
    notes: "Regular customer, prefers court 1",
  },
  {
    id: "BK002",
    customer: {
      name: "Priya Sharma",
      email: "priya@example.com",
      phone: "+91 98765 43211",
      avatar: "/placeholder-i1ifa.png",
    },
    court: "Tennis Court 1",
    sport: "Tennis",
    date: addDays(new Date(), 1),
    timeSlot: "2:00 PM - 3:00 PM",
    duration: 1,
    amount: 35,
    status: "pending",
    paymentStatus: "pending",
    bookingDate: subDays(new Date(), 1),
    notes: "First time customer",
  },
  {
    id: "BK003",
    customer: {
      name: "Amit Patel",
      email: "amit@example.com",
      phone: "+91 98765 43212",
      avatar: "/tennis-player-avatar.png",
    },
    court: "Squash Court 1",
    sport: "Squash",
    date: new Date(),
    timeSlot: "6:00 PM - 7:00 PM",
    duration: 1,
    amount: 30,
    status: "confirmed",
    paymentStatus: "paid",
    bookingDate: subDays(new Date(), 3),
    notes: "Requested equipment rental",
  },
  {
    id: "BK004",
    customer: {
      name: "Sarah Johnson",
      email: "sarah@example.com",
      phone: "+91 98765 43213",
      avatar: "/female-player-avatar.png",
    },
    court: "Badminton Court 2",
    sport: "Badminton",
    date: addDays(new Date(), 2),
    timeSlot: "9:00 AM - 10:00 AM",
    duration: 1,
    amount: 25,
    status: "cancelled",
    paymentStatus: "refunded",
    bookingDate: subDays(new Date(), 1),
    notes: "Cancelled due to weather",
  },
]

export function BookingsManagement() {
  const { toast } = useToast()
  const [bookings, setBookings] = useState(mockBookings)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined)
  const [selectedBooking, setSelectedBooking] = useState<any>(null)

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.court.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || booking.status === statusFilter

    const matchesDate = !dateFilter || format(booking.date, "yyyy-MM-dd") === format(dateFilter, "yyyy-MM-dd")

    return matchesSearch && matchesStatus && matchesDate
  })

  const handleStatusChange = (bookingId: string, newStatus: string) => {
    setBookings(
      bookings.map((booking) =>
        booking.id === bookingId
          ? {
              ...booking,
              status: newStatus,
              paymentStatus: newStatus === "cancelled" ? "refunded" : booking.paymentStatus,
            }
          : booking,
      ),
    )

    toast({
      title: "Booking Updated",
      description: `Booking ${bookingId} status changed to ${newStatus}`,
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return (
          <Badge className="bg-green-500">
            <CheckCircle className="h-3 w-3 mr-1" />
            Confirmed
          </Badge>
        )
      case "pending":
        return (
          <Badge variant="secondary">
            <AlertCircle className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        )
      case "cancelled":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelled
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getPaymentBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-500">Paid</Badge>
      case "pending":
        return <Badge variant="secondary">Pending</Badge>
      case "refunded":
        return <Badge variant="outline">Refunded</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by customer name, booking ID, or court..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[180px] justify-start text-left font-normal bg-transparent">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateFilter ? format(dateFilter, "MMM dd, yyyy") : "Filter by date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateFilter}
                  onSelect={setDateFilter}
                  initialFocus
                  footer={
                    <Button variant="ghost" className="w-full" onClick={() => setDateFilter(undefined)}>
                      Clear Filter
                    </Button>
                  }
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {/* Bookings List */}
      <Card>
        <CardHeader>
          <CardTitle>Bookings ({filteredBookings.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src={booking.customer.avatar || "/placeholder.svg"} alt={booking.customer.name} />
                    <AvatarFallback>{booking.customer.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{booking.customer.name}</p>
                      <Badge variant="outline" className="text-xs">
                        {booking.id}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {booking.court}
                      </div>
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        {format(booking.date, "MMM dd")}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {booking.timeSlot}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right space-y-1">
                    <p className="font-semibold">₹{booking.amount}</p>
                    <div className="flex gap-2">
                      {getStatusBadge(booking.status)}
                      {getPaymentBadge(booking.paymentStatus)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedBooking(booking)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Booking Details - {booking.id}</DialogTitle>
                        </DialogHeader>
                        {selectedBooking && (
                          <BookingDetailsModal booking={selectedBooking} onStatusChange={handleStatusChange} />
                        )}
                      </DialogContent>
                    </Dialog>

                    <Select value={booking.status} onValueChange={(value) => handleStatusChange(booking.id, value)}>
                      <SelectTrigger className="w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="confirmed">Confirm</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="cancelled">Cancel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            ))}

            {filteredBookings.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No bookings found matching your criteria.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function BookingDetailsModal({
  booking,
  onStatusChange,
}: { booking: any; onStatusChange: (id: string, status: string) => void }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Information */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Customer Information</h3>
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={booking.customer.avatar || "/placeholder.svg"} alt={booking.customer.name} />
              <AvatarFallback>{booking.customer.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{booking.customer.name}</p>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {booking.customer.email}
                </div>
                <div className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {booking.customer.phone}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Information */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Booking Information</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Booking ID:</span>
              <span className="font-medium">{booking.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Court:</span>
              <span className="font-medium">{booking.court}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sport:</span>
              <span className="font-medium">{booking.sport}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date:</span>
              <span className="font-medium">{format(booking.date, "MMM dd, yyyy")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Time:</span>
              <span className="font-medium">{booking.timeSlot}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration:</span>
              <span className="font-medium">{booking.duration} hour</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount:</span>
              <span className="font-medium">₹{booking.amount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Status and Payment */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold text-lg mb-2">Status</h3>
          <div className="flex gap-2">
            <Badge
              className={
                booking.status === "confirmed"
                  ? "bg-green-500"
                  : booking.status === "pending"
                    ? "bg-yellow-500"
                    : "bg-red-500"
              }
            >
              {booking.status}
            </Badge>
            <Badge variant="outline">Payment: {booking.paymentStatus}</Badge>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-2">Booking Date</h3>
          <p className="text-sm text-muted-foreground">{format(booking.bookingDate, "MMM dd, yyyy 'at' hh:mm a")}</p>
        </div>
      </div>

      {/* Notes */}
      {booking.notes && (
        <div>
          <h3 className="font-semibold text-lg mb-2">Notes</h3>
          <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">{booking.notes}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t">
        <Button
          variant="outline"
          onClick={() => onStatusChange(booking.id, "confirmed")}
          disabled={booking.status === "confirmed"}
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Confirm
        </Button>
        <Button
          variant="outline"
          onClick={() => onStatusChange(booking.id, "cancelled")}
          disabled={booking.status === "cancelled"}
        >
          <XCircle className="h-4 w-4 mr-2" />
          Cancel
        </Button>
        <Button variant="outline">
          <Mail className="h-4 w-4 mr-2" />
          Send Email
        </Button>
      </div>
    </div>
  )
}
