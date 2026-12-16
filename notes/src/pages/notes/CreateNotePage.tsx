import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
import { useAuthContext } from "../../hooks/useAuthContext"
import { useNavigate } from "react-router"
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"
import { createNote } from "../../api/notesApi"
import type { Note } from "../../types"

type CreateNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

const inputBaseClass =
  "w-full box-border px-3 py-2.5 font-[inherit] text-[0.95rem] text-[#101828] bg-[#f9fafb] border border-[#d0d5dd] rounded-[10px] outline-none transition-[border-color,box-shadow,background-color] duration-150 ease-in-out focus:bg-white focus:border-[#2563eb] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.14)]"

export default function CreateNotePage() {
  const { user } = useAuthContext()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<CreateNoteFormValues>({
    mode: "onChange",
  })

  const createMutation = useMutation({
    mutationFn: createNote,
    onMutate: async (newNote) => {
      await queryClient.cancelQueries({
        queryKey: ["notes"],
      })

      const previousNotesQueries =
        queryClient.getQueriesData<Note[]>({
          queryKey: ["notes"],
        })

      const optimisticNote = {
        ...newNote,
        id: `temp-${Date.now()}`,
      }

      queryClient.setQueriesData<Note[]>(
        {
          queryKey: ["notes"],
        },
        (old) =>
          old ? [optimisticNote, ...old] : [optimisticNote]
      )

      navigate("/notes")

      return { previousNotesQueries }
    },
    onError: (_err, _newNote, context) => {
      context?.previousNotesQueries.forEach(
        ([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        }
      )
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
      queryClient.invalidateQueries({
        queryKey: ["notes-tags"],
      })
    },
  })

  const handleFormSubmit: SubmitHandler<
    CreateNoteFormValues
  > = async (data) => {
    createMutation.mutate({
      title: data.title.trim(),
      content: data.content.trim(),
      createdAt: new Date(),
      hidden: data.hidden,
      authorId: user!.id,
      tags: Array.from(
        new Set(
          data.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter((tag) => !!tag)
        )
      ),
    })
  }

  return (
    <form
      className="flex flex-col gap-3.5 p-5.5 bg-white border border-[#e4e7ec] rounded-2xl shadow-[0_4px_16px_rgba(16,24,40,0.05)]"
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div className="flex flex-col gap-1.5">
        <input
          className={inputBaseClass}
          type="text"
          placeholder="Title"
          {...register("title", {
            validate: (value) => {
              return (
                value.trim().length > 0 ||
                "Title is required"
              )
            },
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
              return (
                value
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter((tag) => !!tag).length <= 5 ||
                "You can only add up to 5 tags"
              )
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
        <button
          className="px-4.5 py-2.5 font-[inherit] text-[0.92rem] font-semibold text-white bg-[#2563eb] border-none rounded-[10px] cursor-pointer transition-[background-color,transform,opacity] duration-150 ease-in-out hover:not-disabled:bg-[#1d4ed8] active:not-disabled:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          type="submit"
          disabled={!isValid}
        >
          Add Note
        </button>
      </div>
    </form>
  )
}
