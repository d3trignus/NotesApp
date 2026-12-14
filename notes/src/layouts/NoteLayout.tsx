import { Outlet, useParams } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"
import type { Note, NoteDTO } from "../types"
import { mapNoteFromDTO } from "../utils"
import { useQuery } from "@tanstack/react-query"

export default function NoteLayout() {
  const { id: noteId } = useParams<{ id: string }>()
  const { user } = useAuthContext()

  const {
    isLoading,
    error,
    data: note,
  } = useQuery<Note>({
    queryKey: ["note", noteId, user!.id],
    queryFn: async ({ signal }) => {
      const response = await fetch(
        `http://localhost:3000/notes/${noteId}`,
        { signal }
      )

      if (response.status === 404) {
        throw new Error("Note not found")
      }

      if (!response.ok) {
        throw new Error(
          "Failed to load note. Try again later"
        )
      }

      const dto: NoteDTO = await response.json()

      if (String(dto.authorId) !== String(user!.id)) {
        throw new Error("Note not found")
      }

      return mapNoteFromDTO(dto)
    },
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, err) => {
      if (err.message === "Note not found") {
        return false
      }
      return failureCount <= 3
    },
  })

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
