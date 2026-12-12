import CreateNoteForm from "./CreateNoteForm";
import NoteCard from "./NoteCard";
import type { Note, NoteDTO, NoteFilters, CreatedAtSort } from "./types";
import { useEffect, useState } from "react";
import { mapNoteFromDTO } from "./utils";
import styles from "./App.module.css";
import NoteFilterForm from "./NoteFilterForm";

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [filters, setFilters] = useState<NoteFilters>({
    showHidden: () => {},
  });
  const [createdAtSort, setCreatedAtSort] = useState<CreatedAtSort>("newest");

  const handleFilterChange = (
    filter: string,
    fn: (params: URLSearchParams) => void,
  ) => {
    setFilters((prev) => ({ ...prev, [filter]: fn }));
  };

  useEffect(() => {
    const params = new URLSearchParams();
    Object.values(filters).forEach((fn) => fn(params));

    const query = params.toString() ? `?${params.toString()}` : "";

    fetch(`http://localhost:3000/notes${query}`)
      .then((response) => {
        return response.json();
      })
      .then((data: NoteDTO[]) => {
        const mappedNotes = data.map((dto) => {
          return mapNoteFromDTO(dto);
        });

        setNotes(mappedNotes);
        setAllTags((prevTags) => {
          const merged = new Set([
            ...prevTags,
            ...mappedNotes.flatMap((note) => note.tags),
          ]);
          return Array.from(merged).sort((a, b) => a.localeCompare(b));
        });
      });
  }, [filters]);

  const handleSubmit = (note: Omit<Note, "id">) => {
    const payload = {
      ...note,
      tags: note.tags.map((tag) => tag.trim()).filter((tag) => !!tag),
    };

    fetch("http://localhost:3000/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((response) => {
        return response.json();
      })
      .then((createdNote: NoteDTO) => {
        const mapped = mapNoteFromDTO(createdNote);

        setNotes((prev) => [...prev, mapped]);
        setAllTags((prev) =>
          Array.from(new Set([...prev, ...mapped.tags])).sort((a, b) =>
            a.localeCompare(b),
          ),
        );
      });
  };

  const handleDelete = (id: string) => {
    fetch(`http://localhost:3000/notes/${id}`, {
      method: "DELETE",
    }).then(() => {
      setNotes((prev) => prev.filter((note) => note.id !== id));
    });
  };

  const visibleNotes = notes
    .filter((note) => {
      if (selectedTags.length === 0) return true;
      return selectedTags.every((tag) => note.tags.includes(tag));
    })
    .sort((a, b) => {
      if (createdAtSort === "newest") {
        return b.createdAt.getTime() - a.createdAt.getTime();
      }
      return a.createdAt.getTime() - b.createdAt.getTime();
    });

  return (
    <div className={styles.page}>
      <div className={styles.wrapper}>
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
          <p className={styles.noNotes}>No notes found</p>
        ) : (
          <ul className={styles.list}>
            {visibleNotes.map((note) => (
              <NoteCard key={note.id} note={note} onDelete={handleDelete} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
