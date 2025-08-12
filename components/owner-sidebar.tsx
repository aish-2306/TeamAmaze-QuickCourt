"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  LayoutDashboard,
  Calendar,
  MapPin,
  BarChart3,
  Settings,
  Users,
  Star,
  DollarSign,
  Bell,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/owner/dashboard",
    icon: LayoutDashboard,
    badge: null,
  },
  {
    name: "Bookings",
    href: "/owner/bookings",
    icon: Calendar,
    badge: "12",
  },
  {
    name: "Courts",
    href: "/owner/courts",
    icon: MapPin,
    badge: null,
  },
  {
    name: "Analytics",
    href: "/owner/analytics",
    icon: BarChart3,
    badge: null,
  },
  {
    name: "Reviews",
    href: "/owner/reviews",
    icon: Star,
    badge: "3",
  },
  {
    name: "Revenue",
    href: "/owner/revenue",
    icon: DollarSign,
    badge: null,
  },
  {
    name: "Customers",
    href: "/owner/customers",
    icon: Users,
    badge: null,
  },
]

const secondaryNavigation = [
  {
    name: "Settings",
    href: "/owner/settings",
    icon: Settings,
  },
  {
    name: "Notifications",
    href: "/owner/notifications",
    icon: Bell,
  },
  {
    name: "Help & Support",
    href: "/owner/help",
    icon: HelpCircle,
  },
]

export function OwnerSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className={`bg-card border-r transition-all duration-300 ${collapsed ? "w-16" : "w-64"}`}>
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          {!collapsed && (
            <div>
              <h2 className="font-heading text-lg font-semibold">Owner Portal</h2>
              <p className="text-xs text-muted-foreground">SportZone Arena</p>
            </div>
          )}
          <Button variant="ghost" size="icon" onClick={() => setCollapsed(!collapsed)} className="h-8 w-8">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1">{item.name}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="text-xs">
                          {item.badge}
                        </Badge>
                      )}
                    </>
                  )}
                </div>
              </Link>
            )
          })}

          <Separator className="my-4" />

          {secondaryNavigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  {!collapsed && <span className="flex-1">{item.name}</span>}
                </div>
              </Link>
            )
          })}
        </nav>

        {/* Quick Stats */}
        {!collapsed && (
          <div className="p-4 border-t">
            <div className="bg-muted rounded-lg p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Today's Revenue</span>
                <span className="font-semibold text-green-600">₹2,450</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Active Bookings</span>
                <span className="font-semibold">8</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
