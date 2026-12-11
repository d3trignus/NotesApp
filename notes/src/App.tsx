import CreateNoteForm from "./CreateNoteForm";
import NoteCard from "./NoteCard";
import type { Note, NoteDTO } from "./types";
import { useEffect, useState } from "react";
import { mapNoteFromDTO } from "./utils";
import styles from "./App.module.css";

function App() {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    fetch("http://localhost:3000/notes")
      .then((response) => response.json())
      .then((data: NoteDTO[]) => setNotes(data.map(mapNoteFromDTO)));
  }, []);

  const handleSubmit = (note: Note) => {
    fetch("http://localhost:3000/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(note),
    })
      .then((response) => response.json())
      .then((createdNote: NoteDTO) =>
        setNotes((prev) => [...prev, mapNoteFromDTO(createdNote)]),
      );
  };

  const handleDelete = (id: string) => {
    fetch(`http://localhost:3000/notes/${id}`, {
      method: "DELETE",
    }).then(() => setNotes((prev) => prev.filter((note) => note.id !== id)));
  };

  return (
    <div className={styles.page}>
      <div className={styles.wrapper}>
        <CreateNoteForm onSubmit={handleSubmit} />
        <ul className={styles.list}>
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onDelete={handleDelete} />
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
