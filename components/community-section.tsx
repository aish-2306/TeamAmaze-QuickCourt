import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Users, Calendar, Trophy, MapPin, Clock, Star } from "lucide-react"
import Link from "next/link"

const lookingForPlayers = [
  {
    id: 1,
    sport: "Badminton",
    level: "Intermediate",
    venue: "SportZone Arena",
    date: "Today",
    time: "6:00 PM",
    playersNeeded: 1,
    totalPlayers: 4,
    organizer: {
      name: "Rahul Kumar",
      avatar: "/male-player-avatar.png",
      rating: 4.2,
    },
  },
  {
    id: 2,
    sport: "Football",
    level: "Beginner",
    venue: "Green Turf Club",
    date: "Tomorrow",
    time: "7:30 AM",
    playersNeeded: 6,
    totalPlayers: 11,
    organizer: {
      name: "Priya Sharma",
      avatar: "/placeholder-i1ifa.png",
      rating: 4.5,
    },
  },
  {
    id: 3,
    sport: "Tennis",
    level: "Advanced",
    venue: "Ace Tennis Academy",
    date: "This Weekend",
    time: "9:00 AM",
    playersNeeded: 1,
    totalPlayers: 2,
    organizer: {
      name: "Amit Patel",
      avatar: "/tennis-player-avatar.png",
      rating: 4.8,
    },
  },
]

const upcomingTournaments = [
  {
    id: 1,
    name: "Bangalore Badminton Championship",
    sport: "Badminton",
    date: "Dec 15-17, 2024",
    venue: "Multiple Venues",
    participants: 128,
    prizePool: "₹50,000",
    registrationFee: "₹500",
  },
  {
    id: 2,
    name: "Weekend Football League",
    sport: "Football",
    date: "Every Saturday",
    venue: "Green Turf Club",
    participants: 64,
    prizePool: "₹25,000",
    registrationFee: "₹300",
  },
]

export function CommunitySection() {
  return (
    <section className="py-16 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">Join the Community</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Connect with players, join matches, and compete in tournaments
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
          {/* Looking for Players */}
          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Users className="h-5 w-5 text-primary" />
                  Looking for Players
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                {lookingForPlayers.map((match) => (
                  <div
                    key={match.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors gap-3 sm:gap-4"
                  >
                    <div className="flex items-center gap-3 sm:gap-4">
                      <Avatar className="h-10 w-10 sm:h-12 sm:w-12">
                        <AvatarImage src={match.organizer.avatar || "/placeholder.svg"} alt={match.organizer.name} />
                        <AvatarFallback>{match.organizer.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <Badge variant="outline" className="text-xs">
                            {match.sport}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {match.level}
                          </Badge>
                        </div>
                        <p className="font-medium text-sm truncate">{match.organizer.name}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span>{match.organizer.rating}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col sm:text-right gap-1">
                      <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">{match.venue}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{match.date}</span>
                        <Clock className="h-3 w-3 ml-2" />
                        <span>{match.time}</span>
                      </div>
                      <div className="text-xs text-primary font-medium">
                        Need {match.playersNeeded} more player{match.playersNeeded > 1 ? "s" : ""}
                      </div>
                    </div>
                    <Button size="sm" className="w-full sm:w-auto sm:ml-4">
                      Join Match
                    </Button>
                  </div>
                ))}
                <div className="text-center pt-4">
                  <Button variant="outline" asChild>
                    <Link href="/community">View All Matches</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tournaments */}
          <div className="xl:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Trophy className="h-5 w-5 text-primary" />
                  Tournaments
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                {upcomingTournaments.map((tournament) => (
                  <div key={tournament.id} className="p-3 sm:p-4 rounded-lg border bg-card">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {tournament.sport}
                      </Badge>
                    </div>
                    <h4 className="font-semibold text-sm mb-2 leading-tight">{tournament.name}</h4>
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">{tournament.date}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">{tournament.venue}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3 flex-shrink-0" />
                        <span>{tournament.participants} participants</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Trophy className="h-3 w-3 flex-shrink-0" />
                        <span>Prize: {tournament.prizePool}</span>
                      </div>
                    </div>
                    <Button size="sm" className="w-full mt-3 text-xs">
                      Register - {tournament.registrationFee}
                    </Button>
                  </div>
                ))}
                <div className="text-center pt-4">
                  <Button variant="outline" asChild>
                    <Link href="/tournaments">View All Tournaments</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Community Stats */}
        <div className="mt-12 sm:mt-16 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="text-center p-4 sm:p-6 rounded-lg bg-card">
            <div className="font-scoreboard text-2xl sm:text-3xl font-bold text-primary mb-2">5,234</div>
            <div className="text-xs sm:text-sm text-muted-foreground">Active Players</div>
          </div>
          <div className="text-center p-4 sm:p-6 rounded-lg bg-card">
            <div className="font-scoreboard text-2xl sm:text-3xl font-bold text-primary mb-2">1,456</div>
            <div className="text-xs sm:text-sm text-muted-foreground">Matches Played</div>
          </div>
          <div className="text-center p-4 sm:p-6 rounded-lg bg-card">
            <div className="font-scoreboard text-2xl sm:text-3xl font-bold text-primary mb-2">89</div>
            <div className="text-xs sm:text-sm text-muted-foreground">Active Groups</div>
          </div>
          <div className="text-center p-4 sm:p-6 rounded-lg bg-card">
            <div className="font-scoreboard text-2xl sm:text-3xl font-bold text-primary mb-2">24</div>
            <div className="text-xs sm:text-sm text-muted-foreground">Tournaments</div>
          </div>
        </div>
      </div>
    </section>
  )
}
