import type { NoteDTO } from "../types"
import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
import { useAuthContext } from "../hooks/useAuthContext"
import { useNavigate, Link, useParams } from "react-router"
import { useState, useEffect } from "react"

type EditNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

const inputBaseClass =
  "w-full box-border px-3 py-2.5 font-[inherit] text-[0.95rem] text-[#101828] bg-[#f9fafb] border border-[#d0d5dd] rounded-[10px] outline-none transition-[border-color,box-shadow,background-color] duration-150 ease-in-out focus:bg-white focus:border-[#2563eb] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.14)]"

export default function EditNotePage() {
  const noteId = useParams().id
  const { user } = useAuthContext()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<EditNoteFormValues>({
    mode: "onChange",
  })

  const navigate = useNavigate()

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await fetch(
          `http://localhost:3000/notes/${noteId}`
        )
        if (!response.ok) {
          throw new Error("Note not found")
        }

        const note: NoteDTO = await response.json()

        if (String(note.authorId) !== String(user?.id)) {
          throw new Error("Note not found")
        }

        reset({
          title: note.title,
          content: note.content,
          hidden: note.hidden,
          tags: Array.isArray(note.tags)
            ? note.tags.join(", ")
            : "",
        })
      } catch (error) {
        setError(
          error instanceof Error
            ? error
            : new Error("Note not found")
        )
      } finally {
        setIsLoading(false)
      }
    }

    fetchNote()
  }, [noteId, user?.id, reset])

  if (error) {
    throw error
  }

  const handleFormSubmit: SubmitHandler<
    EditNoteFormValues
  > = async (data) => {
    const updatedNoteFields = {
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

    try {
      const response = await fetch(
        `http://localhost:3000/notes/${noteId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedNoteFields),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`)
      }

      navigate("/notes")
    } catch (error) {
      console.error("Failed to update note:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen pt-9 px-5 pb-16 bg-linear-to-b from-slate-50 to-slate-100">
        <p className="text-center text-slate-600">
          Loading note...
        </p>
      </div>
    )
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
                validate: (value) =>
                  value
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter((tag) => !!tag).length <= 5 ||
                  "You can only add up to 5 tags",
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
