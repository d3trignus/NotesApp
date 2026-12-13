import type { Note } from "../types"
import { Link } from "react-router"

interface Props {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({
  note,
  onDelete,
}: Props) {
  return (
    <li className="m-0 list-none flex flex-col gap-2.5 py-4.5 px-5 bg-white border border-[#e4e7ec] rounded-[14px] shadow-[0_2px_8px_rgba(16,24,40,0.04)] transition-[transform,box-shadow,border-color] duration-150 ease-in-out hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_8px_20px_rgba(16,24,40,0.07)]">
      <div className="flex items-start justify-between gap-3">
        <h2 className="m-0 text-[1.1rem] font-[650] leading-[1.35] text-[#101828]">
          {note.title}
        </h2>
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

      <p className="m-0 text-[0.95rem] leading-[1.55] text-[#344054] whitespace-pre-wrap wrap-break-word">
        {note.content}
      </p>

      <p className="m-0 text-[0.8rem] text-[#667085]">
        Created at: {note.createdAt.toLocaleString()}
      </p>

      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-0.5">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className="py-0.75 px-2.25 text-[0.78rem] font-medium text-blue-700 bg-blue-50 border border-blue-100 rounded-full"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 mt-1">
        <Link
          to={`/notes/${note.id}/edit`}
          className="py-1.5 px-3 font-[inherit] text-[0.82rem] font-semibold text-[#1d4ed8] bg-[#eff6ff] border border-[#bfdbfe] rounded-lg no-underline transition-[background-color,border-color,color,transform] duration-150 ease-in-out hover:bg-[#dbeafe] hover:border-[#93c5fd] active:scale-[0.98]"
        >
          Edit
        </Link>

        <button
          type="button"
          className="py-1.5 px-3 font-[inherit] text-[0.82rem] font-semibold text-[#b42318] bg-[#fef3f2] border border-[#fecdca] rounded-lg cursor-pointer transition-[background-color,border-color,color,transform] duration-150 ease-in-out hover:bg-[#fee4e2] hover:border-[#fda29b] hover:text-[#912018] active:scale-[0.98] focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_rgba(217,45,32,0.18)]"
          onClick={() => onDelete(note.id)}
        >
          Delete
        </button>
      </div>
    </li>
  )
}
