import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import './App.css'

// Image Constants
const ICONS = {
  seeds: "https://static.wikia.nocookie.net/gtd/images/4/4b/Seeds.png/revision/latest/scale-to-width-down/21?cb=20250807140625",
  gems: "https://static.wikia.nocookie.net/gtd/images/4/4d/Space_Gem.png/revision/latest/scale-to-width-down/17?cb=20260301131309",
  prism: "https://i.ibb.co/FkP8Xtbv/Untitled-design.png",
  speed3: "https://static.wikia.nocookie.net/gtd/images/7/7f/X3GameSpeed.png/revision/latest/scale-to-width-down/80?cb=20250919101807",
  doubleSeeds: "https://static.wikia.nocookie.net/gtd/images/f/f4/X2Seeds.png/revision/latest/scale-to-width-down/80?cb=20250919102038",
  doubleGems: "https://static.wikia.nocookie.net/gtd/images/3/30/2x_Space_Gems.png/revision/latest/scale-to-width-down/80?cb=20260323094139"
}

export default function App() {
  const [grouped, setGrouped] = useState({})
  const [inventoryUser, setInventoryUser] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [pulse, setPulse] = useState(false)

  async function fetchData() {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .order('username', { ascending: true })

    if (!error && data) {
      const groups = {}
      data.forEach(acc => {
        const pcKey = acc.pc || 'UNASSIGNED'
        if (!groups[pcKey]) groups[pcKey] = []
        groups[pcKey].push(acc)
      })
      setGrouped(groups)
      setLastUpdated(new Date())
      setPulse(true)
      setTimeout(() => setPulse(false), 600)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [])

  const isOnline = (ts) => ts && (new Date().getTime() - new Date(ts).getTime() <= 180000)
  const format = (n) => new Intl.NumberFormat().format(Math.floor(n || 0))

  const allAccounts = Object.values(grouped).flat()
  const totalFarming = allAccounts.filter(a => a.status === 'farming').length

  const timeSince = (ts) => {
    if (!ts) return '—'
    const diffMs = new Date() - new Date(ts)
    const diffS  = Math.floor(diffMs / 1000)
    if (diffS < 60)  return `${diffS}s ago`
    const diffM = Math.floor(diffS / 60)
    if (diffM < 60)  return `${diffM}m ago`
    const diffH = Math.floor(diffM / 60)
    return `${diffH}h ago`
  }

  return (
    <div className="dashboard">

      {/* ── NAV ── */}
      <header className="main-nav">
        <span className="logo-text">GTD<span>MONITOR</span></span>
        <div className="global-stats">
          <span className={`live-dot${pulse ? ' pulse' : ''}`} />
          {totalFarming} ONLINE
        </div>
        <div className="nav-time">
          {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Connecting…'}
        </div>
      </header>

      {/* ── PC GROUPS ── */}
      <div className="viewport">
        {Object.entries(grouped).map(([pc, accounts]) => {
          const onlineCount = accounts.filter(a => a.status === 'farming').length
          const pct = accounts.length ? (onlineCount / accounts.length) * 100 : 0

          return (
            <div key={pc} className="pc-container">
              <div className="pc-title-bar">
                <div>
                  <div className="pc-name">🖥️ {pc}</div>
                  <div className="pc-meta">
                    <span className="online-count">{onlineCount}/{accounts.length}</span> ACTIVE
                  </div>
                </div>
                <div className="pc-bar-wrap">
                  <div className="pc-bar" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <table className="account-table">
                <thead>
                  <tr className="table-head">
                    <td className="col-user">Account</td>
                    <td className="col-status">Status</td>
                    <td className="col-val">Seeds</td>
                    <td className="col-val">Gems</td>
                    <td className="col-xp">XP</td>
                    <td className="col-val">Wins</td>
                    <td className="col-prism">Prism</td>
                    <td className="col-passes">Passes</td>
                    <td className="col-inv">Bag</td>
                    <td className="col-time">Updated</td>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map(acc => {
                    const isFarming = acc.status === 'farming'
                    const passes = acc.gamepasses || {}

                    return (
                      <tr key={acc.username} className={isFarming ? 'row-farming' : 'row-idle'}>

                        <td className="col-user">{acc.username}</td>

                        <td className="col-status">
                          <div className={`status-pill ${isFarming ? 'farming' : 'idle'}`}>
                            <span className="dot" />
                            {isFarming ? 'ONLINE' : 'IDLE'}
                          </div>
                        </td>

                        <td className="col-val seeds">
                          {format(acc.seeds)} <img src={ICONS.seeds} className="r-icon" alt="" />
                        </td>

                        <td className="col-val gems">
                          {format(acc.gems)} <img src={ICONS.gems} className="r-icon" alt="" />
                        </td>

                        <td className="col-xp">
                          <div className="xp-box">
                            <span className="xp-num">{format(acc.xp)}<small className="xp-cap">/40k</small></span>
                            <div className="xp-progress">
                              <div style={{ width: `${Math.min((acc.xp / 40000) * 100, 100)}%` }} />
                            </div>
                          </div>
                        </td>

                        <td className="col-val wins">
                          {acc.games_won || 0} <span className="r-emoji">🏆</span>
                        </td>

                        <td className="col-prism">
                          <img
                            src={ICONS.prism}
                            className={`prism-img ${acc.prismleaf_claimed ? 'active' : 'dimmed'}`}
                            alt=""
                            title={acc.prismleaf_claimed ? 'Prismleaf claimed' : 'Not claimed'}
                          />
                        </td>

                        <td className="col-passes">
                          <img src={ICONS.speed3}      className={passes.speed3      ? 'active' : 'dimmed'} alt="3x Speed"  title="3x Speed"  />
                          <img src={ICONS.doubleSeeds} className={passes.doubleSeeds ? 'active' : 'dimmed'} alt="2x Seeds"  title="2x Seeds"  />
                          <img src={ICONS.doubleGems}  className={passes.doubleGems  ? 'active' : 'dimmed'} alt="2x Gems"   title="2x Gems"   />
                        </td>

                        <td className="col-inv">
                          <button className="bp-trigger" onClick={() => setInventoryUser(acc)} title="View backpack">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <path d="M3 7h18l-2 13H5L3 7zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 7l2-4h14l2 4" />
                            </svg>
                          </button>
                        </td>

                        <td className="col-time">{timeSince(acc.updated_at)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )
        })}

        {Object.keys(grouped).length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🎮</div>
            <p>Connecting to database…</p>
          </div>
        )}
      </div>

      {/* ── INVENTORY MODAL ── */}
      {inventoryUser && (
        <div className="modal-root" onClick={() => setInventoryUser(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>BACKPACK — {inventoryUser.username}</h2>
              <button onClick={() => setInventoryUser(null)}>✕</button>
            </div>
            <div className="modal-list">
              {inventoryUser.inventory?.length > 0 ? (
                inventoryUser.inventory.map((item, i) => (
                  <div key={i} className="item-row">
                    <span className="item-name">{item.name}</span>
                    <span className="item-qty">×{item.quantity}</span>
                  </div>
                ))
              ) : (
                <p className="empty-txt">No items found</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}