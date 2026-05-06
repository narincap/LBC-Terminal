// ================================================================
// Widgets — individual widget body components
// Shared data fed via props from app.jsx
// ================================================================

const { useState, useMemo, useEffect, useRef } = React;

// --------- Small UI helpers ---------
const Spark = ({ data, color, h = 28, w = 80, fill = true }) => {
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 2) - 1;
    return [x, y];
  });
  const path = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  const fillPath = `${path} L${w},${h} L0,${h} Z`;
  return (
    <svg width={w} height={h} style={{ overflow: 'visible' }}>
      {fill && <path d={fillPath} fill={color} opacity="0.12" />}
      <path d={path} fill="none" stroke={color} strokeWidth="1.25" />
    </svg>
  );
};

const fmt = {
  num: (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }),
  pct: (n) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`,
  delta: (n) => `${n >= 0 ? '+' : ''}${n.toLocaleString('en-US')}`,
  abbr: (n) => {
    if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return n.toString();
  },
  money: (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
};

// --------- WATCHLIST ---------
const Watchlist = ({ data, onSelect, selected }) => {
  const [tab, setTab] = useState('Banks');
  const rows = data.watchlist[tab] || [];
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', gap: 0, padding: '6px 10px 0', borderBottom: '1px solid var(--divider)' }}>
        {['Banks', 'Tech', 'Energy', 'Crypto'].map(t => (
          <div key={t} onClick={() => setTab(t)}
            style={{
              padding: '4px 10px', fontSize: 11, cursor: 'pointer',
              color: tab === t ? 'var(--text-primary)' : 'var(--text-tertiary)',
              borderBottom: tab === t ? '2px solid var(--brand-steel)' : '2px solid transparent',
              marginBottom: -1,
            }}
          >{t}</div>
        ))}
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table className="data-tbl">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Symbol</th>
              <th>Last</th>
              <th>Chg</th>
              <th>Chg %</th>
              <th>Vol</th>
              <th style={{ width: 82 }}>Trend</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.sym}
                className={selected === r.sym ? 'sel' : ''}
                onClick={() => onSelect && onSelect(r.sym)}>
                <td className="sym-cell">
                  <span className="sym">{r.sym}</span>
                  <span className="sub">{r.name}</span>
                </td>
                <td className="num">{fmt.num(r.last, r.last < 100 ? 2 : 0)}</td>
                <td className={`num`}><span className={`chg-text ${r.chg >= 0 ? 'pos' : 'neg'}`}>{fmt.delta(r.chg)}</span></td>
                <td className="num"><span className={`chg-text ${r.chgp >= 0 ? 'pos' : 'neg'}`}>{fmt.pct(r.chgp)}</span></td>
                <td className="num">{fmt.abbr(r.vol)}</td>
                <td><Spark data={r.spark} color={r.chgp >= 0 ? 'var(--pos)' : 'var(--neg)'} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --------- TRADE TAPE ---------
const TradeTape = ({ data }) => {
  const [trades, setTrades] = useState(data.trades);
  useEffect(() => {
    const tick = setInterval(() => {
      const last = trades[0];
      const dir = Math.random() > 0.5 ? 1 : -1;
      const px = +(last.px + (Math.random() - 0.5) * 20).toFixed(0);
      const qty = Math.floor(Math.random() * 50 + 1);
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      setTrades(t => [{ time, px, qty, dir: dir > 0 ? 'B' : 'S' }, ...t].slice(0, 80));
    }, 1800);
    return () => clearInterval(tick);
  }, []);

  return (
    <div style={{ height: '100%', overflow: 'auto' }}>
      <table className="data-tbl compact">
        <thead>
          <tr>
            <th style={{ textAlign: 'left' }}>Time</th>
            <th>Px</th>
            <th>Qty</th>
            <th>Σ</th>
            <th>Buyer</th>
            <th>Seller</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t, i) => (
            <tr key={i}>
              <td style={{ color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>{t.time}</td>
              <td className={`num ${t.dir === 'B' ? 'pos' : 'neg'}`}>{fmt.num(t.px)}</td>
              <td className="num">{t.qty}</td>
              <td className="num" style={{ color: 'var(--text-tertiary)' }}>{fmt.num(t.qty * t.px * 100)}</td>
              <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>{['RG','CC','MS','UB','DX','KZ'][i % 6]}</td>
              <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>{['ZP','YP','XA','NI','YU','CG'][i % 6]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// --------- ORDER BOOK ---------
const OrderBook = ({ data }) => {
  const book = data.orderbook;
  const maxVol = Math.max(...book.bids.map(b => b.vol), ...book.asks.map(a => a.vol));
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: 0 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
        <div style={{ padding: '6px 10px', fontSize: 10, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--divider)', display: 'grid', gridTemplateColumns: '34px 1fr 1fr', alignItems: 'center' }}>
          <span>#</span><span style={{ textAlign: 'right' }}>Size (lot)</span><span style={{ textAlign: 'right', color: 'var(--pos)' }}>Bid</span>
        </div>
        <div style={{ padding: '6px 10px', fontSize: 10, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--divider)', display: 'grid', gridTemplateColumns: '1fr 1fr 34px', alignItems: 'center' }}>
          <span style={{ color: 'var(--neg)' }}>Ask</span><span style={{ textAlign: 'right' }}>Size (lot)</span><span style={{ textAlign: 'right' }}>#</span>
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          {book.bids.map((b, i) => (
            <div key={i} className="ob-row bid">
              <div className="bg-fill" style={{ width: `${(b.vol / maxVol) * 100}%` }}></div>
              <span className="num">{b.freq}</span>
              <span className="num">{fmt.num(b.lot)}</span>
              <span className="num pos">{fmt.num(b.px)}</span>
            </div>
          ))}
        </div>
        <div>
          {book.asks.map((a, i) => (
            <div key={i} className="ob-row ask">
              <div className="bg-fill" style={{ width: `${(a.vol / maxVol) * 100}%` }}></div>
              <span className="num neg">{fmt.num(a.px)}</span>
              <span className="num">{fmt.num(a.lot)}</span>
              <span className="num">{a.freq}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding: '8px 10px', borderTop: '1px solid var(--divider)', display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
        <span><span style={{ color: 'var(--text-tertiary)' }}>Bid Σ </span><span className="pos">{fmt.num(book.bidTotal)}</span></span>
        <span style={{ color: 'var(--text-tertiary)' }}>TOTAL {fmt.num(book.bidTotal + book.askTotal)}</span>
        <span><span className="neg">{fmt.num(book.askTotal)}</span><span style={{ color: 'var(--text-tertiary)' }}> Σ Ask</span></span>
      </div>
    </div>
  );
};

// --------- CHART (candlestick) ---------
const Chart = ({ data, symbol = 'BBCA' }) => {
  const [tf, setTf] = useState('1D');
  const [tool, setTool] = useState(null);
  const candles = data.candles;
  const w = 800, h = 260, pad = { l: 8, r: 52, t: 8, b: 22 };
  const pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
  const min = Math.min(...candles.map(c => c.l));
  const max = Math.max(...candles.map(c => c.h));
  const range = max - min;
  const cw = pw / candles.length;
  const y = (v) => pad.t + (1 - (v - min) / range) * ph;

  // latest = last candle
  const last = candles[candles.length - 1];
  const lastY = y(last.c);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 10px', borderBottom: '1px solid var(--divider)', fontSize: 11 }}>
        <span style={{ color: 'var(--text-tertiary)' }}>D</span>
        <span style={{ color: 'var(--text-tertiary)', display: 'flex', gap: 4, alignItems: 'center' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 5-7"/></svg>
          Indicators
        </span>
        <span style={{ color: 'var(--text-tertiary)' }}>Templates</span>
        <span style={{ color: 'var(--text-tertiary)' }}>◊ Save</span>
        <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-tertiary)' }}>
          O <span style={{ color: 'var(--pos)' }}>{fmt.num(last.o)}</span> &nbsp;
          H <span style={{ color: 'var(--pos)' }}>{fmt.num(last.h)}</span> &nbsp;
          L <span style={{ color: 'var(--neg)' }}>{fmt.num(last.l)}</span> &nbsp;
          C <span style={{ color: 'var(--pos)' }}>{fmt.num(last.c)}</span> &nbsp;
          <span className="pos">+0.25%</span>
        </span>
      </div>
      <div style={{ flex: 1, padding: '8px 10px', position: 'relative', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
          {symbol === 'BBCA' ? 'Bank Central Asia Tbk · 1D · IDX' : `${symbol} · 1D`}
        </div>
        <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: '100%', display: 'block' }} preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="80" height="40" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 40" fill="none" stroke="rgba(151,170,197,0.05)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect x={pad.l} y={pad.t} width={pw} height={ph} fill="url(#grid)" />
          {/* y-axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
            const v = min + range * (1 - t);
            return (
              <g key={i}>
                <line x1={pad.l} x2={w - pad.r} y1={pad.t + t * ph} y2={pad.t + t * ph} stroke="rgba(151,170,197,0.05)" strokeDasharray="2 4" />
                <text x={w - pad.r + 4} y={pad.t + t * ph + 3} fill="var(--text-tertiary)" fontSize="9" fontFamily="var(--font-mono)">{fmt.num(v)}</text>
              </g>
            );
          })}
          {/* candles */}
          {candles.map((c, i) => {
            const x = pad.l + i * cw + cw * 0.15;
            const bw = cw * 0.7;
            const isUp = c.c >= c.o;
            const color = isUp ? '#1FB877' : '#F0475C';
            const top = y(Math.max(c.o, c.c));
            const bot = y(Math.min(c.o, c.c));
            return (
              <g key={i}>
                <line x1={x + bw / 2} x2={x + bw / 2} y1={y(c.h)} y2={y(c.l)} stroke={color} strokeWidth="1" />
                <rect x={x} y={top} width={bw} height={Math.max(bot - top, 1)} fill={isUp ? color : color} opacity={isUp ? 0.9 : 1}/>
              </g>
            );
          })}
          {/* current price line */}
          <line x1={pad.l} x2={w - pad.r} y1={lastY} y2={lastY} stroke="var(--brand-steel)" strokeWidth="0.5" strokeDasharray="4 4" opacity="0.6" />
          <rect x={w - pad.r} y={lastY - 9} width={pad.r} height={18} fill="var(--brand-navy-3)" stroke="var(--brand-steel-dim)" strokeWidth="0.5" />
          <text x={w - pad.r + 4} y={lastY + 3} fill="var(--brand-steel-2)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="600">{fmt.num(last.c)}</text>
          {/* x-axis dates */}
          {['Dec', 'Jan', '2024', 'Feb', 'Mar', 'Apr'].map((lbl, i) => (
            <text key={i} x={pad.l + (i + 0.5) * (pw / 6)} y={h - 6} fill="var(--text-tertiary)" fontSize="9" textAnchor="middle" fontFamily="var(--font-mono)">{lbl}</text>
          ))}
        </svg>
        </div>
      </div>
      <div style={{ padding: '6px 10px', borderTop: '1px solid var(--divider)', display: 'flex', gap: 4, fontSize: 11, color: 'var(--text-tertiary)' }}>
        {['1D','5D','1M','3M','6M','1Y','5Y','All'].map(t => (
          <span key={t}
            onClick={() => setTf(t)}
            style={{ padding: '2px 6px', cursor: 'pointer', borderRadius: 3, background: tf === t ? 'var(--bg-3)' : 'transparent', color: tf === t ? 'var(--text-primary)' : 'var(--text-tertiary)' }}
          >{t}</span>
        ))}
        <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)' }}>14:58:25 UTC</span>
        <span style={{ fontFamily: 'var(--font-mono)' }}>% log auto</span>
      </div>
    </div>
  );
};

// --------- FINANCIAL STATEMENT ---------
const FinStatement = ({ data }) => {
  const [view, setView] = useState('Income Statement');
  const [period, setPeriod] = useState('Quarter');
  const fs = data.financials[view] || [];
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '6px 10px', display: 'flex', gap: 8, borderBottom: '1px solid var(--divider)', alignItems: 'center' }}>
        <select value={view} onChange={e => setView(e.target.value)} className="inline-sel">
          <option>Income Statement</option>
          <option>Balance Sheet</option>
          <option>Cash Flow</option>
        </select>
        <select value={period} onChange={e => setPeriod(e.target.value)} className="inline-sel">
          <option>Quarter</option>
          <option>Annual</option>
          <option>TTM</option>
        </select>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table className="data-tbl">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}></th>
              <th>Q4 2023</th>
              <th>Q3 2023</th>
              <th>Q2 2023</th>
              <th>Q1 2023</th>
            </tr>
          </thead>
          <tbody>
            {fs.map((row, i) => (
              <tr key={i} className={row.bold ? 'bold-row' : row.indent ? 'indent-row' : ''}>
                <td className="sym-cell" style={{ paddingLeft: row.indent ? 22 : 10 }}>
                  <span className="sym" style={{ fontWeight: row.bold ? 600 : 400, color: row.indent ? 'var(--text-tertiary)' : 'var(--text-primary)', fontSize: row.bold ? 12 : 12 }}>{row.label}</span>
                </td>
                {row.values.map((v, j) => (
                  <td key={j} className="num" style={{ color: row.bold ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: row.bold ? 600 : 400 }}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --------- COMPARISON HEATMAP ---------
const Heatmap = ({ data }) => {
  const cols = ['ASII','BHIT','BNBR','BRPT','BUMI','DSSA','DSNG','EMTK','ERAA','GGRM','HMSP','ITMG'];
  const rows = data.heatmapRows;
  const getVal = (r, c) => {
    // deterministic pseudo-value based on strings
    const hash = (r + c).split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
    return ((hash % 200) - 100) / 100 * 3;
  };
  const bgFor = (v) => {
    if (v > 0) return `rgba(31,184,119,${Math.min(Math.abs(v)/3, 1) * 0.4})`;
    return `rgba(240,71,92,${Math.min(Math.abs(v)/3, 1) * 0.4})`;
  };
  const [filter, setFilter] = useState('All Sectors');

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '6px 10px', display: 'flex', gap: 8, borderBottom: '1px solid var(--divider)', alignItems: 'center' }}>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="inline-sel">
          <option>All Sectors</option>
          <option>Financial</option>
          <option>Energy</option>
          <option>Consumer</option>
        </select>
        <span style={{ fontSize: 10, color: 'var(--text-tertiary)', marginLeft: 'auto', fontFamily: 'var(--font-mono)' }}>z-score · quarterly</span>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table className="heatmap-tbl">
          <thead>
            <tr>
              <th style={{ textAlign: 'left', position: 'sticky', left: 0, background: 'var(--bg-1)', zIndex: 2 }}>Metric</th>
              {cols.map(c => <th key={c}>{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((label, i) => (
              <tr key={i}>
                <td className="sym-cell" style={{ position: 'sticky', left: 0, background: 'var(--bg-1)', zIndex: 1 }}>
                  <span className="sym">{label}</span>
                </td>
                {cols.map((c, j) => {
                  const v = getVal(label, c);
                  return (
                    <td key={j} className="num" style={{ background: bgFor(v), color: Math.abs(v) > 1.5 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                      {v.toFixed(2)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --------- METRIC SUMMARY CARDS (NASDAQ-style) ---------
const MetricsSummary = ({ data }) => {
  const metrics = data.metrics;
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      {metrics.map((m, i) => {
        const isPos = m.delta >= 0;
        const color = isPos ? 'var(--pos)' : 'var(--neg)';
        const bg = isPos ? 'rgba(31,184,119,0.10)' : 'rgba(240,71,92,0.10)';
        // last value for dashed baseline
        const avg = m.spark.reduce((a, b) => a + b, 0) / m.spark.length;
        return (
          <div key={i} className="metric-card">
            <div>
              <div className="m-name">{m.label}</div>
              <div className="m-sub">{m.sub || m.fullName || m.label}</div>
            </div>
            <div className="m-spark" style={{ position: 'relative' }}>
              <svg viewBox="0 0 120 36" preserveAspectRatio="none" style={{ width: '100%', height: 34 }}>
                {(() => {
                  const vals = m.spark;
                  const min = Math.min(...vals), max = Math.max(...vals);
                  const range = max - min || 1;
                  const pts = vals.map((v, j) => [(j / (vals.length - 1)) * 120, 34 - ((v - min) / range) * 28 - 3]);
                  const d = pts.map((p, j) => `${j === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
                  const areaD = `${d} L120,34 L0,34 Z`;
                  const baselineY = 34 - ((avg - min) / range) * 28 - 3;
                  return <>
                    <path d={areaD} fill={color} opacity="0.18" />
                    <line x1="0" x2="120" y1={baselineY} y2={baselineY} stroke={color} strokeWidth="0.6" strokeDasharray="3 3" opacity="0.55" />
                    <path d={d} fill="none" stroke={color} strokeWidth="1.2" />
                  </>;
                })()}
              </svg>
            </div>
            <div className="m-right">
              <div className="m-val">{m.value}</div>
              <span className={`chg-text ${isPos ? 'pos' : 'neg'}`}>
                {isPos ? '+' : ''}{m.delta.toFixed(2)}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// --------- NEWS / INSIGHTS ---------
const NewsPanel = ({ data }) => {
  const [filter, setFilter] = useState('All');
  const items = data.news;
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '6px 10px', display: 'flex', gap: 4, borderBottom: '1px solid var(--divider)', overflowX: 'auto' }}>
        {['All','Markets','Earnings','Macro','Alerts'].map(f => (
          <span key={f} onClick={() => setFilter(f)}
            style={{ padding: '3px 8px', fontSize: 11, borderRadius: 12, border: '1px solid var(--border-default)', cursor: 'pointer', whiteSpace: 'nowrap',
              background: filter === f ? 'var(--brand-navy-3)' : 'transparent',
              color: filter === f ? 'var(--text-primary)' : 'var(--text-secondary)' }}
          >{f}</span>
        ))}
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {items.map((n, i) => (
          <div key={i} style={{ padding: '10px 12px', borderBottom: '1px solid var(--divider)', cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', marginBottom: 4 }}>
              <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--brand-steel)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{n.source}</span>
              <span style={{ fontSize: 10, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>{n.time}</span>
              {n.tag && <span style={{ fontSize: 9, padding: '1px 5px', borderRadius: 2, background: n.tagColor === 'pos' ? 'var(--pos-bg)' : n.tagColor === 'neg' ? 'var(--neg-bg)' : 'var(--info-bg)', color: n.tagColor === 'pos' ? 'var(--pos)' : n.tagColor === 'neg' ? 'var(--neg)' : 'var(--info)', fontFamily: 'var(--font-mono)' }}>{n.tag}</span>}
            </div>
            <div style={{ fontSize: 12, lineHeight: 1.45, color: 'var(--text-primary)' }}>{n.headline}</div>
            {n.tickers && <div style={{ marginTop: 4, display: 'flex', gap: 4 }}>
              {n.tickers.map(t => (
                <span key={t} style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--brand-steel)', background: 'var(--bg-3)', padding: '1px 5px', borderRadius: 2 }}>{t}</span>
              ))}
            </div>}
          </div>
        ))}
      </div>
    </div>
  );
};

// --------- EMPTY / NEW WIDGET ---------
const EmptyWidget = ({ onPickType }) => (
  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10, color: 'var(--text-tertiary)', padding: 20, textAlign: 'center' }}>
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
      <rect x="3" y="3" width="18" height="18" rx="1"/>
      <path d="M12 8v8M8 12h8"/>
    </svg>
    <div style={{ fontSize: 12 }}>Empty panel</div>
    <button onClick={onPickType}
      style={{ background: 'var(--brand-navy-3)', border: '1px solid var(--border-strong)', color: 'var(--text-primary)', padding: '6px 12px', borderRadius: 'var(--r-3)', fontSize: 11, cursor: 'pointer' }}
    >+ Add widget</button>
  </div>
);

// --------- WIDGET RENDERER (switch on type) ---------
const WidgetBody = ({ type, data, symbol, onSelect, selected, onPickType }) => {
  switch (type) {
    case 'watchlist': return <Watchlist data={data} onSelect={onSelect} selected={selected} />;
    case 'trade-tape': return <TradeTape data={data} />;
    case 'order-book': return <OrderBook data={data} />;
    case 'chart': return <Chart data={data} symbol={symbol} />;
    case 'financials': return <FinStatement data={data} />;
    case 'heatmap': return <Heatmap data={data} />;
    case 'metrics': return <MetricsSummary data={data} />;
    case 'news': return <NewsPanel data={data} />;
    case 'empty': return <EmptyWidget onPickType={onPickType} />;
    default: return <EmptyWidget onPickType={onPickType} />;
  }
};

Object.assign(window, { WidgetBody, Spark, fmt });
