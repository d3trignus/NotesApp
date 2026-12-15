import type { User } from "../types"
import { API_URL, get } from "./client"

export const loginUser = async ({
  email,
  password,
}: {
  email: string
  password: string
}) => {
  const params = new URLSearchParams()
  params.set("email", email.trim())
  params.set("password", password.trim())

  const tempUser = await get<User[]>(
    `${API_URL}/users?${params.toString()}`,
    {}
  )
  const user = tempUser[0]

  if (!user) {
    throw new Error("Invalid email or password")
  }

  return user
}

export const registerUser = async ({
  email,
  password,
}: {
  email: string
  password: string
}) => {
  const newUser: Omit<User, "id"> = {
    email: email.trim(),
    password: password.trim(),
  }

  const checkResponseEmailParam = new URLSearchParams()
  checkResponseEmailParam.set("email", email.trim())
  const existingUsers = await get<User[]>(
    `${API_URL}/users?${checkResponseEmailParam.toString()}`,
    {}
  )
  if (existingUsers.length > 0) {
    throw new Error("User with this email already exists")
  }

  const createResponse = await fetch(`${API_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newUser),
  })

  if (!createResponse.ok) {
    throw new Error("Server error. Try again later")
  }

  return createResponse.json() as Promise<User>
}
