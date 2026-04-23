import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login, register } from '../api/auth'
import { useNavigate } from 'react-router-dom'

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const nav = useNavigate()
  const qc = useQueryClient()

  const m = useMutation({
    mutationFn: async () => {
      setError(null)
      if (!email.includes('@')) throw new Error('Enter a valid email.')
      if (password.length < 8) throw new Error('Password must be at least 8 characters.')
      if (mode === 'login') return login(email.trim(), password)
      return register(email.trim(), password)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['me'] })
      nav('/', { replace: true })
    },
    onError: (e: any) => setError(e?.response?.data?.detail ?? e?.message ?? 'Failed.'),
  })

  return (
    <div className="authWrap">
      <div className="authCard">
        <div className="brand" style={{ marginBottom: 10 }}>
          <span className="brandDot" />
          <span>Daily HQ</span>
        </div>
        <h1 className="authTitle">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="authSubtitle">
          Local-first daily dashboard. Your data stays on your machine.
        </p>

        {error ? <div className="error" style={{ marginBottom: 12 }}>{error}</div> : null}

        <div className="row" style={{ marginBottom: 10 }}>
          <input
            className="input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
        <div className="row" style={{ marginBottom: 12 }}>
          <input
            className="input"
            placeholder="Password (min 8 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </div>
        <div className="row">
          <button className="button" type="button" onClick={() => m.mutate()} disabled={m.isPending}>
            {m.isPending ? 'Working…' : mode === 'login' ? 'Login' : 'Register'}
          </button>
          <button
            className="pill"
            type="button"
            onClick={() => setMode((v) => (v === 'login' ? 'register' : 'login'))}
            style={{ marginLeft: 10 }}
          >
            {mode === 'login' ? 'Need an account?' : 'Have an account?'}
          </button>
        </div>

        <p className="muted" style={{ marginTop: 14, fontSize: 13 }}>
          Tip: use a password you’re fine keeping locally. You can rotate credentials in Settings later.
        </p>
      </div>
    </div>
  )
}

