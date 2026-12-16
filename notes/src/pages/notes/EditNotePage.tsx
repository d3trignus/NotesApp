import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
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
import { updateNote } from "../../api/notesApi"

type EditNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

const inputBaseClass =
  "w-full box-border px-3 py-2.5 font-[inherit] text-[0.95rem] text-[#101828] bg-[#f9fafb] border border-[#d0d5dd] rounded-[10px] outline-none transition-[border-color,box-shadow,background-color] duration-150 ease-in-out focus:bg-white focus:border-[#2563eb] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.14)]"

export default function EditNotePage() {
  const note = useOutletContext<Note>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<EditNoteFormValues>({
    mode: "onChange",
    defaultValues: {
      title: note.title,
      content: note.content,
      hidden: note.hidden,
      tags: note.tags.join(", "),
    },
  })

  const updateMutation = useMutation({
    mutationFn: updateNote,
    onMutate: async ({ noteId, fields }) => {
      const noteKey = ["note", String(noteId)]

      await queryClient.cancelQueries({ queryKey: noteKey })
      await queryClient.cancelQueries({
        queryKey: ["notes"],
      })

      const previousNote =
        queryClient.getQueryData<Note>(noteKey)

      const previousNotesQueries =
        queryClient.getQueriesData<Note[]>({
          queryKey: ["notes"],
        })

      if (previousNote) {
        queryClient.setQueryData<Note>(noteKey, {
          ...previousNote,
          ...fields,
        })
      }

      queryClient.setQueriesData<Note[]>(
        {
          queryKey: ["notes"],
        },
        (old) =>
          old
            ? old.map((item) =>
                String(item.id) === String(noteId)
                  ? { ...item, ...fields }
                  : item
              )
            : []
      )

      navigate("/notes")
      return { previousNote, previousNotesQueries, noteKey }
    },

    onError: (_err, _variables, context) => {
      if (context?.previousNote) {
        queryClient.setQueryData(
          context.noteKey,
          context.previousNote
        )
      }
      context?.previousNotesQueries.forEach(
        ([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        }
      )
    },
    onSettled: (_data, _err, { noteId }) => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
      queryClient.invalidateQueries({
        queryKey: ["note", String(noteId)],
      })
    },
  })

  const handleFormSubmit: SubmitHandler<
    EditNoteFormValues
  > = async (data) => {
    const fields = {
      title: data.title.trim(),
      content: data.content.trim(),
      hidden: data.hidden,
      tags: Array.from(
        new Set(
          data.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter((tag) => !!tag)
        )
      ),
    }

    updateMutation.mutate({ noteId: note.id, fields })
  }

  return (
    <div className="min-h-screen pt-9 px-5 pb-16 bg-linear-to-b from-slate-50 to-slate-100">
      <div className="max-w-190 mx-auto">
        <form
          className="flex flex-col gap-3.5 p-5.5 bg-white border border-[#e4e7ec] rounded-2xl shadow-[0_4px_16px_rgba(16,24,40,0.05)]"
          onSubmit={handleSubmit(handleFormSubmit)}
        >
          <h1 className="m-0 text-lg font-semibold text-[#101828]">
            Edit Note
          </h1>

          <div className="flex flex-col gap-1.5">
            <input
              className={inputBaseClass}
              type="text"
              placeholder="Title"
              {...register("title", {
                validate: (value) =>
                  value.trim().length > 0 ||
                  "Title is required",
              })}
            />
            {errors.title && (
              <p className="m-0 text-[0.82rem] font-medium text-[#d92d20]">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <input
              className={inputBaseClass}
              type="text"
              placeholder="Tags (comma separated)"
              {...register("tags", {
                validate: (value) => {
                  const parsed = value
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter((tag) => !!tag)

                  if (parsed.length > 5) {
                    return "You can only add up to 5 tags"
                  }
                  if (
                    new Set(parsed).size !== parsed.length
                  ) {
                    return "Tags must be unique"
                  }
                  return true
                },
              })}
            />
            {errors.tags && (
              <p className="m-0 text-[0.82rem] font-medium text-[#d92d20]">
                {errors.tags.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <textarea
              className={`${inputBaseClass} min-h-24 resize-y leading-normal`}
              placeholder="Content"
              {...register("content")}
            />
          </div>

          <div className="flex items-center justify-between gap-3 mt-0.5">
            <label className="inline-flex items-center gap-2 text-[0.9rem] font-medium text-[#344054] cursor-pointer select-none">
              <input
                className="w-4 h-4 accent-[#2563eb] cursor-pointer"
                type="checkbox"
                {...register("hidden")}
              />
              Hidden
            </label>

            <div className="flex items-center gap-2.5">
              <Link
                to="/notes"
                className="px-4 py-2.5 text-[0.92rem] font-semibold text-[#344054] bg-[#f2f4f7] rounded-[10px] no-underline transition-colors hover:bg-[#e4e7ec]"
              >
                Cancel
              </Link>
              <button
                className="px-4.5 py-2.5 font-[inherit] text-[0.92rem] font-semibold text-white bg-[#2563eb] border-none rounded-[10px] cursor-pointer transition-[background-color,transform,opacity] duration-150 ease-in-out hover:not-disabled:bg-[#1d4ed8] active:not-disabled:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                type="submit"
                disabled={!isValid}
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
