"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Star, ThumbsUp, MessageSquare, Filter } from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

interface VenueReviewsProps {
  venueId: number
}

// Mock reviews data
const mockReviews = [
  {
    id: 1,
    user: {
      name: "Rajesh Kumar",
      avatar: "/male-player-avatar.png",
      verified: true,
    },
    rating: 5,
    date: new Date("2024-01-15"),
    review:
      "Excellent facility with top-notch badminton courts. The air conditioning works perfectly and the lighting is professional grade. Staff is very helpful and the booking process was smooth.",
    sport: "Badminton",
    helpful: 12,
    images: ["/review-court-1.png", "/review-facilities-1.png"],
  },
  {
    id: 2,
    user: {
      name: "Priya Sharma",
      avatar: "/placeholder-i1ifa.png",
      verified: true,
    },
    rating: 4,
    date: new Date("2024-01-10"),
    review:
      "Great tennis courts with good maintenance. The only issue was parking during peak hours, but overall a fantastic experience. Will definitely book again!",
    sport: "Tennis",
    helpful: 8,
    images: [],
  },
  {
    id: 3,
    user: {
      name: "Amit Patel",
      avatar: "/tennis-player-avatar.png",
      verified: false,
    },
    rating: 5,
    date: new Date("2024-01-08"),
    review:
      "Perfect venue for serious players. The squash court is regulation size with excellent acoustics. Equipment rental service is also available which is very convenient.",
    sport: "Squash",
    helpful: 15,
    images: ["/review-squash-court.png"],
  },
  {
    id: 4,
    user: {
      name: "Sarah Johnson",
      avatar: "/female-player-avatar.png",
      verified: true,
    },
    rating: 4,
    date: new Date("2024-01-05"),
    review:
      "Clean facilities and professional setup. The changing rooms are spacious and well-maintained. Cafeteria has good options too. Slightly expensive but worth it for the quality.",
    sport: "Badminton",
    helpful: 6,
    images: [],
  },
]

const ratingDistribution = [
  { stars: 5, count: 78, percentage: 63 },
  { stars: 4, count: 32, percentage: 26 },
  { stars: 3, count: 10, percentage: 8 },
  { stars: 2, count: 3, percentage: 2 },
  { stars: 1, count: 1, percentage: 1 },
]

export function VenueReviews({ venueId }: VenueReviewsProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [reviews, setReviews] = useState(mockReviews)
  const [newReview, setNewReview] = useState("")
  const [newRating, setNewRating] = useState(0)
  const [filterBySport, setFilterBySport] = useState("all")
  const [showWriteReview, setShowWriteReview] = useState(false)

  const averageRating = 4.8
  const totalReviews = 124

  const filteredReviews =
    filterBySport === "all"
      ? reviews
      : reviews.filter((review) => review.sport.toLowerCase() === filterBySport.toLowerCase())

  const handleSubmitReview = () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to write a review.",
        variant: "destructive",
      })
      return
    }

    if (!newReview.trim() || newRating === 0) {
      toast({
        title: "Complete your review",
        description: "Please provide a rating and write your review.",
        variant: "destructive",
      })
      return
    }

    const review = {
      id: reviews.length + 1,
      user: {
        name: user.name,
        avatar: user.avatar || "/placeholder.svg",
        verified: true,
      },
      rating: newRating,
      date: new Date(),
      review: newReview,
      sport: "General",
      helpful: 0,
      images: [],
    }

    setReviews([review, ...reviews])
    setNewReview("")
    setNewRating(0)
    setShowWriteReview(false)

    toast({
      title: "Review submitted!",
      description: "Thank you for your feedback.",
    })
  }

  const handleHelpful = (reviewId: number) => {
    setReviews(reviews.map((review) => (review.id === reviewId ? { ...review, helpful: review.helpful + 1 } : review)))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Reviews & Ratings
          </span>
          <Dialog open={showWriteReview} onOpenChange={setShowWriteReview}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Write Review
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Write a Review</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Your Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onClick={() => setNewRating(star)} className="p-1">
                        <Star
                          className={`h-6 w-6 ${
                            star <= newRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Your Review</label>
                  <Textarea
                    placeholder="Share your experience with this venue..."
                    value={newReview}
                    onChange={(e) => setNewReview(e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowWriteReview(false)} className="flex-1">
                    Cancel
                  </Button>
                  <Button onClick={handleSubmitReview} className="flex-1">
                    Submit Review
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Rating Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="text-center">
            <div className="text-4xl font-bold mb-2">{averageRating}</div>
            <div className="flex items-center justify-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-5 w-5 ${
                    star <= Math.floor(averageRating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{totalReviews} reviews</p>
          </div>

          <div className="space-y-2">
            {ratingDistribution.map((item) => (
              <div key={item.stars} className="flex items-center gap-2 text-sm">
                <span className="w-8">{item.stars}★</span>
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${item.percentage}%` }} />
                </div>
                <span className="w-8 text-muted-foreground">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filter by sport:</span>
          <div className="flex gap-2">
            <Button
              variant={filterBySport === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterBySport("all")}
            >
              All
            </Button>
            {["Badminton", "Tennis", "Squash"].map((sport) => (
              <Button
                key={sport}
                variant={filterBySport === sport ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterBySport(sport)}
              >
                {sport}
              </Button>
            ))}
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {filteredReviews.map((review) => (
            <div key={review.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={review.user.avatar || "/placeholder.svg"} alt={review.user.name} />
                    <AvatarFallback>{review.user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{review.user.name}</span>
                      {review.user.verified && (
                        <Badge variant="secondary" className="text-xs">
                          Verified
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{format(review.date, "MMM dd, yyyy")}</span>
                      <Badge variant="outline" className="text-xs">
                        {review.sport}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="text-sm leading-relaxed">{review.review}</p>

              {review.images.length > 0 && (
                <div className="flex gap-2">
                  {review.images.map((image, index) => (
                    <div key={index} className="w-16 h-16 rounded-lg overflow-hidden">
                      <img
                        src={image || "/placeholder.svg"}
                        alt={`Review image ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t">
                <button
                  onClick={() => handleHelpful(review.id)}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <ThumbsUp className="h-3 w-3" />
                  Helpful ({review.helpful})
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredReviews.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No reviews found for the selected filter.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
