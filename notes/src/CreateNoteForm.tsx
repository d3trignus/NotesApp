import { useState } from "react";
import type { Note } from "./types";
import styles from "./CreateNoteForm.module.css";

interface Props {
  onSubmit: (note: Note) => void;
}

export default function CreateNoteForm({ onSubmit }: Props) {
  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState("");

  const [content, setContent] = useState("");

  const [hidden, setHidden] = useState(false);

  const [tags, setTags] = useState<string>("");
  const [tagsError, setTagsError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const currentTitle = title.trim();
    if (currentTitle.length == 0) {
      setTitleError("Title cannot be empty");
      return;
    }

    const currentTags = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => !!tag);
    if (currentTags.length > 5) {
      setTagsError("You can only add up to 5 tags");
      return;
    }

    const note: Note = {
      id: Date.now().toString(),
      title,
      content,
      createdAt: new Date(),
      hidden: hidden,
      tags: currentTags,
    };

    onSubmit(note);

    setTitle("");
    setContent("");
    setHidden(hidden);
    setTags("");
    setHidden(false);

    setTitleError("");
    setTagsError("");
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <input
          className={styles.input}
          type="text"
          placeholder="Title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {titleError && <p className={styles.error}>{titleError}</p>}
      </div>
      <div className={styles.field}>
        <input
          className={styles.input}
          type="text"
          placeholder="Tags (comma separated)"
          name="tags"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
        {tagsError && <p className={styles.error}>{tagsError}</p>}
      </div>
      <div className={styles.field}>
        <textarea
          className={styles.textarea}
          placeholder="Content"
          name="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>
      <div className={styles.footer}>
        <label className={styles.checkboxLabel}>
          <input
            className={styles.checkbox}
            type="checkbox"
            name="hidden"
            checked={hidden}
            onChange={(e) => setHidden(e.target.checked)}
          />
          Hidden
        </label>
        <button className={styles.submitBtn} type="submit">
          Add Note
        </button>
      </div>
    </form>
  );
}
