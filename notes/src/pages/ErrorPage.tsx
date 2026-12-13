import {
  isRouteErrorResponse,
  Link,
  useRouteError,
} from "react-router"

export default function ErrorPage() {
  const error = useRouteError()

  let errorMessage = "An unexpected error occurred."

  if (isRouteErrorResponse(error)) {
    errorMessage = `${error.status} ${error.statusText}`
  } else if (error instanceof Error) {
    errorMessage = error.message
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-6 bg-slate-50">
      <div className="w-full max-w-md flex flex-col items-center gap-4 p-8 bg-white border border-slate-200 rounded-xl shadow-[0_1px_3px_rgba(15,23,42,0.06)] text-center">
        <span className="text-4xl font-bold text-red-600">
          Oops!
        </span>

        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 text-xl font-semibold text-slate-900">
            Something went wrong
          </h1>
          <p className="m-0 text-sm text-slate-600 wrap-break-word">
            {errorMessage}
          </p>
        </div>

        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 border border-slate-300 rounded-lg cursor-pointer transition-colors hover:bg-slate-200"
          >
            Reload page
          </button>

          <Link
            to="/notes"
            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg no-underline transition-colors hover:bg-blue-700"
          >
            Back to Notes
          </Link>
        </div>
      </div>
    </div>
  )
}
