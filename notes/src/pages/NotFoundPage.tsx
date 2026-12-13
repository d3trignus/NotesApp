import { Link } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"

export default function NotFoundPage() {
  const { user } = useAuthContext()

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-6 bg-slate-50">
      <div className="w-full max-w-md flex flex-col items-center gap-4 p-8 bg-white border border-slate-200 rounded-xl shadow-[0_1px_3px_rgba(15,23,42,0.06)] text-center">
        <span className="text-5xl font-bold text-[#2563eb]">
          404
        </span>

        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 text-xl font-semibold text-slate-900">
            Page not found
          </h1>
          <p className="m-0 text-sm text-slate-600">
            The page you are looking for doesn&apos;t exist
            or has been moved.
          </p>
        </div>

        <Link
          to={user ? "/notes" : "/login"}
          className="mt-2 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-[#2563eb] rounded-[10px] no-underline transition-[background-color,transform] duration-150 ease-in-out hover:bg-[#1d4ed8] active:scale-[0.98]"
        >
          {user ? "Back to Notes" : "Go to Login"}
        </Link>
      </div>
    </div>
  )
}
