import NoteCard from "../../components/NoteCard"
import type { Note, NoteFilters } from "../../types"
import { useState } from "react"
import NoteFilterForm from "../../components/NoteFilterForm"
import { useAuthContext } from "../../hooks/useAuthContext"
import { Link } from "react-router"
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { fetchNotes, deleteNote } from "../../api/notesApi"

export default function NotesPage() {
  const queryClient = useQueryClient()
  const { user } = useAuthContext()
  const [filters, setFilters] = useState<NoteFilters>({
    showHidden: () => {},
    authorId: (params) => {
      params.set("authorId", user!.id)
    },
    createdAtSort: (params) => {
      params.set("_sort", "createdAt")
      params.set("_order", "desc")
    },
    tagsFilter: () => {},
  })

  const params = new URLSearchParams()
  Object.values(filters).forEach((fn) => fn(params))
  const queryString = params.toString()

  const {
    isLoading,
    error,
    data: notes = [],
  } = useQuery<Note[]>({
    queryKey: ["notes", user!.id, queryString],
    queryFn: ({ signal }) =>
      fetchNotes({ signal, queryString }),
    staleTime: 1000 * 60 * 5,
  })

  const allTags = Array.from(
    new Set(notes.flatMap((note) => note.tags))
  ).sort((a, b) => a.localeCompare(b))

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onMutate: async (deletedId) => {
      await queryClient.cancelQueries({
        queryKey: ["notes"],
      })

      const previousNotesQueries =
        queryClient.getQueriesData<Note[]>({
          queryKey: ["notes"],
        })

      queryClient.setQueriesData<Note[]>(
        {
          queryKey: ["notes"],
        },
        (old) => {
          if (!old) return []
          return old.filter(
            (note) => String(note.id) !== String(deletedId)
          )
        }
      )

      return { previousNotesQueries }
    },
    onError: (_err, _deletedId, context) => {
      context?.previousNotesQueries.forEach(
        ([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        }
      )
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
      queryClient.invalidateQueries({
        queryKey: ["note-tags"],
      })
    },
  })

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id)
  }

  const handleFilterChange = (
    filter: string,
    fn: (params: URLSearchParams) => void
  ) => {
    setFilters((prev) => ({ ...prev, [filter]: fn }))
  }

  if (error) throw error

  return (
    <div className="min-h-screen pt-9 px-5 pb-16 bg-linear-to-b from-slate-50 to-slate-100 font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif]">
      <div className="max-w-190 mx-auto flex flex-col gap-7">
        <Link
          to="/notes/new"
          className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-[#2563eb] rounded-[10px] no-underline transition-[background-color,transform] duration-150 ease-in-out hover:bg-[#1d4ed8] active:scale-[0.98]"
        >
          Create Note
        </Link>

        <NoteFilterForm
          availableTags={allTags}
          onFilterChange={handleFilterChange}
        />

        {isLoading ? (
          <p className="text-center text-slate-600 py-8">
            Loading notes...
          </p>
        ) : notes.length === 0 ? (
          <p className="flex flex-col items-center justify-center text-center w-full box-border py-12 px-5 my-5 text-gray-500 text-base bg-gray-50 border border-dashed border-gray-300 rounded-lg">
            No notes found
          </p>
        ) : (
          <ul className="m-0 p-0 grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
