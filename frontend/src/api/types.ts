export type UserMe = {
  id: string
  email: string
  created_at: string
}

export type Priority = {
  id: string
  title: string
  done: boolean
  created_at: string
}

export type InboxItem = {
  id: string
  text: string
  done: boolean
  created_at: string
}

export type Note = {
  id: string
  title: string
  body: string
  updated_at: string
}

export type Habit = {
  id: string
  name: string
  streak: number
  last_completed_date: string | null
  created_at: string
}

