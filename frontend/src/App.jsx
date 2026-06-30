import React, { useState } from 'react'

const API_BASE = 'http://localhost:4000/api'

export default function App() {
  const [trackCode, setTrackCode] = useState('')
  const [trackResult, setTrackResult] = useState(null)

  const [calc, setCalc] = useState({ weightKg: '', length: '', width: '', height: '', origin: '', destination: '' })
  const [calcResult, setCalcResult] = useState(null)

  const [query, setQuery] = useState('')
  const [searchResult, setSearchResult] = useState([])

  const doTrack = async () => {
    if (!trackCode) return;
    const r = await fetch(`${API_BASE}/track?code=${encodeURIComponent(trackCode)}`)
    const j = await r.json()
    setTrackResult(j)
  }

  const doCalc = async (e) => {
    e.preventDefault()
    const r = await fetch(`${API_BASE}/calculate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        weightKg: Number(calc.weightKg), length: Number(calc.length), width: Number(calc.width), height: Number(calc.height), origin: calc.origin, destination: calc.destination
      })
    })
    const j = await r.json()
    setCalcResult(j)
  }

  const doSearch = async (e) => {
    e.preventDefault()
    const r = await fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}`)
    const j = await r.json()
    setSearchResult(j.results || [])
  }

  return (
    <div className="site">
      <nav className="nav">
        <div className="container nav-inner">
          <div className="brand">YME <span className="dot">•</span> Cargo</div>
          <div className="nav-actions">
            <a href="#services">Layanan</a>
            <a href="#contact">Kontak</a>
            <a className="btn-ghost" href="#">Hubungi</a>
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="container hero-inner">
          <div className="hero-col">
            <h1>Pengiriman Aman dan Cepat ke Seluruh Destinasi</h1>
            <p className="lead">Solusi logistik antar pulau yang andal — pelacakan real-time, perhitungan ongkir, dan rute terbaik.</p>
            <div className="hero-cta">
              <input className="track-input" placeholder="Masukkan nomor pelacakan" value={trackCode} onChange={e=>setTrackCode(e.target.value)} />
              <button className="btn" onClick={doTrack}>Lacak Sekarang</button>
            </div>
          </div>
          <div className="hero-col hero-features">
            <div className="feature">
              <div className="icon">📦</div>
              <div>
                <strong>Tracking</strong>
                <div className="muted">Lihat status pengiriman secara cepat</div>
              </div>
            </div>
            <div className="feature">
              <div className="icon">🧾</div>
              <div>
                <strong>Kalkulator Ongkir</strong>
                <div className="muted">Estimasi biaya berdasarkan berat & volume</div>
              </div>
            </div>
            <div className="feature">
              <div className="icon">🔎</div>
              <div>
                <strong>Pencarian Harga</strong>
                <div className="muted">Cari tarif rute populer</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container grid">
        <section className="card">
          <h3 className="card-title">Tracking</h3>
          <div className="form-row">
            <input placeholder="Masukkan nomor pelacakan" value={trackCode} onChange={e=>setTrackCode(e.target.value)} />
            <button onClick={doTrack}>Lacak</button>
          </div>
          {trackResult && (
            <div className="result">
              <h4>History ({trackResult.trackingCode})</h4>
              <ul>
                {trackResult.history.map((h,i)=> <li key={i}>{h.time} — {h.location} — {h.status}</li>)}
              </ul>
            </div>
          )}
        </section>

        <section className="card">
          <h3 className="card-title">Hitung Biaya Kirim</h3>
          <form onSubmit={doCalc} className="calc-form">
            <input placeholder="Berat (kg)" value={calc.weightKg} onChange={e=>setCalc({...calc, weightKg:e.target.value})} />
            <input placeholder="Panjang (cm)" value={calc.length} onChange={e=>setCalc({...calc, length:e.target.value})} />
            <input placeholder="Lebar (cm)" value={calc.width} onChange={e=>setCalc({...calc, width:e.target.value})} />
            <input placeholder="Tinggi (cm)" value={calc.height} onChange={e=>setCalc({...calc, height:e.target.value})} />
            <input placeholder="Asal" value={calc.origin} onChange={e=>setCalc({...calc, origin:e.target.value})} />
            <input placeholder="Tujuan" value={calc.destination} onChange={e=>setCalc({...calc, destination:e.target.value})} />
            <button type="submit">Hitung</button>
          </form>
          {calcResult && (
            <div className="result">
              <p>Chargeable Weight: {calcResult.chargeableWeight} kg</p>
              <p>Perkiraan Biaya: Rp {calcResult.cost.toLocaleString()}</p>
            </div>
          )}
        </section>

        <section className="card">
          <h3 className="card-title">Cari Harga Rute</h3>
          <form onSubmit={doSearch} className="search-form">
            <input placeholder="Cari rute, mis. Jakarta - Batam" value={query} onChange={e=>setQuery(e.target.value)} />
            <button type="submit">Cari</button>
          </form>
          <ul>
            {searchResult.map(r=> <li key={r.id}>{r.route} — Rp {r.price.toLocaleString()}</li>)}
          </ul>
        </section>
      </main>

      <footer className="footer">
        <div className="container">© 2026 YME Cargo Batam — Demo</div>
      </footer>
    </div>
  )
}
