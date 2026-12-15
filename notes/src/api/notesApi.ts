import type { Note, NoteDTO, User } from "../types"
import { mapNoteFromDTO } from "../utils"
import { API_URL, get } from "./client"

export const fetchNotes = async ({
  signal,
  queryString,
}: {
  signal: AbortSignal
  queryString: string
}) => {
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
  user: User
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

export const createNote = async (
  note: Omit<Note, "id">
): Promise<Note> => {
  const response = await fetch(`${API_URL}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  })

  if (!response.ok) {
    throw new Error("Failed to create note")
  }

  const dto: NoteDTO = await response.json()
  return mapNoteFromDTO(dto)
}

export const updateNote = async ({
  noteId,
  fields,
}: {
  noteId: string
  fields: {
    title: string
    content: string
    hidden: boolean
    tags: string[]
  }
}) => {
  const response = await fetch(
    `${API_URL}/notes/${noteId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(fields),
    }
  )

  if (!response.ok) {
    throw new Error(`Failed to edit note`)
  }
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
