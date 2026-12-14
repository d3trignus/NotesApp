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

async function get<T>(
  url: string,
  { signal }: { signal: AbortSignal }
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
