import type { NoteDTO, NoteFilters, User } from "./types"
import { mapNoteFromDTO } from "./utils"

const API_URL = import.meta.env.VITE_API_URL

export const fetchNotes = async ({
  signal,
  filters,
}: {
  signal: AbortSignal
  filters: NoteFilters
}) => {
  const params = new URLSearchParams()
  Object.values(filters).forEach((fn) => fn(params))

  const queryString = params.toString()
  const query = queryString ? `?${queryString}` : ""

  const data = await get<NoteDTO[]>(
    `${API_URL}/notes${query}`,
    {
      signal,
    }
  )
  return data.map(mapNoteFromDTO)
}

export const fetchNote = async ({
  signal,
  noteId,
  user,
}: {
  signal: AbortSignal
  noteId: string | undefined
  user: User | null
}) => {
  const dto = await get<NoteDTO>(
    `${API_URL}/notes/${noteId}`,
    {
      signal,
    }
  )

  if (String(dto.authorId) !== String(user!.id)) {
    throw new Error("404 Not Found")
  }

  return mapNoteFromDTO(dto)
}

export const deleteNote = async (noteId: string) => {
  const response = await fetch(
    `${API_URL}/notes/${noteId}`,
    {
      method: "DELETE",
    }
  )

  if (!response.ok) {
    throw new Error("Failed to delete note")
  }
}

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

async function get<T>(
  url: string,
  { signal }: { signal?: AbortSignal }
) {
  const response = await fetch(url, { signal })

  if (response.status === 404) {
    throw new Error("404 Not Found")
  }

  if (!response.ok) {
    throw new Error("Server error. Try again later")
  }

  return response.json() as Promise<T>
}
