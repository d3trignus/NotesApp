import { useEffect, useState } from "react"
import { Outlet, useParams } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"
import type { Note, NoteDTO } from "../types"
import { mapNoteFromDTO } from "../utils"

export default function NoteLayout() {
  const { id: noteId } = useParams<{ id: string }>()
  const { user } = useAuthContext()

  const [note, setNote] = useState<Note | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await fetch(
          `http://localhost:3000/notes/${noteId}`
        )
        if (!response.ok) {
          throw new Error(
            "Failed to load note. Try again later"
          )
        }

        const dto: NoteDTO = await response.json()
        if (String(dto.authorId) !== String(user?.id)) {
          throw new Error("Note not found")
        }

        setNote(mapNoteFromDTO(dto))
      } catch (err) {
        setError(
          err instanceof Error
            ? err
            : new Error(
                "Failed to load note. Try again later"
              )
        )
      } finally {
        setIsLoading(false)
      }
    }

    fetchNote()
  }, [noteId, user?.id])

  if (error) {
    throw error
  }

  if (isLoading || !note) {
    return (
      <div className="min-h-screen pt-9 px-5 pb-16 bg-linear-to-b from-slate-50 to-slate-100">
        <p className="text-center text-slate-600">
          Loading note...
        </p>
      </div>
    )
  }

  return <Outlet context={note} />
}
