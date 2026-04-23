import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  completeHabit,
  createHabit,
  createInbox,
  createPriority,
  deleteHabit,
  deleteInbox,
  deleteNote,
  deletePriority,
  listHabits,
  listInbox,
  listNotes,
  listPriorities,
  toggleInbox,
  togglePriority,
  upsertNote,
} from '../api/items'
import { formatDistanceToNowStrict } from 'date-fns'

export function DashboardPage() {
  const qc = useQueryClient()
  const [prioText, setPrioText] = useState('')
  const [inboxText, setInboxText] = useState('')
  const [habitText, setHabitText] = useState('')
  const [noteTitle, setNoteTitle] = useState('')
  const [noteBody, setNoteBody] = useState('')

  const prioritiesQ = useQuery({ queryKey: ['priorities'], queryFn: listPriorities })
  const inboxQ = useQuery({ queryKey: ['inbox'], queryFn: listInbox })
  const notesQ = useQuery({ queryKey: ['notes'], queryFn: listNotes })
  const habitsQ = useQuery({ queryKey: ['habits'], queryFn: listHabits })

  const createPrioM = useMutation({
    mutationFn: () => createPriority(prioText.trim()),
    onSuccess: async () => {
      setPrioText('')
      await qc.invalidateQueries({ queryKey: ['priorities'] })
    },
  })
  const togglePrioM = useMutation({
    mutationFn: (id: string) => togglePriority(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['priorities'] }),
  })
  const deletePrioM = useMutation({
    mutationFn: (id: string) => deletePriority(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['priorities'] }),
  })

  const createInboxM = useMutation({
    mutationFn: () => createInbox(inboxText.trim()),
    onSuccess: async () => {
      setInboxText('')
      await qc.invalidateQueries({ queryKey: ['inbox'] })
    },
  })
  const toggleInboxM = useMutation({
    mutationFn: (id: string) => toggleInbox(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inbox'] }),
  })
  const deleteInboxM = useMutation({
    mutationFn: (id: string) => deleteInbox(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inbox'] }),
  })

  const upsertNoteM = useMutation({
    mutationFn: () => upsertNote({ title: noteTitle.trim(), body: noteBody }),
    onSuccess: async () => {
      setNoteTitle('')
      setNoteBody('')
      await qc.invalidateQueries({ queryKey: ['notes'] })
    },
  })
  const deleteNoteM = useMutation({
    mutationFn: (id: string) => deleteNote(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  })

  const createHabitM = useMutation({
    mutationFn: () => createHabit(habitText.trim()),
    onSuccess: async () => {
      setHabitText('')
      await qc.invalidateQueries({ queryKey: ['habits'] })
    },
  })
  const completeHabitM = useMutation({
    mutationFn: (id: string) => completeHabit(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  })
  const deleteHabitM = useMutation({
    mutationFn: (id: string) => deleteHabit(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  })

  const noteHint = useMemo(() => {
    const len = noteBody.trim().length
    if (!len) return 'Quick scratchpad → saves to Notes.'
    if (len < 60) return 'Nice. Keep going.'
    return 'This is already useful. Save it.'
  }, [noteBody])

  return (
    <div className="grid">
      <div className="card">
        <div className="cardHeader">
          <div>
            <div className="cardTitle">Today’s priorities</div>
            <div className="cardHint">Keep it to 1–3. Make them finishable.</div>
          </div>
        </div>

        <div className="row" style={{ marginBottom: 12 }}>
          <input
            className="input"
            placeholder="Add a priority (e.g. Finish expense report)"
            value={prioText}
            onChange={(e) => setPrioText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && prioText.trim()) createPrioM.mutate()
            }}
          />
          <button
            className="button"
            type="button"
            disabled={!prioText.trim() || createPrioM.isPending}
            onClick={() => createPrioM.mutate()}
          >
            Add
          </button>
        </div>

        <div className="list">
          {(prioritiesQ.data ?? []).map((p) => (
            <div className="item" key={p.id}>
              <div className="itemLeft">
                <div
                  className={`checkbox ${p.done ? 'checkboxOn' : ''}`}
                  onClick={() => togglePrioM.mutate(p.id)}
                  role="button"
                  tabIndex={0}
                />
                <div style={{ minWidth: 0 }}>
                  <div className="itemTitle" style={{ textDecoration: p.done ? 'line-through' : 'none' }}>
                    {p.title}
                  </div>
                  <div className="itemMeta">
                    Added {formatDistanceToNowStrict(new Date(p.created_at))} ago
                  </div>
                </div>
              </div>
              <button className="pill" type="button" onClick={() => deletePrioM.mutate(p.id)}>
                Delete
              </button>
            </div>
          ))}
          {!prioritiesQ.data?.length ? (
            <div className="muted" style={{ padding: 6 }}>
              Add 1 priority you’ll finish today.
            </div>
          ) : null}
        </div>
      </div>

      <div className="card">
        <div className="cardHeader">
          <div>
            <div className="cardTitle">Capture inbox</div>
            <div className="cardHint">Dump thoughts. Sort later.</div>
          </div>
        </div>

        <div className="row" style={{ marginBottom: 12 }}>
          <input
            className="input"
            placeholder="Quick capture (e.g. call dentist)"
            value={inboxText}
            onChange={(e) => setInboxText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && inboxText.trim()) createInboxM.mutate()
            }}
          />
          <button
            className="button"
            type="button"
            disabled={!inboxText.trim() || createInboxM.isPending}
            onClick={() => createInboxM.mutate()}
          >
            Add
          </button>
        </div>

        <div className="list" style={{ marginBottom: 14 }}>
          {(inboxQ.data ?? []).map((i) => (
            <div className="item" key={i.id}>
              <div className="itemLeft">
                <div
                  className={`checkbox ${i.done ? 'checkboxOn' : ''}`}
                  onClick={() => toggleInboxM.mutate(i.id)}
                  role="button"
                  tabIndex={0}
                />
                <div style={{ minWidth: 0 }}>
                  <div className="itemTitle" style={{ textDecoration: i.done ? 'line-through' : 'none' }}>
                    {i.text}
                  </div>
                  <div className="itemMeta">
                    Captured {formatDistanceToNowStrict(new Date(i.created_at))} ago
                  </div>
                </div>
              </div>
              <button className="pill" type="button" onClick={() => deleteInboxM.mutate(i.id)}>
                Delete
              </button>
            </div>
          ))}
          {!inboxQ.data?.length ? (
            <div className="muted" style={{ padding: 6 }}>
              Capture one thing you’re holding in your head.
            </div>
          ) : null}
        </div>

        <div className="card" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <div className="cardHeader">
            <div>
              <div className="cardTitle">Quick note</div>
              <div className="cardHint">{noteHint}</div>
            </div>
          </div>
          <div className="row" style={{ marginBottom: 10 }}>
            <input
              className="input"
              placeholder="Title"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
            />
          </div>
          <div className="row" style={{ marginBottom: 10 }}>
            <textarea
              className="input"
              placeholder="Write…"
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              rows={5}
              style={{ resize: 'vertical' }}
            />
          </div>
          <div className="row">
            <button
              className="button"
              type="button"
              disabled={!noteTitle.trim() || upsertNoteM.isPending}
              onClick={() => upsertNoteM.mutate()}
            >
              Save note
            </button>
          </div>
        </div>

        <div className="card" style={{ marginTop: 14, background: 'rgba(255,255,255,0.03)' }}>
          <div className="cardHeader">
            <div>
              <div className="cardTitle">Notes</div>
              <div className="cardHint">Lightweight, searchable later.</div>
            </div>
          </div>
          <div className="list">
            {(notesQ.data ?? []).map((n) => (
              <div className="item" key={n.id}>
                <div style={{ minWidth: 0 }}>
                  <div className="itemTitle">{n.title}</div>
                  <div className="itemMeta">
                    Updated {formatDistanceToNowStrict(new Date(n.updated_at))} ago
                  </div>
                </div>
                <button className="pill" type="button" onClick={() => deleteNoteM.mutate(n.id)}>
                  Delete
                </button>
              </div>
            ))}
            {!notesQ.data?.length ? <div className="muted" style={{ padding: 6 }}>No notes yet.</div> : null}
          </div>
        </div>
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <div className="cardHeader">
          <div>
            <div className="cardTitle">Habits (streaks)</div>
            <div className="cardHint">One click per day. Streak only advances once per date.</div>
          </div>
        </div>

        <div className="row" style={{ marginBottom: 12 }}>
          <input
            className="input"
            placeholder="Add a habit (e.g. 10 min walk)"
            value={habitText}
            onChange={(e) => setHabitText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && habitText.trim()) createHabitM.mutate()
            }}
          />
          <button
            className="button"
            type="button"
            disabled={!habitText.trim() || createHabitM.isPending}
            onClick={() => createHabitM.mutate()}
          >
            Add
          </button>
        </div>

        <div className="list">
          {(habitsQ.data ?? []).map((h) => (
            <div className="item" key={h.id}>
              <div style={{ minWidth: 0 }}>
                <div className="itemTitle">{h.name}</div>
                <div className="itemMeta">
                  Streak: <b>{h.streak}</b>
                  {h.last_completed_date ? ` · last: ${h.last_completed_date}` : ''}
                </div>
              </div>
              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <button className="button" type="button" onClick={() => completeHabitM.mutate(h.id)}>
                  Complete today
                </button>
                <button className="pill" type="button" onClick={() => deleteHabitM.mutate(h.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
          {!habitsQ.data?.length ? (
            <div className="muted" style={{ padding: 6 }}>
              Add a habit you want to make “automatic”.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

