"use client"

import {
  Sidebar as SidebarRoot,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { NavGroup } from "@/components/layout/nav-group"
import { NavUser } from "@/components/layout/nav-user"
import { getSidebarData } from "@/lib/data/SidebarData"
import { useUser } from "@/context/UserContext"
import { ShieldCheck } from "lucide-react"

export default function Sidebar(props) {
  const { user } = useUser()
  const sidebarData = getSidebarData(user?.role, user?.groups)

  return (
    <SidebarRoot collapsible="icon" variant="floating" {...props}>
      <SidebarHeader className="flex flex-col gap-2 px-4 py-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-bold tracking-tight">insureME</h1>
        </div>
        <hr className="border-border" />
      </SidebarHeader>

      <SidebarContent>
        {sidebarData.navGroups.map((group) => (
          <NavGroup key={group.title} {...group} />
        ))}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </SidebarRoot>
  )
}
