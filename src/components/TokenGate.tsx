import React, { useState } from 'react'
import { encryptToBase64 } from '../crypto'

export default function TokenGate({ onReady }: { onReady: (username: string)=>void }) {
  const [username, setUsername] = useState('')
  const [token, setToken] = useState('')
  const [pass, setPass] = useState('')

  async function save() {
    if (!username || !token || !pass) {
      alert('Enter username, token, and passphrase')
      return
    }
    const enc = await encryptToBase64(pass, token)
    localStorage.setItem('discogs_token_enc', enc)
    sessionStorage.setItem('discogs_passphrase', pass)
    localStorage.setItem('discogs_username', username)
    onReady(username)
  }

  return (
    <div className="card" style={{ maxWidth: 520, margin: '40px auto' }}>
      <h2>Discogs credentials (local-only)</h2>
      <p className="muted">Your token is encrypted with your passphrase and stored in your browser. Nothing leaves your machine.</p>
      <div style={{ display:'grid', gap:8 }}>
        <label>Username
          <input className="input" value={username} onChange={e=>setUsername(e.target.value)} placeholder="your Discogs username"/>
        </label>
        <label>User Token
          <input className="input" value={token} onChange={e=>setToken(e.target.value)} placeholder="Discogs user token"/>
        </label>
        <label>Passphrase (for encryption)
          <input className="input" type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="strong passphrase"/>
        </label>
        <button className="btn" onClick={save}>Save & Continue</button>
      </div>
    </div>
  )
}
