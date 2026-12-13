import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"
import type { User } from "../types"

type RegisterFormValues = {
  email: string
  password: string
  confirmPassword: string
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthContext()

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isValid },
  } = useForm<RegisterFormValues>({
    mode: "onChange",
  })

  const currentPassword: string = watch("password")

  const handleRegister: SubmitHandler<
    RegisterFormValues
  > = async (data) => {
    const newUser: Omit<User, "id"> = {
      email: data.email.trim(),
      password: data.password.trim(),
    }

    try {
      const checkResponseEmailParam = new URLSearchParams()
      checkResponseEmailParam.set(
        "email",
        data.email.trim()
      )
      const checkResponse = await fetch(
        `http://localhost:3000/users?${checkResponseEmailParam.toString()}`
      )
      const existingUsers = await checkResponse.json()
      if (existingUsers.length > 0) {
        setError("email", {
          type: "manual",
          message: "User with this email already exists",
        })
        return
      }

      const createResponse = await fetch(
        "http://localhost:3000/users",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newUser),
        }
      )

      if (!createResponse.ok) {
        throw new Error(
          `HTTP error: ${createResponse.status}`
        )
      }

      const createdUser = await createResponse.json()
      setUser(createdUser)
      navigate("/notes")
    } catch {
      setError("root", {
        type: "server",
        message: "Server error. Please try again later",
      })
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-6 bg-slate-50">
      <div className="w-full max-w-md flex flex-col gap-4">
        <form
          className="flex flex-col gap-3.5 p-6 bg-white border border-slate-200 rounded-xl shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
          onSubmit={handleSubmit(handleRegister)}
        >
          <h1 className="m-0 mb-1 text-xl font-semibold text-slate-900 text-center">
            Register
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
                required: "Password is required",
                deps: ["confirmPassword"],
                pattern: {
                  value: /[a-zA-Z]/,
                  message:
                    "Password must contain at least one Latin letter",
                },
                validate: (value) =>
                  value.trim().length >= 4 ||
                  "Password must be at least 4 symbols",
              })}
            />

            {errors.password && (
              <p className="m-0 text-xs text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <input
              className="w-full box-border px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg outline-none transition-[border-color,box-shadow] duration-150 ease-in-out focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/15"
              type="password"
              placeholder="Confirm password"
              {...register("confirmPassword", {
                validate: (value) => {
                  return (
                    value.trim() === currentPassword ||
                    "Passwords don't match"
                  )
                },
              })}
            />
            {errors.confirmPassword && (
              <p className="m-0 text-xs text-red-600">
                {errors.confirmPassword.message}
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
            Create an account
          </button>
        </form>

        <p className="m-0 text-sm text-slate-600 text-center">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:text-blue-700 hover:underline transition-colors"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}
