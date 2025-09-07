import Sidebar from "./Sidebar"
import Topbar from "./Topbar"
import { Outlet } from "react-router-dom"
import AIChatWidget from "@/components/ui/ai-chat-widget"

export default function DashboardLayout() {
  return (
    <div className="flex w-screen h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-x-hidden relative">
        <Topbar />
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>

        <AIChatWidget />
      </div>
    </div>
  )
}
