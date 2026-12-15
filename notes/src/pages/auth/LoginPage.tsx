import { useMutation } from "@tanstack/react-query"
import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { loginUser } from "../../api/authApi"
import { useAuthContext } from "../../hooks/useAuthContext"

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
    formState: { errors, isValid },
  } = useForm<LoginFormValues>({
    mode: "onChange",
  })

  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (user) => {
      setUser(user)
      navigate("/notes")
    },
  })

  const handleLogin: SubmitHandler<LoginFormValues> = (
    data
  ) => {
    loginMutation.mutate(data)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-6 bg-slate-50">
      <div className="w-full max-w-md flex flex-col gap-4">
        <form
          className="flex flex-col gap-3.5 p-6 bg-white border border-slate-200 rounded-xl shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
          onSubmit={handleSubmit(handleLogin)}
        >
          <h1 className="m-0 mb-1 text-xl font-semibold text-slate-900 text-center">
            Login
          </h1>

          <div className="flex flex-col gap-1.5">
            <input
              className="w-full box-border px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg outline-none transition-[border-color,box-shadow] duration-150 ease-in-out focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/15"
              type="text"
              placeholder="Email"
              {...register("email", {
                required: "Email is required",
                validate: (value) =>
                  value.trim().length > 0 ||
                  "Email is required",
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
                required: "Password is required",
              })}
            />
            {errors.password && (
              <p className="m-0 text-xs text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {loginMutation.error && (
            <p className="m-0 text-xs text-red-600">
              {loginMutation.error.message}
            </p>
          )}

          <button
            className="mt-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 border-none rounded-lg cursor-pointer transition-[background-color,opacity] duration-150 ease-in-out hover:not-disabled:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={!isValid || loginMutation.isPending}
          >
            {loginMutation.isPending
              ? "Logging in..."
              : "Login"}
          </button>
        </form>

        <p className="m-0 text-sm text-slate-600 text-center">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-blue-600 hover:text-blue-700 hover:underline transition-colors"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}
