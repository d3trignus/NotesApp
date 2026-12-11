import { useState } from "react";
import styles from "./NoteFilterForm.module.css";
import type { CreatedAtSort } from "./types";

interface Props {
  availableTags: string[];
  selectedTags: string[];
  onSelectedTagsChange: (tags: string[]) => void;
  onFilterChange: (
    filter: string,
    fn: (params: URLSearchParams) => void,
  ) => void;
  createdAtSort: CreatedAtSort;
  onCreatedAtSortChange: (sort: CreatedAtSort) => void;
}

export default function NoteFilterForm({
  availableTags,
  selectedTags,
  onSelectedTagsChange,
  onFilterChange,
  createdAtSort,
  onCreatedAtSortChange,
}: Props) {
  const [searchTitle, setSearchTitle] = useState("");
  const [searchContent, setSearchContent] = useState("");
  const [showHidden, setShowHidden] = useState(true);

  const toggleTag = (tag: string) => {
    const nextTags = selectedTags.includes(tag)
      ? selectedTags.filter((item) => item !== tag)
      : [...selectedTags, tag];
    onSelectedTagsChange(nextTags);
  };

  const clearTags = () => {
    onSelectedTagsChange([]);
  };

  const handleTitleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    setSearchTitle(rawValue);
    onFilterChange("searchTitle", (params) => {
      const value = rawValue.trim();
      if (value) {
        params.set("title:contains", value);
      } else {
        params.delete("title:contains");
      }
    });
  };

  const handleContentSearchChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const rawValue = e.target.value;
    setSearchContent(rawValue);
    onFilterChange("searchContent", (params) => {
      const value = rawValue.trim();
      if (value) {
        params.set("content:contains", value);
      } else {
        params.delete("content:contains");
      }
    });
  };

  const handleShowHiddenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setShowHidden(checked);
    onFilterChange("showHidden", (params) => {
      if (!checked) {
        params.set("hidden", "false");
      } else {
        params.delete("hidden");
      }
    });
  };

  return (
    <div className={styles.container}>
      <p className={styles.title}>Filters</p>

      <div className={styles.controls}>
        <input
          className={styles.searchInput}
          type="text"
          placeholder="Search notes by title..."
          value={searchTitle}
          onChange={handleTitleSearchChange}
        />

        <input
          className={styles.searchInput}
          type="text"
          placeholder="Search notes by content..."
          value={searchContent}
          onChange={handleContentSearchChange}
        />

        <select
          className={styles.select}
          value={createdAtSort}
          onChange={(e) =>
            onCreatedAtSortChange(e.target.value as CreatedAtSort)
          }
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>

        <label className={styles.checkboxLabel}>
          <input
            className={styles.checkbox}
            type="checkbox"
            checked={showHidden}
            onChange={handleShowHiddenChange}
          />
          Show hidden notes
        </label>
      </div>

      {availableTags.length > 0 && (
        <div className={styles.tagsFilter}>
          {availableTags.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                className={`${styles.tagChip} ${active ? styles.tagChipActive : ""}`}
                onClick={() => toggleTag(tag)}
              >
                #{tag}
              </button>
            );
          })}

          {selectedTags.length > 0 && (
            <button
              type="button"
              className={styles.clearTagsBtn}
              onClick={clearTags}
            >
              Clear tags
            </button>
          )}
        </div>
      )}
    </div>
  );
}
