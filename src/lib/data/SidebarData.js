import { LayoutDashboard, Shield, FileText, CreditCard, BarChart3, Bell, UserCheck, ChartAreaIcon } from "lucide-react"

export const getSidebarData = (userRole, userGroups) => {
  const isInsurer = userRole === "Insurer" || userGroups?.includes("Insurer")

  if (isInsurer) {
    // For insurers: only show Management section
    return {
      navGroups: [
        {
          title: "Management",
          items: [
            {
              title: "Claims Management",
              url: "/dashboard/claims-management",
              icon: FileText,
            },
            // {
            //   title: "Analytics",
            //   url: "/dashboard/analytics",
            //   icon: ChartAreaIcon,
            // },

          ],
        },
      ],
    }
  }

  // For regular users: show all sections except Management
  return {
    navGroups: [
      {
        title: "Overview",
        items: [
          {
            title: "Dashboard",
            url: "/dashboard",
            icon: LayoutDashboard,
          },
        ],
      },
      {
        title: "Insurance",
        items: [
          {
            title: "Policies",
            url: "/dashboard/policies",
            icon: Shield,
            items: [
              {
                title: "Browse Policies",
                url: "/dashboard/policies",
                icon: Shield,
              },
              {
                title: "My Policies",
                url: "/dashboard/my-policies",
                icon: UserCheck,
              },
            ],
          },
          {
            title: "Claims",
            url: "/dashboard/claims",
            icon: FileText,
          },
          {
            title: "Transactions",
            url: "/dashboard/transactions",
            icon: CreditCard,
          },
        ],
      },

    ],
  }
}

// Legacy export for backward compatibility (if needed)
export const sidebarData = getSidebarData()
