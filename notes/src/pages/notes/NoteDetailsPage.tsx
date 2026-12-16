import {
  Link,
  useNavigate,
  useOutletContext,
} from "react-router"
import type { Note } from "../../types"
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"
import { deleteNote } from "../../api/notesApi"

export default function NoteDetailsPage() {
  const note = useOutletContext<Note>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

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
        { queryKey: ["notes"] },
        (old) =>
          old
            ? old.filter(
                (item) =>
                  String(item.id) !== String(deletedId)
              )
            : []
      )

      navigate("/notes")

      return { previousNotesQueries }
    },
    onError: (_err, _deletedId, context) => {
      context?.previousNotesQueries.forEach(
        ([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        }
      )
    },
    onSettled: (_data, _err, deletedId) => {
      queryClient.removeQueries({
        queryKey: ["note", String(deletedId)],
      })
      queryClient.invalidateQueries({ queryKey: ["notes"] })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
      queryClient.removeQueries({
        queryKey: ["note", String(note.id)],
      })
      navigate("/notes")
    },
  })

  const handleDelete = async () => {
    deleteMutation.mutate(note.id)
  }

  return (
    <div className="min-h-screen pt-9 px-5 pb-16 bg-linear-to-b from-slate-50 to-slate-100">
      <div className="max-w-190 mx-auto flex flex-col gap-5">
        <div>
          <Link
            to="/notes"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 no-underline hover:text-blue-600 transition-colors"
          >
            ← Back to Notes
          </Link>
        </div>

        <article className="flex flex-col gap-4 p-6 bg-white border border-[#e4e7ec] rounded-2xl shadow-[0_4px_16px_rgba(16,24,40,0.05)]">
          <div className="flex items-start justify-between gap-3">
            <h1 className="m-0 text-2xl font-bold leading-snug text-[#101828]">
              {note.title}
            </h1>
            <span
              className={`shrink-0 py-0.75 px-2.25 text-xs font-semibold rounded-full ${
                note.hidden
                  ? "bg-amber-100 text-amber-800"
                  : "bg-[#f2f4f7] text-[#475467]"
              }`}
            >
              {note.hidden ? "Hidden" : "Visible"}
            </span>
          </div>

          <p className="m-0 text-xs text-[#667085]">
            Created at: {note.createdAt.toLocaleString()}
          </p>

          <p className="m-0 text-base leading-relaxed text-[#344054] whitespace-pre-wrap wrap-break-word">
            {note.content || "No content"}
          </p>

          {note.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {note.tags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className="py-0.75 px-2.25 text-[0.78rem] font-medium text-blue-700 bg-blue-50 border border-blue-100 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Link
              to={`/notes/${note.id}/edit`}
              className="py-1.5 px-3 font-[inherit] text-[0.82rem] font-semibold text-[#1d4ed8] bg-[#eff6ff] border border-[#bfdbfe] rounded-lg no-underline transition-[background-color,border-color,color,transform] duration-150 ease-in-out hover:bg-[#dbeafe] hover:border-[#93c5fd] active:scale-[0.98]"
            >
              Edit
            </Link>

            <button
              type="button"
              onClick={handleDelete}
              className="py-1.5 px-3 font-[inherit] text-[0.82rem] font-semibold text-[#b42318] bg-[#fef3f2] border border-[#fecdca] rounded-lg cursor-pointer transition-[background-color,border-color,color,transform] duration-150 ease-in-out hover:bg-[#fee4e2] hover:border-[#fda29b] hover:text-[#912018] active:scale-[0.98]"
            >
              {deleteMutation.isPending
                ? "Deleting..."
                : "Delete"}
            </button>
          </div>
        </article>
      </div>
    </div>
  )
}
