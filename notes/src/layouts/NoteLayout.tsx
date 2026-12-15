import { Outlet, useParams } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext"
import type { Note } from "../types"
import { useQuery } from "@tanstack/react-query"
import { fetchNote } from "../api/notesApi"

export default function NoteLayout() {
  const { id: noteId } = useParams<{ id: string }>()
  const { user } = useAuthContext()

  const {
    isLoading,
    error,
    data: note,
  } = useQuery<Note>({
    queryKey: ["note", noteId, user],
    queryFn: ({ signal }) =>
      fetchNote({ signal, noteId, user: user! }),
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, err) => {
      if (err.message === "404 Not Found") {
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
