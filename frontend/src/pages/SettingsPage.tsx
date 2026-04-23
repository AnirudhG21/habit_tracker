import { useQuery } from '@tanstack/react-query'
import { me } from '../api/auth'

export function SettingsPage() {
  const meQ = useQuery({ queryKey: ['me'], queryFn: me })

  return (
    <div className="card">
      <div className="cardHeader">
        <div>
          <div className="cardTitle">Settings</div>
          <div className="cardHint">Basic account info.</div>
        </div>
      </div>

      {meQ.data ? (
        <div className="list">
          <div className="item">
            <div className="itemLeft">
              <div>
                <div className="itemTitle">Email</div>
                <div className="itemMeta">{meQ.data.email}</div>
              </div>
            </div>
          </div>
          <div className="item">
            <div className="itemLeft">
              <div>
                <div className="itemTitle">User ID</div>
                <div className="itemMeta">
                  <code>{meQ.data.id}</code>
                </div>
              </div>
            </div>
          </div>
          <div className="item">
            <div className="itemLeft">
              <div>
                <div className="itemTitle">Created</div>
                <div className="itemMeta">{new Date(meQ.data.created_at).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="muted">Loading…</div>
      )}
    </div>
  )
}

