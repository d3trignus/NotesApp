import { Link, Navigate, Outlet } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"
import { useQueryClient } from "@tanstack/react-query"

export default function Layout() {
  const { user, setUser } = useAuthContext()
  const queryClient = useQueryClient()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-[#e4e7ec]">
        <div className="max-w-190 mx-auto px-5 h-14 flex items-center justify-between gap-4">
          <Link
            to="/notes"
            className="text-lg font-bold tracking-tight text-[#101828] no-underline hover:text-[#2563eb] transition-colors"
          >
            Notes
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-sm text-[#667085] hidden sm:inline">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => {
                queryClient.clear()
                setUser(null)
              }}
              className="py-1.5 px-3 font-[inherit] text-[0.82rem] font-semibold text-[#b42318] bg-[#fef3f2] border border-[#fecdca] rounded-lg cursor-pointer transition-[background-color,border-color,color,transform] duration-150 ease-in-out hover:bg-[#fee4e2] hover:border-[#fda29b] hover:text-[#912018] active:scale-[0.98]"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
