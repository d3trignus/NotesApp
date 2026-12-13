import { useForm } from "react-hook-form"
import styles from "./LoginPage.module.css"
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
    formState: { errors, isValid },
  } = useForm<LoginFormValues>({
    mode: "onChange",
  })

  const handleLogin = async (data: LoginFormValues) => {
    const params = new URLSearchParams()
    params.set("email", data.email)
    params.set("password", data.password)

    const response = await fetch(
      `http://localhost:3000/users?${params.toString()}`
    )

    const tempUser = await response.json()
    const user = tempUser[0]

    if (user) {
      setUser(user)
      navigate("/notes")
    } else {
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrapper}>
        <form
          className={styles.form}
          onSubmit={handleSubmit(handleLogin)}
        >
          <h1 className={styles.title}>Login Page</h1>

          <div className={styles.field}>
            <input
              className={styles.input}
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
              <p className={styles.error}>
                {errors.email.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <input
              className={styles.input}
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
              <p className={styles.error}>
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            className={styles.submitBtn}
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
