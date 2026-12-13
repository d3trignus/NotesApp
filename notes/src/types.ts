export interface Note {
  id: string
  authorId: string
  title: string
  content: string
  createdAt: Date
  hidden: boolean
  tags: string[]
}

export interface NoteDTO {
  id: string
  authorId: string
  title: string
  content: string
  createdAt: string
  hidden: boolean
  tags: string[]
}

export type NoteFilters = Record<
  string,
  (params: URLSearchParams) => void
>

export type CreatedAtSort = "newest" | "oldest"

export interface User {
  email: string
  password: string
  id: string
}

export interface AuthContextType {
  user: User | null
  setUser: (user: User | null) => void
}
