import CreateNoteForm from "../components/CreateNoteForm"
import NoteCard from "../components/NoteCard"
import type {
  Note,
  NoteDTO,
  NoteFilters,
  CreatedAtSort,
} from "../types"
import { useEffect, useState } from "react"
import { mapNoteFromDTO } from "../utils"
import NoteFilterForm from "../components/NoteFilterForm"
import { useAuthContext } from "../hooks/useAuthContext"

export default function NotesPage() {
  const { user } = useAuthContext()
  const [notes, setNotes] = useState<Note[]>([])
  const [allTags, setAllTags] = useState<string[]>([])
  const [selectedTags, setSelectedTags] = useState<
    string[]
  >([])
  const [filters, setFilters] = useState<NoteFilters>({
    showHidden: () => {},
    authorId: (params) => {
      params.set("authorId", user!.id)
    },
  })
  const [createdAtSort, setCreatedAtSort] =
    useState<CreatedAtSort>("newest")

  const handleFilterChange = (
    filter: string,
    fn: (params: URLSearchParams) => void
  ) => {
    setFilters((prev) => ({ ...prev, [filter]: fn }))
  }

  useEffect(() => {
    const fetchNotes = async () => {
      const params = new URLSearchParams()
      Object.values(filters).forEach((fn) => fn(params))

      const query = params.toString()
        ? `?${params.toString()}`
        : ""

      const response = await fetch(
        `http://localhost:3000/notes${query}`
      )
      const data: NoteDTO[] = await response.json()
      const mappedNotes = data.map(mapNoteFromDTO)

      setNotes(mappedNotes)
      setAllTags((prevTags) => {
        const merged = new Set([
          ...prevTags,
          ...mappedNotes.flatMap((note) => note.tags),
        ])
        return Array.from(merged).sort((a, b) =>
          a.localeCompare(b)
        )
      })
    }

    fetchNotes()
  }, [filters])

  const handleSubmit = (note: Omit<Note, "id">) => {
    const payload = {
      ...note,
      tags: note.tags
        .map((tag) => tag.trim())
        .filter((tag) => !!tag),
    }

    fetch("http://localhost:3000/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((response) => {
        return response.json()
      })
      .then((createdNote: NoteDTO) => {
        const mapped = mapNoteFromDTO(createdNote)

        setNotes((prev) => [...prev, mapped])
        setAllTags((prev) =>
          Array.from(
            new Set([...prev, ...mapped.tags])
          ).sort((a, b) => a.localeCompare(b))
        )
      })
  }

  const handleDelete = (id: string) => {
    fetch(`http://localhost:3000/notes/${id}`, {
      method: "DELETE",
    }).then(() => {
      setNotes((prev) =>
        prev.filter((note) => note.id !== id)
      )
    })
  }

  const visibleNotes = notes
    .filter((note) => {
      if (selectedTags.length === 0) return true
      return selectedTags.every((tag) =>
        note.tags.includes(tag)
      )
    })
    .sort((a, b) => {
      if (createdAtSort === "newest") {
        return b.createdAt.getTime() - a.createdAt.getTime()
      }
      return a.createdAt.getTime() - b.createdAt.getTime()
    })

  return (
    <div className="min-h-screen pt-9 px-5 pb-16 bg-linear-to-b from-slate-50 to-slate-100 font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif]">
      <div className="max-w-190 mx-auto flex flex-col gap-7">
        <CreateNoteForm onSubmit={handleSubmit} />
        <NoteFilterForm
          availableTags={allTags}
          selectedTags={selectedTags}
          onSelectedTagsChange={setSelectedTags}
          onFilterChange={handleFilterChange}
          createdAtSort={createdAtSort}
          onCreatedAtSortChange={setCreatedAtSort}
        />

        {visibleNotes.length === 0 ? (
          <p className="flex flex-col items-center justify-center text-center w-full box-border py-12 px-5 my-5 text-gray-500 text-base bg-gray-50 border border-dashed border-gray-300 rounded-lg">
            No notes found
          </p>
        ) : (
          <ul className="m-0 p-0 grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {visibleNotes.map((note) => (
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
