import type { Note } from "../types"
import styles from "./CreateNoteForm.module.css"
import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
import { useAuthContext } from "../hooks/useAuthContext"

interface Props {
  onSubmit: (note: Omit<Note, "id">) => void
}

type CreateNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

export default function CreateNoteForm({
  onSubmit,
}: Props) {
  const { user } = useAuthContext()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateNoteFormValues>({
    mode: "onChange",
  })

  const handleFormSubmit: SubmitHandler<
    CreateNoteFormValues
  > = (data) => {
    const note: Omit<Note, "id"> = {
      title: data.title.trim(),
      content: data.content.trim(),
      createdAt: new Date(),
      hidden: data.hidden,
      tags: data.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => !!tag),
      authorId: user!.id,
    }

    onSubmit(note)
    reset()
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div className={styles.field}>
        <input
          className={styles.input}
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
          <p className={styles.error}>
            {errors.title.message}
          </p>
        )}
      </div>
      <div className={styles.field}>
        <input
          className={styles.input}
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
          <p className={styles.error}>
            {errors.tags.message}
          </p>
        )}
      </div>
      <div className={styles.field}>
        <textarea
          className={styles.textarea}
          placeholder="Content"
          {...register("content")}
        />
      </div>
      <div className={styles.footer}>
        <label className={styles.checkboxLabel}>
          <input
            className={styles.checkbox}
            type="checkbox"
            {...register("hidden")}
          />
          Hidden
        </label>
        <button
          className={styles.submitBtn}
          type="submit"
          disabled={!isValid}
        >
          Add Note
        </button>
      </div>
    </form>
  )
}
