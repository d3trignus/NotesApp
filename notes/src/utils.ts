import type { Note, NoteDTO } from "./types";

export function mapNoteFromDTO(noteDTO: NoteDTO): Note {
  return {
    ...noteDTO,
    createdAt: new Date(noteDTO.createdAt),
  };
}
