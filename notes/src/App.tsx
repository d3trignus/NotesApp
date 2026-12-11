import CreateNoteForm from "./CreateNoteForm";
import NoteCard from "./NoteCard";
import type { Note, NoteDTO, NoteFilters, CreatedAtSort } from "./types";
import { useEffect, useState } from "react";
import { mapNoteFromDTO } from "./utils";
import styles from "./App.module.css";
import NoteFilterForm from "./NoteFilterForm";

function normalizeTags(tags: unknown): string[] {
  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }
  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
}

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
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        return response.json();
      })
      .then((data: NoteDTO[]) => {
        const mappedNotes = data.map((dto) => {
          const note = mapNoteFromDTO(dto);
          return {
            ...note,
            tags: normalizeTags(note.tags),
          };
        });

        setNotes(mappedNotes);
        setAllTags((prevTags) => {
          const merged = new Set([
            ...prevTags,
            ...mappedNotes.flatMap((note) => note.tags),
          ]);
          return Array.from(merged).sort((a, b) => a.localeCompare(b));
        });
      })
      .catch((err) => {
        console.error("Failed to fetch notes:", err);
      });
  }, [filters]);

  const handleSubmit = (note: Omit<Note, "id">) => {
    const payload = {
      ...note,
      tags: normalizeTags(note.tags),
    };

    fetch("http://localhost:3000/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        return response.json();
      })
      .then((createdNote: NoteDTO) => {
        const mappedBase = mapNoteFromDTO(createdNote);
        const mapped: Note = {
          ...mappedBase,
          tags: normalizeTags(mappedBase.tags),
        };
        setNotes((prev) => [...prev, mapped]);
        setAllTags((prev) =>
          Array.from(new Set([...prev, ...mapped.tags])).sort((a, b) =>
            a.localeCompare(b),
          ),
        );
      })
      .catch((err) => {
        console.error("Failed to create note:", err);
      });
  };

  const handleDelete = (id: string) => {
    fetch(`http://localhost:3000/notes/${id}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        setNotes((prev) => prev.filter((note) => note.id !== id));
      })
      .catch((err) => {
        console.error("Failed to delete note:", err);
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
        <ul className={styles.list}>
          {visibleNotes.map((note) => (
            <NoteCard key={note.id} note={note} onDelete={handleDelete} />
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
