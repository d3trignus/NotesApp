import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"

type LoginFormValues = {
  email: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthContext()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isValid },
  } = useForm<LoginFormValues>({
    mode: "onChange",
  })

  const handleLogin = async (data: LoginFormValues) => {
    const params = new URLSearchParams()
    params.set("email", data.email.trim())
    params.set("password", data.password)

    try {
      const response = await fetch(
        `http://localhost:3000/users?${params.toString()}`
      )

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`)
      }

      const tempUser = await response.json()
      const user = tempUser[0]

      if (user) {
        setUser(user)
        navigate("/notes")
      } else {
        setError("root", {
          type: "manual",
          message: "Invalid email or password",
        })
      }
    } catch {
      setError("root", {
        type: "server",
        message: "Server error. Please try again later.",
      })
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-6 bg-slate-50">
      <div className="w-full max-w-100">
        <form
          className="flex flex-col gap-3.5 p-6 bg-white border border-slate-200 rounded-xl shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
          onSubmit={handleSubmit(handleLogin)}
        >
          <h1 className="m-0 mb-1 text-xl font-semibold text-slate-900 text-center">
            Login Page
          </h1>

          <div className="flex flex-col gap-1.5">
            <input
              className="w-full box-border px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg outline-none transition-[border-color,box-shadow] duration-150 ease-in-out focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/15"
              type="email"
              placeholder="Email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value:
                    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: "Invalid email address",
                },
              })}
            />
            {errors.email && (
              <p className="m-0 text-xs text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <input
              className="w-full box-border px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg outline-none transition-[border-color,box-shadow] duration-150 ease-in-out focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/15"
              type="password"
              placeholder="Password"
              {...register("password", {
                validate: (value) => {
                  return (
                    value.trim().length >= 4 ||
                    "Password length required to be at least 4 symbols"
                  )
                },
              })}
            />
            {errors.password && (
              <p className="m-0 text-xs text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {errors.root && (
            <p className="m-0 text-xs text-red-600">
              {errors.root.message}
            </p>
          )}

          <button
            className="mt-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 border-none rounded-lg cursor-pointer transition-[background-color,opacity] duration-150 ease-in-out hover:not-disabled:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={!isValid}
          >
            Login
          </button>
        </form>
      </div>
    </div>
  )
}
