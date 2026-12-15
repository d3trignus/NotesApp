import { useMutation } from "@tanstack/react-query"
import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { registerUser } from "../../api/authApi"
import { useAuthContext } from "../../hooks/useAuthContext"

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
    setError,
    formState: { errors, isValid },
  } = useForm<RegisterFormValues>({
    mode: "onChange",
  })

  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (createdUser) => {
      setUser(createdUser)
      navigate("/notes")
    },
    onError: (err) => {
      if (
        err.message ===
        "User with this email already exists"
      ) {
        setError("email", {
          type: "manual",
          message: err.message,
        })
      }
    },
  })

  const handleRegister: SubmitHandler<
    RegisterFormValues
  > = (data) => {
    registerMutation.mutate({
      email: data.email,
      password: data.password,
    })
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
                required: "Please confirm your password",
                validate: (value, formValues) =>
                  value === formValues.password ||
                  "Passwords do not match",
              })}
            />
            {errors.confirmPassword && (
              <p className="m-0 text-xs text-red-600">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {registerMutation.error &&
            registerMutation.error.message !==
              "User with this email already exists" && (
              <p className="m-0 text-xs text-red-600">
                {registerMutation.error.message}
              </p>
            )}

          <button
            className="mt-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 border-none rounded-lg cursor-pointer transition-[background-color,opacity] duration-150 ease-in-out hover:not-disabled:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={
              !isValid || registerMutation.isPending
            }
          >
            {registerMutation.isPending
              ? "Creating account..."
              : "Register"}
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
