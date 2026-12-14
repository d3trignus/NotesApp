import { useState } from "react"
import type { CreatedAtSort } from "../types"

interface Props {
  availableTags: string[]
  onFilterChange: (
    filter: string,
    fn: (params: URLSearchParams) => void
  ) => void
}

const searchInputClass =
  "flex-[1_1_200px] min-w-0 box-border py-[9px] px-3 font-[inherit] text-[0.92rem] text-[#101828] bg-[#f9fafb] border border-[#d0d5dd] rounded-[10px] outline-none transition-[border-color,box-shadow,background-color] duration-150 ease-in-out focus:bg-white focus:border-[#2563eb] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.14)]"

export default function NoteFilterForm({
  availableTags,
  onFilterChange,
}: Props) {
  const [searchTitle, setSearchTitle] = useState("")
  const [searchContent, setSearchContent] = useState("")
  const [showHidden, setShowHidden] = useState(true)
  const [createdAtSort, setCreatedAtSort] =
    useState<CreatedAtSort>("newest")
  const [selectedTags, setSelectedTags] = useState<
    string[]
  >([])

  const handleTagToggle = (tag: string) => {
    const nextTags = selectedTags.includes(tag)
      ? selectedTags.filter((item) => item !== tag)
      : [...selectedTags, tag]

    setSelectedTags(nextTags)
    onFilterChange("tagsFilter", (params) => {
      if (nextTags.length > 0) {
        const regexPattern = nextTags
          .map(
            (t) =>
              `(?=.*${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`
          )
          .join("")
        params.set("tags_like", regexPattern)
      } else {
        params.delete("tags_like")
      }
    })
  }

  const handleClearTags = () => {
    setSelectedTags([])
    onFilterChange("tagsFilter", () => {})
  }

  const handleSortChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const nextSort = e.target.value as CreatedAtSort
    setCreatedAtSort(nextSort)
    onFilterChange("createdAtSort", (params) => {
      params.set("_sort", "createdAt")
      params.set(
        "_order",
        nextSort === "newest" ? "desc" : "asc"
      )
    })
  }

  const handleTitleSearchChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchTitle(e.target.value)
    onFilterChange("searchTitle", (params) => {
      const value = e.target.value.trim()
      if (value) {
        params.set("title_like", value)
      } else {
        params.delete("title_like")
      }
    })
  }

  const handleContentSearchChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchContent(e.target.value)
    onFilterChange("searchContent", (params) => {
      const value = e.target.value.trim()
      if (value) {
        params.set("content_like", value)
      } else {
        params.delete("content_like")
      }
    })
  }

  const handleShowHiddenChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setShowHidden(e.target.checked)
    onFilterChange("showHidden", (params) => {
      if (!e.target.checked) {
        params.set("hidden", "false")
      } else {
        params.delete("hidden")
      }
    })
  }

  return (
    <div className="flex flex-col gap-3.5 py-4.5 px-5 bg-white border border-[#e4e7ec] rounded-[14px] shadow-[0_2px_8px_rgba(16,24,40,0.04)]">
      <p className="m-0 text-[0.85rem] font-[650] tracking-[0.02em] uppercase text-[#475467]">
        Filters
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <input
          className={searchInputClass}
          type="text"
          placeholder="Search notes by title..."
          value={searchTitle}
          onChange={handleTitleSearchChange}
        />

        <input
          className={searchInputClass}
          type="text"
          placeholder="Search notes by content..."
          value={searchContent}
          onChange={handleContentSearchChange}
        />

        <select
          className="py-2.25 px-3 font-[inherit] text-[0.9rem] font-medium text-[#101828] bg-[#f9fafb] border border-[#d0d5dd] rounded-[10px] outline-none cursor-pointer transition-[border-color,box-shadow,background-color] duration-150 ease-in-out focus:bg-white focus:border-[#2563eb] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.14)]"
          value={createdAtSort}
          onChange={handleSortChange}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>

        <label className="inline-flex items-center gap-2 text-[0.9rem] font-medium text-[#344054] cursor-pointer select-none whitespace-nowrap">
          <input
            className="w-4 h-4 accent-[#2563eb] cursor-pointer"
            type="checkbox"
            checked={showHidden}
            onChange={handleShowHiddenChange}
          />
          Show hidden notes
        </label>
      </div>

      {availableTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {availableTags.map((tag) => {
            const active = selectedTags.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                className={`py-1.25 px-2.75 font-[inherit] text-[0.82rem] font-medium border rounded-full cursor-pointer transition-[background-color,border-color,color,transform] duration-150 ease-in-out active:scale-[0.97] ${
                  active
                    ? "text-white bg-[#2563eb] border-[#2563eb] hover:bg-[#1d4ed8] hover:border-[#1d4ed8] hover:text-white"
                    : "text-[#344054] bg-[#f9fafb] border-[#d0d5dd] hover:border-[#93c5fd] hover:bg-[#eff6ff] hover:text-[#1d4ed8]"
                }`}
                onClick={() => handleTagToggle(tag)}
              >
                #{tag}
              </button>
            )
          })}

          {selectedTags.length > 0 && (
            <button
              type="button"
              className="py-1.25 px-2.5 font-[inherit] text-[0.8rem] font-semibold text-[#667085] bg-transparent border-none rounded-lg cursor-pointer underline transition-[color,background-color] duration-150 ease-in-out hover:text-[#101828] hover:bg-[#f2f4f7]"
              onClick={handleClearTags}
            >
              Clear tags
            </button>
          )}
        </div>
      )}
    </div>
  )
}
