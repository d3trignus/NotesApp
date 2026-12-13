import type { Note } from "../types"
import styles from "./NoteCard.module.css"

interface Props {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({
  note,
  onDelete,
}: Props) {
  return (
    <li
      className={`${styles.container} ${styles.noMargin}`}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>{note.title}</h2>
        <span
          className={`${styles.badge} ${note.hidden ? styles.badgeHidden : ""}`}
        >
          {note.hidden ? "Hidden" : "Visible"}
        </span>
      </div>

      <p className={styles.content}>{note.content}</p>

      <p className={styles.meta}>
        Created at: {note.createdAt.toLocaleString()}
      </p>

      {note.tags.length > 0 && (
        <div className={styles.tags}>
          {note.tags.map((tag) => (
            <span key={tag} className={styles.tag}>
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.deleteBtn}
          onClick={() => onDelete(note.id)}
        >
          Delete
        </button>
      </div>
    </li>
  )
}
