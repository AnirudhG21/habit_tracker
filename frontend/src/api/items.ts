import { http } from './http'
import type { Habit, InboxItem, Note, Priority } from './types'

export async function listPriorities() {
  const res = await http.get<Priority[]>('/priorities')
  return res.data
}
export async function createPriority(title: string) {
  const res = await http.post<Priority>('/priorities', { title })
  return res.data
}
export async function togglePriority(id: string) {
  const res = await http.post<Priority>(`/priorities/${id}/toggle`)
  return res.data
}
export async function deletePriority(id: string) {
  await http.delete(`/priorities/${id}`)
}

export async function listInbox() {
  const res = await http.get<InboxItem[]>('/inbox')
  return res.data
}
export async function createInbox(text: string) {
  const res = await http.post<InboxItem>('/inbox', { text })
  return res.data
}
export async function toggleInbox(id: string) {
  const res = await http.post<InboxItem>(`/inbox/${id}/toggle`)
  return res.data
}
export async function deleteInbox(id: string) {
  await http.delete(`/inbox/${id}`)
}

export async function listNotes() {
  const res = await http.get<Note[]>('/notes')
  return res.data
}
export async function upsertNote(note: { id?: string; title: string; body: string }) {
  const res = await http.post<Note>('/notes', note)
  return res.data
}
export async function deleteNote(id: string) {
  await http.delete(`/notes/${id}`)
}

export async function listHabits() {
  const res = await http.get<Habit[]>('/habits')
  return res.data
}
export async function createHabit(name: string) {
  const res = await http.post<Habit>('/habits', { name })
  return res.data
}
export async function completeHabit(id: string) {
  const res = await http.post<Habit>(`/habits/${id}/complete`)
  return res.data
}
export async function deleteHabit(id: string) {
  await http.delete(`/habits/${id}`)
}

