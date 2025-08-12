"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/components/auth-provider"
import { AuthDialog } from "@/components/auth-dialog"
import { useToast } from "@/hooks/use-toast"
import { Clock, Users, CreditCard, CheckCircle, AlertCircle, Trophy } from "lucide-react"
import { format, addDays, isSameDay, isToday, isTomorrow } from "date-fns"

interface VenueBookingProps {
  venue: any
}

// Mock booking data
const mockBookings = [
  { date: new Date(), courtId: 1, timeSlot: "09:00-10:00" },
  { date: new Date(), courtId: 1, timeSlot: "10:00-11:00" },
  { date: new Date(), courtId: 2, timeSlot: "14:00-15:00" },
  { date: addDays(new Date(), 1), courtId: 1, timeSlot: "18:00-19:00" },
]

const timeSlots = [
  "06:00-07:00",
  "07:00-08:00",
  "08:00-09:00",
  "09:00-10:00",
  "10:00-11:00",
  "11:00-12:00",
  "12:00-13:00",
  "13:00-14:00",
  "14:00-15:00",
  "15:00-16:00",
  "16:00-17:00",
  "17:00-18:00",
  "18:00-19:00",
  "19:00-20:00",
  "20:00-21:00",
  "21:00-22:00",
  "22:00-23:00",
]

export function VenueBooking({ venue }: VenueBookingProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedCourt, setSelectedCourt] = useState(venue.courts[0])
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("")
  const [showAuthDialog, setShowAuthDialog] = useState(false)
  const [authMode, setAuthMode] = useState<"login" | "register">("login")
  const [bookingStep, setBookingStep] = useState<"select" | "confirm" | "payment" | "success">("select")

  const isSlotBooked = (date: Date, courtId: number, timeSlot: string) => {
    return mockBookings.some(
      (booking) => isSameDay(booking.date, date) && booking.courtId === courtId && booking.timeSlot === timeSlot,
    )
  }

  const getDateLabel = (date: Date) => {
    if (isToday(date)) return "Today"
    if (isTomorrow(date)) return "Tomorrow"
    return format(date, "MMM dd")
  }

  const handleBooking = () => {
    if (!user) {
      setShowAuthDialog(true)
      return
    }

    if (!selectedTimeSlot) {
      toast({
        title: "Select Time Slot",
        description: "Please select a time slot to continue.",
        variant: "destructive",
      })
      return
    }

    setBookingStep("confirm")
  }

  const confirmBooking = () => {
    setBookingStep("payment")
    // Simulate payment processing
    setTimeout(() => {
      setBookingStep("success")
      toast({
        title: "Booking Confirmed!",
        description: "Your court has been successfully booked.",
      })
    }, 2000)
  }

  const resetBooking = () => {
    setBookingStep("select")
    setSelectedTimeSlot("")
  }

  if (bookingStep === "success") {
    return (
      <Card className="sticky top-8">
        <CardContent className="p-6 text-center space-y-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-2">Booking Confirmed!</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Your court has been successfully booked. Check your email for confirmation details.
            </p>
          </div>
          <div className="bg-muted rounded-lg p-4 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span>Court:</span>
              <span className="font-medium">{selectedCourt.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Date:</span>
              <span className="font-medium">{format(selectedDate, "MMM dd, yyyy")}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Time:</span>
              <span className="font-medium">{selectedTimeSlot}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold">
              <span>Total:</span>
              <span>₹{selectedCourt.price}</span>
            </div>
          </div>
          <Button onClick={resetBooking} className="w-full">
            Book Another Court
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (bookingStep === "payment") {
    return (
      <Card className="sticky top-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Payment Processing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <CreditCard className="h-8 w-8 text-primary" />
            </div>
            <p className="text-muted-foreground">Processing your payment...</p>
            <p className="text-sm text-muted-foreground mt-2">Please wait while we confirm your booking</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (bookingStep === "confirm") {
    return (
      <Card className="sticky top-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-primary" />
            Confirm Booking
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted rounded-lg p-4 space-y-3">
            <h4 className="font-semibold">Booking Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Venue:</span>
                <span className="font-medium">{venue.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Court:</span>
                <span className="font-medium">{selectedCourt.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span className="font-medium">{format(selectedDate, "MMM dd, yyyy")}</span>
              </div>
              <div className="flex justify-between">
                <span>Time:</span>
                <span className="font-medium">{selectedTimeSlot}</span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium">1 hour</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total Amount:</span>
                <span>₹{selectedCourt.price}</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <p className="font-medium">Cancellation Policy</p>
                <p className="text-xs mt-1">Free cancellation up to 2 hours before your booking time.</p>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setBookingStep("select")} className="flex-1">
              Back
            </Button>
            <Button onClick={confirmBooking} className="flex-1 stadium-glow">
              Confirm & Pay
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="sticky top-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            Book Your Court
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Court Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">Select Court</label>
            <Select
              value={selectedCourt.id.toString()}
              onValueChange={(value) => {
                const court = venue.courts.find((c: any) => c.id.toString() === value)
                setSelectedCourt(court)
                setSelectedTimeSlot("") // Reset time slot when court changes
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {venue.courts.map((court: any) => (
                  <SelectItem key={court.id} value={court.id.toString()}>
                    <div className="flex items-center justify-between w-full">
                      <span>{court.name}</span>
                      <Badge variant="outline" className="ml-2">
                        ₹{court.price}/hr
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">Select Date</label>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                if (date) {
                  setSelectedDate(date)
                  setSelectedTimeSlot("") // Reset time slot when date changes
                }
              }}
              disabled={(date) => date < new Date() || date > addDays(new Date(), 30)}
              className="rounded-md border w-full"
            />
          </div>

          {/* Time Slot Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Available Time Slots - {getDateLabel(selectedDate)}
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {timeSlots.map((slot) => {
                const isBooked = isSlotBooked(selectedDate, selectedCourt.id, slot)
                const isSelected = selectedTimeSlot === slot

                return (
                  <Button
                    key={slot}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    disabled={isBooked}
                    onClick={() => setSelectedTimeSlot(slot)}
                    className={`text-xs ${isSelected ? "stadium-glow" : ""} ${isBooked ? "opacity-50" : ""}`}
                  >
                    {slot}
                    {isBooked && <span className="ml-1 text-xs">(Booked)</span>}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Pricing Summary */}
          {selectedTimeSlot && (
            <div className="bg-muted rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Court Fee (1 hour):</span>
                <span>₹{selectedCourt.price}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Platform Fee:</span>
                <span>₹0</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total:</span>
                <span>₹{selectedCourt.price}</span>
              </div>
            </div>
          )}

          {/* Book Button */}
          <Button onClick={handleBooking} className="w-full stadium-glow" disabled={!selectedTimeSlot}>
            {!user ? "Sign In to Book" : "Book Now"}
          </Button>

          {/* Quick Info */}
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Instant confirmation</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span>Free cancellation up to 2 hours before</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <AuthDialog open={showAuthDialog} onOpenChange={setShowAuthDialog} mode={authMode} onModeChange={setAuthMode} />
    </>
  )
}
