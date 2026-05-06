// ================================================================
// Stock Workspace — Capital IQ-style split with left section nav,
// header, big chart, and tabbed deep-dive sections.
// ================================================================

const { CandleChart, AreaChart, ColumnChart, buildCandles } = window.ChartLib;

// ---------- HEADER ----------
const StockHeader = ({ t }) => {
  const isPos = t.chgp >= 0;
  return (
    <div className="sw-header">
      <div className="sw-header-main">
        <div className="sw-symbol-block">
          <div className="sw-sym-row">
            <span className="sw-sym">{t.symbol}</span>
            <span className="sw-exch">{t.exchange}</span>
            <span className="sw-name">{t.name}</span>
          </div>
          <div className="sw-meta-row">
            <span>{t.sector}</span>
            <span className="dot-sep">·</span>
            <span>{t.industry}</span>
            <span className="dot-sep">·</span>
            <span>Mkt Cap {t.mcap}</span>
            <span className="dot-sep">·</span>
            <span>{t.shares} shares · Float {t.float}</span>
          </div>
        </div>
        <div className="sw-quote-block">
          <div className="sw-px">{t.currency} {fmt.num(t.price, 0)}</div>
          <div className={`sw-chg ${isPos ? 'pos' : 'neg'}`}>
            {isPos ? '+' : ''}{fmt.num(t.chg, 0)} ({isPos ? '+' : ''}{t.chgp.toFixed(2)}%)
          </div>
          <div className="sw-asof">As of 14:58:25 WIB · IDX Open</div>
        </div>
      </div>
      <div className="sw-stats">
        {[
          ['Open',     fmt.num(t.open, 0)],
          ['High',     fmt.num(t.high, 0)],
          ['Low',      fmt.num(t.low, 0)],
          ['Prev',     fmt.num(t.prevClose, 0)],
          ['Volume',   t.volume],
          ['Value',    t.value],
          ['VWAP',     fmt.num(t.vwap, 0)],
          ['52W H',    fmt.num(t.w52h, 0)],
          ['52W L',    fmt.num(t.w52l, 0)],
          ['P/E',      t.pe.toFixed(1) + 'x'],
          ['P/B',      t.pb.toFixed(1) + 'x'],
          ['Div Y',    t.divYield.toFixed(1) + '%'],
          ['β',        t.beta.toFixed(2)],
        ].map(([l, v]) => (
          <div key={l} className="sw-stat">
            <div className="sw-stat-l">{l}</div>
            <div className="sw-stat-v">{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- LEFT RAIL (section nav) ----------
const SECTIONS = [
  { id: 'overview',     label: 'Overview',          group: 'main' },
  { id: 'transact',     label: 'Transactional',     group: 'main' },
  { id: 'financials',   label: 'Financials',        group: 'fundamentals' },
  { id: 'comparable',   label: 'Comparable',        group: 'fundamentals' },
  { id: 'owners',       label: 'Owners (KSEI)',     group: 'fundamentals' },
  { id: 'risk',         label: 'Risk',              group: 'risk' },
  { id: 'esg',          label: 'ESG',               group: 'risk' },
  { id: 'thesis',       label: 'AI Thesis',         group: 'thesis' },
  { id: 'monte',        label: 'Monte Carlo',       group: 'thesis' },
  { id: 'notes',        label: 'Thesis Notes',      group: 'thesis' },
];

const StockLeftRail = ({ active, setActive }) => {
  const groups = {
    main: 'Analysis',
    fundamentals: 'Fundamentals',
    risk: 'Risk & ESG',
    thesis: 'Thesis',
  };
  const grouped = {};
  SECTIONS.forEach(s => { (grouped[s.group] = grouped[s.group] || []).push(s); });
  return (
    <div className="sw-rail">
      {Object.entries(grouped).map(([g, items]) => (
        <div key={g} className="sw-rail-group">
          <div className="sw-rail-group-label">{groups[g]}</div>
          {items.map(s => (
            <div key={s.id}
                 className={`sw-rail-item ${active === s.id ? 'active' : ''}`}
                 onClick={() => setActive(s.id)}>
              {s.label}
            </div>
          ))}
        </div>
      ))}
      <div className="sw-rail-foot">
        <div className="sw-rail-foot-row">
          <span>Last sync</span><span>14:58 WIB</span>
        </div>
        <div className="sw-rail-foot-row">
          <span>Coverage</span><span>Qars Research</span>
        </div>
      </div>
    </div>
  );
};

// ---------- CHART TOOLBAR ----------
const ChartToolbar = ({ tf, setTf, intervals, indicators, toggleIndicator }) => {
  const TFS = ['1D','5D','1M','3M','6M','YTD','1Y','5Y','MAX'];
  return (
    <div className="sw-chart-toolbar">
      <div className="sw-tf-row">
        {TFS.map(t => (
          <button key={t} className={`sw-tf ${tf === t ? 'active' : ''}`} onClick={() => setTf(t)}>{t}</button>
        ))}
      </div>
      <div className="sw-tf-divider"></div>
      <div className="sw-tf-row">
        {[['ma','MA'],['bb','Bollinger'],['rsi','RSI']].map(([k, l]) => (
          <button key={k} className={`sw-tf ${indicators[k] ? 'active' : ''}`} onClick={() => toggleIndicator(k)}>
            {l}
          </button>
        ))}
      </div>
      <div className="sw-tf-spacer"></div>
      <button className="sw-tf">+ Compare</button>
      <button className="sw-tf">Indicators</button>
      <button className="sw-tf">⛶</button>
    </div>
  );
};

// ---------- OVERVIEW TAB ----------
const OverviewTab = ({ t, fix, candles, indicators }) => {
  return (
    <div className="sw-section">
      <div className="sw-grid-2">
        <div className="sw-panel">
          <div className="sw-panel-h">AI Thesis Snapshot <span className="conv-pill">Conviction {fix.thesis.conviction}</span></div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--text-secondary)' }}>
              {fix.thesis.summary}
            </p>
            <div className="sw-pt-bar">
              <div className="sw-pt-track">
                <div className="sw-pt-marker bear" style={{ left: '6%' }}><span>Bear</span><b>{fmt.num(fix.thesis.pt.bear,0)}</b></div>
                <div className="sw-pt-marker base" style={{ left: '46%' }}><span>Base</span><b>{fmt.num(fix.thesis.pt.base,0)}</b></div>
                <div className="sw-pt-marker bull" style={{ left: '88%' }}><span>Bull</span><b>{fmt.num(fix.thesis.pt.bull,0)}</b></div>
                <div className="sw-pt-current" style={{ left: '34%' }}><span>Now</span><b>{fmt.num(fix.thesis.pt.current,0)}</b></div>
              </div>
            </div>
          </div>
        </div>

        <div className="sw-panel">
          <div className="sw-panel-h">Key Stats — Q1 FY26</div>
          <div className="sw-panel-body" style={{ padding: 0 }}>
            <div className="sw-kv-grid">
              <div className="sw-kv"><div className="l">Net Profit</div><div className="v">Rp 13.8 T</div><div className="sub pos">+11.7% YoY</div></div>
              <div className="sw-kv"><div className="l">Net Interest Income</div><div className="v">Rp 22.1 T</div><div className="sub pos">+13.4% YoY</div></div>
              <div className="sw-kv"><div className="l">Loans</div><div className="v">Rp 884 T</div><div className="sub pos">+9.2% YoY</div></div>
              <div className="sw-kv"><div className="l">Deposits</div><div className="v">Rp 1,184 T</div><div className="sub pos">+8.4% YoY</div></div>
              <div className="sw-kv"><div className="l">CASA</div><div className="v">82.6%</div><div className="sub pos">+0.8 pp</div></div>
              <div className="sw-kv"><div className="l">NPL</div><div className="v">1.04%</div><div className="sub pos">-0.14 pp</div></div>
              <div className="sw-kv"><div className="l">CAR</div><div className="v">27.8%</div><div className="sub pos">+0.7 pp</div></div>
              <div className="sw-kv"><div className="l">ROE</div><div className="v">21.4%</div><div className="sub pos">+0.8 pp</div></div>
            </div>
          </div>
        </div>
      </div>

      <div className="sw-grid-2" style={{ marginTop: 10 }}>
        <div className="sw-panel">
          <div className="sw-panel-h">Catalysts (next 90 days)</div>
          <div className="sw-panel-body" style={{ padding: 0 }}>
            <table className="sw-tbl">
              <thead><tr><th>Date</th><th>Event</th><th>Impact</th><th style={{ textAlign: 'right' }}>Bias</th></tr></thead>
              <tbody>
                {fix.thesis.catalysts.map((c, i) => (
                  <tr key={i}>
                    <td>{c.date}</td>
                    <td className="ln">{c.event}</td>
                    <td><span className={`imp imp-${c.impact}`}>{c.impact}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <span className={c.dir === 'pos' ? 'pos' : c.dir === 'neg' ? 'neg' : ''}>
                        {c.dir === 'pos' ? '▲' : c.dir === 'neg' ? '▼' : '◆'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="sw-panel">
          <div className="sw-panel-h">Foreign Flow (5d net, Rp B)</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            <ColumnChart data={[
              { label: 'Mon', v: 412 }, { label: 'Tue', v: -184 }, { label: 'Wed', v: 624 },
              { label: 'Thu', v: 218 }, { label: 'Fri', v: 1421 },
            ]} height={160} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
              <span>5d net: <span className="pos">+Rp 2,491 B</span></span>
              <span>vs 30d avg: <span className="pos">+312%</span></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- TRANSACTIONAL TAB ----------
const TransactionalTab = ({ fix }) => {
  const flowMax = Math.max(...fix.flowBuckets.map(b => Math.abs(b.net)));
  return (
    <div className="sw-section">
      <div className="sw-grid-2">
        <div className="sw-panel">
          <div className="sw-panel-h">Participant Flow (today, Rp B)</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            {fix.flowBuckets.map((b, i) => {
              const isPos = b.net >= 0;
              const w = (Math.abs(b.net) / flowMax) * 100;
              return (
                <div key={i} className="flow-row">
                  <div className="flow-label">{b.label}</div>
                  <div className="flow-bar">
                    <div className="flow-bar-track">
                      <div className={`flow-bar-fill ${isPos ? 'pos' : 'neg'}`}
                           style={{ width: `${w}%`, marginLeft: isPos ? '50%' : `${50 - w}%` }}></div>
                      <div className="flow-bar-zero"></div>
                    </div>
                  </div>
                  <div className={`flow-num ${isPos ? 'pos' : 'neg'}`}>
                    {isPos ? '+' : ''}{fmt.num(b.net, 0)}
                  </div>
                  <div className={`flow-pct ${isPos ? 'pos' : 'neg'}`}>
                    {isPos ? '+' : ''}{b.netPct.toFixed(1)}%
                  </div>
                </div>
              );
            })}
            <div className="flow-foot">
              Total turnover Rp 4,432 B · Foreign net buy lead since Apr 24 (5/5 sessions)
            </div>
          </div>
        </div>

        <div className="sw-panel">
          <div className="sw-panel-h">Broker Stalker — top net (today)</div>
          <div className="sw-panel-body" style={{ padding: 0 }}>
            <table className="sw-tbl">
              <thead><tr><th>Code</th><th>Broker</th><th style={{ textAlign: 'right' }}>Buy</th><th style={{ textAlign: 'right' }}>Sell</th><th style={{ textAlign: 'right' }}>Net</th></tr></thead>
              <tbody>
                {fix.brokers.map((b, i) => (
                  <tr key={i}>
                    <td><span className="brk-code">{b.code}</span></td>
                    <td className="ln">{b.name}</td>
                    <td style={{ textAlign: 'right' }} className="num">{fmt.num(b.buy, 0)}</td>
                    <td style={{ textAlign: 'right' }} className="num">{fmt.num(b.sell, 0)}</td>
                    <td style={{ textAlign: 'right' }} className={`num ${b.net >= 0 ? 'pos' : 'neg'}`}>
                      {b.net >= 0 ? '+' : ''}{fmt.num(b.net, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="sw-grid-2" style={{ marginTop: 10 }}>
        <div className="sw-panel">
          <div className="sw-panel-h">Balance Position (cumulative net flow, 40d, Rp B)</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            <AreaChart data={fix.balancePosition.map(p => p.cum)} height={200} color="#5B8DEF" baseline={0} />
            <div style={{ display: 'flex', gap: 14, marginTop: 8, fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', flexWrap: 'wrap' }}>
              <span>Net 40d: <span className="pos">+Rp 4,184 B</span></span>
              <span>Days net buy: 28 / 40</span>
              <span>Vol-weighted bias: <span className="pos">Bullish</span></span>
            </div>
          </div>
        </div>

        <div className="sw-panel">
          <div className="sw-panel-h">Seasonality (avg monthly return %)</div>
          <div className="sw-panel-body" style={{ padding: 0, overflow: 'auto' }}>
            <table className="sw-tbl seasonality-tbl">
              <thead><tr><th>Year</th>{['J','F','M','A','M','J','J','A','S','O','N','D'].map((m, i) => <th key={i} style={{ textAlign: 'center' }}>{m}</th>)}<th style={{ textAlign: 'right' }}>Σ</th></tr></thead>
              <tbody>
                {fix.seasonality.map((row, i) => {
                  const sum = row.months.reduce((a, b) => a + b.ret, 0);
                  return (
                    <tr key={i}>
                      <td>{row.year}</td>
                      {row.months.map((c, j) => {
                        const intensity = Math.min(1, Math.abs(c.ret) / 8);
                        const bg = c.ret >= 0
                          ? `rgba(31, 184, 119, ${intensity * 0.45})`
                          : `rgba(240, 71, 92, ${intensity * 0.45})`;
                        return (
                          <td key={j} style={{ background: bg, textAlign: 'center' }} className="num">
                            {c.ret >= 0 ? '+' : ''}{c.ret.toFixed(1)}
                          </td>
                        );
                      })}
                      <td style={{ textAlign: 'right' }} className={`num ${sum >= 0 ? 'pos' : 'neg'}`}>{sum >= 0 ? '+' : ''}{sum.toFixed(1)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- FINANCIALS TAB ----------
const FinancialsTab = ({ fix }) => {
  return (
    <div className="sw-section">
      <div className="sw-panel">
        <div className="sw-panel-h">Income Statement (Rp Bn) — annual</div>
        <div className="sw-panel-body" style={{ padding: 0 }}>
          <table className="sw-tbl">
            <thead>
              <tr>
                <th>Line item</th>
                <th style={{ textAlign: 'right' }}>FY22</th>
                <th style={{ textAlign: 'right' }}>FY23</th>
                <th style={{ textAlign: 'right' }}>FY24</th>
                <th style={{ textAlign: 'right' }}>FY25</th>
                <th style={{ textAlign: 'right' }}>YoY</th>
              </tr>
            </thead>
            <tbody>
              {fix.financials.income.map((r, i) => {
                const yoy = ((r.y2025 - r.y2024) / Math.abs(r.y2024)) * 100;
                const isTotal = ['Operating Income','Pre-Tax Profit','Net Profit','EPS (IDR)'].includes(r.label);
                return (
                  <tr key={i} className={isTotal ? 'bold-row' : ''}>
                    <td className="ln">{r.label}</td>
                    <td style={{ textAlign: 'right' }} className="num">{fmt.num(r.y2022, 0)}</td>
                    <td style={{ textAlign: 'right' }} className="num">{fmt.num(r.y2023, 0)}</td>
                    <td style={{ textAlign: 'right' }} className="num">{fmt.num(r.y2024, 0)}</td>
                    <td style={{ textAlign: 'right' }} className="num">{fmt.num(r.y2025, 0)}</td>
                    <td style={{ textAlign: 'right' }} className={`num ${yoy >= 0 ? 'pos' : 'neg'}`}>
                      {yoy >= 0 ? '+' : ''}{yoy.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="sw-panel" style={{ marginTop: 10 }}>
        <div className="sw-panel-h">Key Ratios — annual</div>
        <div className="sw-panel-body" style={{ padding: 0 }}>
          <table className="sw-tbl">
            <thead>
              <tr>
                <th>Ratio</th>
                <th style={{ textAlign: 'right' }}>FY22</th>
                <th style={{ textAlign: 'right' }}>FY23</th>
                <th style={{ textAlign: 'right' }}>FY24</th>
                <th style={{ textAlign: 'right' }}>FY25</th>
                <th style={{ textAlign: 'right' }}>5y trend</th>
              </tr>
            </thead>
            <tbody>
              {fix.financials.ratios.map((r, i) => (
                <tr key={i}>
                  <td className="ln">{r.label}</td>
                  <td style={{ textAlign: 'right' }} className="num">{r.y2022}</td>
                  <td style={{ textAlign: 'right' }} className="num">{r.y2023}</td>
                  <td style={{ textAlign: 'right' }} className="num">{r.y2024}</td>
                  <td style={{ textAlign: 'right' }} className="num">{r.y2025}</td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{ display: 'inline-block', width: 70 }}>
                      <Spark data={[r.y2022, r.y2023, r.y2024, r.y2025]} color={r.y2025 >= r.y2022 ? 'var(--pos)' : 'var(--neg)'} w={70} h={20} fill={false} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ---------- COMPARABLE ----------
const ComparableTab = ({ fix }) => {
  return (
    <div className="sw-section">
      <div className="sw-panel">
        <div className="sw-panel-h">Comparable Analysis — IDX Banks</div>
        <div className="sw-panel-body" style={{ padding: 0 }}>
          <table className="sw-tbl">
            <thead>
              <tr>
                <th>Ticker</th><th>Name</th>
                <th style={{ textAlign: 'right' }}>Mkt Cap (T)</th>
                <th style={{ textAlign: 'right' }}>P/E</th>
                <th style={{ textAlign: 'right' }}>P/B</th>
                <th style={{ textAlign: 'right' }}>ROE</th>
                <th style={{ textAlign: 'right' }}>NIM</th>
                <th style={{ textAlign: 'right' }}>Div Y</th>
                <th style={{ textAlign: 'right' }}>YTD</th>
              </tr>
            </thead>
            <tbody>
              {fix.peers.map((p, i) => (
                <tr key={i} className={p.sym === 'BBCA' ? 'sel' : ''}>
                  <td><span className="brk-code">{p.sym}</span></td>
                  <td className="ln">{p.name}</td>
                  <td style={{ textAlign: 'right' }} className="num">{p.mcap}</td>
                  <td style={{ textAlign: 'right' }} className="num">{p.pe.toFixed(1)}x</td>
                  <td style={{ textAlign: 'right' }} className="num">{p.pb.toFixed(1)}x</td>
                  <td style={{ textAlign: 'right' }} className="num">{p.roe.toFixed(1)}%</td>
                  <td style={{ textAlign: 'right' }} className="num">{p.nim.toFixed(2)}%</td>
                  <td style={{ textAlign: 'right' }} className="num">{p.divY.toFixed(1)}%</td>
                  <td style={{ textAlign: 'right' }} className={`num ${p.ytd >= 0 ? 'pos' : 'neg'}`}>
                    {p.ytd >= 0 ? '+' : ''}{p.ytd.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="sw-grid-2" style={{ marginTop: 10 }}>
        <div className="sw-panel">
          <div className="sw-panel-h">P/B vs ROE (IDX Banks)</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            <ScatterChart points={fix.peers.map(p => ({ x: p.roe, y: p.pb, label: p.sym, hl: p.sym === 'BBCA' }))}
                          xLabel="ROE %" yLabel="P/B (x)" height={240} />
          </div>
        </div>
        <div className="sw-panel">
          <div className="sw-panel-h">FA / VA Score (composite vs peers)</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            {[
              ['Profitability', 92, 76],
              ['Asset Quality', 96, 72],
              ['Capital',       94, 78],
              ['Funding',       89, 68],
              ['Growth',        78, 71],
              ['Valuation',     56, 64],
            ].map(([l, b, p], i) => (
              <div key={i} className="fa-row">
                <div className="fa-label">{l}</div>
                <div className="fa-track">
                  <div className="fa-fill peer" style={{ width: `${p}%` }}></div>
                  <div className="fa-fill mine" style={{ width: `${b}%` }}></div>
                  <span className="fa-marker mine"  style={{ left: `${b}%` }}>{b}</span>
                  <span className="fa-marker peer" style={{ left: `${p}%` }}>{p}</span>
                </div>
              </div>
            ))}
            <div className="fa-legend">
              <span><i className="mine"></i> BBCA</span>
              <span><i className="peer"></i> Peer median</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- SCATTER ----------
const ScatterChart = ({ points, height = 220, xLabel, yLabel }) => {
  const wrapRef = React.useRef(null);
  const [w, setW] = React.useState(400);
  React.useEffect(() => {
    const ro = new ResizeObserver(entries => {
      for (const e of entries) setW(Math.max(160, e.contentRect.width));
    });
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const xMin = Math.min(...xs) * 0.85, xMax = Math.max(...xs) * 1.1;
  const yMin = Math.min(...ys) * 0.85, yMax = Math.max(...ys) * 1.1;
  const padL = 36, padR = 8, padT = 12, padB = 24;
  const innerW = w - padL - padR, innerH = height - padT - padB;
  const sx = (v) => padL + ((v - xMin) / (xMax - xMin)) * innerW;
  const sy = (v) => padT + (1 - (v - yMin) / (yMax - yMin)) * innerH;
  return (
    <div ref={wrapRef} style={{ width: '100%' }}>
      <svg width={w} height={height} style={{ display: 'block' }}>
        {[0,0.25,0.5,0.75,1].map((p, i) => (
          <line key={`gx${i}`} x1={padL + p*innerW} x2={padL+p*innerW} y1={padT} y2={padT+innerH}
                stroke="var(--border-subtle)" strokeDasharray="2 4" strokeWidth="0.5" />
        ))}
        {[0,0.25,0.5,0.75,1].map((p, i) => (
          <line key={`gy${i}`} x1={padL} x2={padL+innerW} y1={padT + p*innerH} y2={padT+p*innerH}
                stroke="var(--border-subtle)" strokeDasharray="2 4" strokeWidth="0.5" />
        ))}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={p.hl ? 7 : 5}
                    fill={p.hl ? 'var(--brand-steel)' : 'var(--text-tertiary)'}
                    opacity={p.hl ? 1 : 0.7}
                    stroke={p.hl ? '#fff' : 'none'} strokeWidth="1" />
            <text x={sx(p.x) + 9} y={sy(p.y) + 3}
                  fontSize="10.5" fontFamily="var(--font-mono)"
                  fill={p.hl ? 'var(--text-primary)' : 'var(--text-secondary)'}>
              {p.label}
            </text>
          </g>
        ))}
        <text x={padL + innerW / 2} y={height - 6} fill="var(--text-tertiary)" fontSize="10" textAnchor="middle">{xLabel}</text>
        <text x={10} y={padT + innerH/2} fill="var(--text-tertiary)" fontSize="10" textAnchor="middle"
              transform={`rotate(-90 12 ${padT + innerH/2})`}>{yLabel}</text>
      </svg>
    </div>
  );
};

// ---------- OWNERS (KSEI-style) ----------
const OwnersTab = ({ fix }) => {
  let cum = 0;
  return (
    <div className="sw-section">
      <div className="sw-grid-2">
        <div className="sw-panel">
          <div className="sw-panel-h">Holder breakdown <span className="sub-h">KSEI · Mar 2026</span></div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            <div className="holder-bar">
              {fix.holders.map((h, i) => (
                <div key={i} className="holder-seg" style={{ width: `${h.pct}%`, background: h.color }}
                     title={`${h.label} ${h.pct}%`}></div>
              ))}
            </div>
            <div className="holder-list">
              {fix.holders.map((h, i) => (
                <div key={i} className="holder-row">
                  <div className="holder-swatch" style={{ background: h.color }}></div>
                  <div className="holder-label">{h.label}</div>
                  <div className="holder-pct">{h.pct.toFixed(2)}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="sw-panel">
          <div className="sw-panel-h">Domestic vs Foreign trend (12m)</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            <AreaChart
              data={[31.2, 31.8, 32.1, 32.4, 32.6, 32.9, 33.1, 33.0, 33.2, 33.3, 33.4, 33.42]}
              height={180} color="#5B8DEF" />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
              <span>Foreign holding %</span>
              <span><span className="pos">+2.22 pp</span> vs Apr 2025</span>
            </div>
          </div>
        </div>
      </div>

      <div className="sw-panel" style={{ marginTop: 10 }}>
        <div className="sw-panel-h">Top holders (Mar 2026)</div>
        <div className="sw-panel-body" style={{ padding: 0 }}>
          <table className="sw-tbl">
            <thead>
              <tr>
                <th>#</th>
                <th>Holder</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Shares</th>
                <th style={{ textAlign: 'right' }}>% Float</th>
                <th style={{ textAlign: 'right' }}>Δ QoQ</th>
                <th style={{ textAlign: 'right' }}>As of</th>
              </tr>
            </thead>
            <tbody>
              {fix.topHolders.map((h, i) => (
                <tr key={i}>
                  <td className="num">{i+1}</td>
                  <td className="ln">{h.name}</td>
                  <td>{h.type}</td>
                  <td style={{ textAlign: 'right' }} className="num">{h.shares}</td>
                  <td style={{ textAlign: 'right' }} className="num">{h.pct.toFixed(2)}%</td>
                  <td style={{ textAlign: 'right' }} className={`num ${h.changeQ >= 0 ? 'pos' : h.changeQ < 0 ? 'neg' : ''}`}>
                    {h.changeQ === 0 ? '—' : (h.changeQ >= 0 ? '+' : '') + h.changeQ.toFixed(2) + ' pp'}
                  </td>
                  <td style={{ textAlign: 'right', color: 'var(--text-tertiary)' }} className="num">{h.asOf}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ---------- RISK ----------
const RiskTab = ({ fix }) => {
  const r = fix.risk;
  return (
    <div className="sw-section">
      <div className="sw-grid-2">
        <div className="sw-panel">
          <div className="sw-panel-h">Risk metrics</div>
          <div className="sw-panel-body" style={{ padding: 0 }}>
            <div className="sw-kv-grid">
              <div className="sw-kv"><div className="l">Beta (1y)</div><div className="v">{r.beta.toFixed(2)}</div><div className="sub">vs IHSG</div></div>
              <div className="sw-kv"><div className="l">Vol 30d</div><div className="v">{r.vol30}%</div><div className="sub">annualized</div></div>
              <div className="sw-kv"><div className="l">Vol 1y</div><div className="v">{r.vol1y}%</div><div className="sub">annualized</div></div>
              <div className="sw-kv"><div className="l">VaR 95%</div><div className="v neg">{r.var95}%</div><div className="sub">1d parametric</div></div>
              <div className="sw-kv"><div className="l">Sharpe (1y)</div><div className="v">{r.sharpe.toFixed(2)}</div><div className="sub">rf 5.5%</div></div>
              <div className="sw-kv"><div className="l">Drawdown 1y</div><div className="v neg">{r.drawdown1y}%</div><div className="sub">peak-to-trough</div></div>
              <div className="sw-kv"><div className="l">Max DD</div><div className="v neg">{r.drawdownMax}%</div><div className="sub">since 2018</div></div>
              <div className="sw-kv"><div className="l">Liquidity</div><div className="v pos">High</div><div className="sub">ADV Rp 1.6T</div></div>
            </div>
          </div>
        </div>
        <div className="sw-panel">
          <div className="sw-panel-h">Correlations</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            {Object.entries(r.correl).map(([k, v]) => (
              <div key={k} className="fa-row">
                <div className="fa-label">{k.toUpperCase()}</div>
                <div className="fa-track">
                  <div className="fa-fill mine" style={{ width: `${Math.abs(v) * 100}%` }}></div>
                  <span className="fa-marker mine" style={{ left: `${Math.abs(v) * 100}%` }}>{v.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- ESG ----------
const EsgTab = ({ fix }) => {
  const e = fix.esg;
  return (
    <div className="sw-section">
      <div className="sw-grid-2">
        <div className="sw-panel">
          <div className="sw-panel-h">ESG ratings</div>
          <div className="sw-panel-body" style={{ padding: 0 }}>
            <div className="sw-kv-grid">
              <div className="sw-kv"><div className="l">MSCI ESG</div><div className="v" style={{ color: '#1FB877' }}>{e.msci}</div><div className="sub">on AAA scale</div></div>
              <div className="sw-kv"><div className="l">Sustainalytics</div><div className="v">{e.sustainalytics}</div><div className="sub">low risk</div></div>
              <div className="sw-kv"><div className="l">Controversies</div><div className="v pos">{e.controversies}</div><div className="sub">last 24m</div></div>
              <div className="sw-kv"><div className="l">Sustainable finance</div><div className="v">{e.sustainableFinance}%</div><div className="sub">of loan book</div></div>
            </div>
          </div>
        </div>
        <div className="sw-panel">
          <div className="sw-panel-h">Pillar scores</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            {Object.entries(e.pillars).map(([k, v]) => (
              <div key={k} className="fa-row">
                <div className="fa-label">{k === 'e' ? 'Environment' : k === 's' ? 'Social' : 'Governance'}</div>
                <div className="fa-track">
                  <div className="fa-fill mine" style={{ width: `${(v / 10) * 100}%` }}></div>
                  <span className="fa-marker mine" style={{ left: `${(v / 10) * 100}%` }}>{v.toFixed(1)}</span>
                </div>
              </div>
            ))}
            <div className="fa-legend"><span><i className="mine"></i> Score / 10</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- THESIS ----------
const ThesisTab = ({ fix }) => {
  return (
    <div className="sw-section">
      <div className="sw-panel">
        <div className="sw-panel-h">
          AI Thesis · Conviction {fix.thesis.conviction}
          <span className="sub-h">{fix.thesis.lastUpdate}</span>
        </div>
        <div className="sw-panel-body" style={{ padding: 16 }}>
          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-secondary)' }}>{fix.thesis.summary}</p>
        </div>
      </div>

      <div className="sw-grid-2" style={{ marginTop: 10 }}>
        <div className="sw-panel">
          <div className="sw-panel-h" style={{ color: 'var(--pos)' }}>Bull Case</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            <ul className="thesis-list pos">{fix.thesis.bullCase.map((b, i) => <li key={i}>{b}</li>)}</ul>
          </div>
        </div>
        <div className="sw-panel">
          <div className="sw-panel-h" style={{ color: 'var(--neg)' }}>Bear Case</div>
          <div className="sw-panel-body" style={{ padding: 14 }}>
            <ul className="thesis-list neg">{fix.thesis.bearCase.map((b, i) => <li key={i}>{b}</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- MONTE CARLO ----------
const MonteCarloTab = ({ fix }) => {
  const paths = fix.thesis.monteCarloPaths;
  const allVals = paths.flat();
  const yMin = Math.min(...allVals) * 0.97;
  const yMax = Math.max(...allVals) * 1.03;
  const wrapRef = React.useRef(null);
  const [w, setW] = React.useState(800);
  React.useEffect(() => {
    const ro = new ResizeObserver(entries => {
      for (const e of entries) setW(Math.max(320, e.contentRect.width));
    });
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);
  const h = 320;
  const padL = 50, padR = 60, padT = 12, padB = 24;
  const innerW = w - padL - padR, innerH = h - padT - padB;
  const px = (i) => padL + (i / (paths[0].length - 1)) * innerW;
  const py = (v) => padT + (1 - (v - yMin) / (yMax - yMin)) * innerH;

  return (
    <div className="sw-section">
      <div className="sw-panel">
        <div className="sw-panel-h">Monte Carlo simulation · 60 trading days · {paths.length} paths · σ 18.6%</div>
        <div ref={wrapRef} className="sw-panel-body" style={{ padding: 14 }}>
          <svg width={w} height={h} style={{ display: 'block' }}>
            {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
              const v = yMin + (yMax - yMin) * (1 - p);
              const y = padT + p * innerH;
              return (
                <g key={i}>
                  <line x1={padL} x2={padL + innerW} y1={y} y2={y} stroke="var(--border-subtle)" strokeDasharray="2 4" strokeWidth="0.5" />
                  <text x={padL - 6} y={y + 3} fill="var(--text-tertiary)" fontSize="10" fontFamily="var(--font-mono)" textAnchor="end">{fmt.num(v, 0)}</text>
                </g>
              );
            })}
            {paths.map((p, i) => (
              <polyline key={i} fill="none" stroke="var(--brand-steel)" strokeOpacity="0.18" strokeWidth="0.8"
                        points={p.map((v, j) => `${px(j)},${py(v)}`).join(' ')} />
            ))}
            {/* Mean path */}
            {(() => {
              const mean = paths[0].map((_, j) => paths.reduce((a, p) => a + p[j], 0) / paths.length);
              return <polyline fill="none" stroke="#F5B544" strokeWidth="1.6"
                               points={mean.map((v, j) => `${px(j)},${py(v)}`).join(' ')} />;
            })()}
          </svg>
          <div style={{ display: 'flex', gap: 28, marginTop: 10, fontFamily: 'var(--font-mono)', fontSize: 11.5, flexWrap: 'wrap' }}>
            <div><div style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>P5 path end</div><div className="neg">{fmt.num(yMin * 1.01, 0)}</div></div>
            <div><div style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>Mean</div><div>{fmt.num(11240, 0)}</div></div>
            <div><div style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>P95 path end</div><div className="pos">{fmt.num(yMax * 0.99, 0)}</div></div>
            <div><div style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>Prob &gt; PT base</div><div className="pos">68%</div></div>
            <div><div style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>Prob &gt; PT bull</div><div>22%</div></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- THESIS NOTES ----------
const NotesTab = () => {
  return (
    <div className="sw-section">
      <div className="sw-grid-2">
        <div className="sw-panel">
          <div className="sw-panel-h">Investment Thesis <span className="sub-h">Aldi · 2 days ago</span></div>
          <div className="sw-panel-body" style={{ padding: 16 }}>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--text-secondary)' }}>
              Long BBCA on relative quality re-rating. Best-in-class CASA franchise compounds at 14-16% NII with sub-1.1% NPL through cycle. Premium multiple is not the bug — it's the feature: pricing power on funding side translates structurally. Catalysts cluster May-Aug.
            </p>
          </div>
        </div>
        <div className="sw-panel">
          <div className="sw-panel-h">Key Catalysts <span className="sub-h">monitoring 4</span></div>
          <div className="sw-panel-body" style={{ padding: 0 }}>
            <ul className="note-list">
              <li><span className="dot pos"></span><b>Q1 FY26 results</b> — beat consensus by 4-6% (May)</li>
              <li><span className="dot"></span><b>BI rate decision</b> — hold expected, watch dot plot</li>
              <li><span className="dot pos"></span><b>Buyback authorization</b> — board approval mid-July</li>
              <li><span className="dot"></span><b>AGM dividend declaration</b> — base case 60% payout</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="sw-grid-2" style={{ marginTop: 10 }}>
        <div className="sw-panel">
          <div className="sw-panel-h">Risk & Validation Points</div>
          <div className="sw-panel-body" style={{ padding: 16 }}>
            <ul className="note-list">
              <li><span className="dot neg"></span><b>NIM compression</b> — invalidate if NIM &lt; 5.5% for 2 quarters</li>
              <li><span className="dot neg"></span><b>NPL inflection</b> — invalidate if NPL &gt; 1.4% or coverage &lt; 200%</li>
              <li><span className="dot neg"></span><b>Loan growth stall</b> — concern if YoY &lt; 6% for 2 quarters</li>
            </ul>
          </div>
        </div>
        <div className="sw-panel">
          <div className="sw-panel-h">Additional Research <span className="sub-h">3 docs</span></div>
          <div className="sw-panel-body" style={{ padding: 0 }}>
            <ul className="note-list links">
              <li>📄 BBCA Q4 FY25 transcript — annotated</li>
              <li>📄 IDX Banks deep dive — peer benchmarking (Apr 2026)</li>
              <li>📄 KSEI ownership analysis — foreign flow regime</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- MAIN STOCK WORKSPACE ----------
const StockWorkspace = ({ symbol = 'BBCA', selectedSymbol, setSelectedSymbol }) => {
  const t = window.DATA_EXT.TICKER_UNIVERSE[symbol] || window.DATA_EXT.TICKER_UNIVERSE.BBCA;
  const fix = window.DATA_EXT.STOCK_FIXTURES[symbol] || window.DATA_EXT.STOCK_FIXTURES.BBCA;
  const [active, setActive] = React.useState('overview');
  const [tf, setTf] = React.useState('3M');
  const [indicators, setIndicators] = React.useState({ ma: true, bb: false, rsi: false });
  const toggleIndicator = (k) => setIndicators(s => ({ ...s, [k]: !s[k] }));
  const candles = React.useMemo(() => {
    const map = { '1D': 24, '5D': 30, '1M': 22, '3M': 66, '6M': 130, 'YTD': 90, '1Y': 252, '5Y': 260, 'MAX': 260 };
    return buildCandles(map[tf] || 90, t.price * 0.9, 0.018, 0.0008);
  }, [tf, symbol]);

  return (
    <div className="stock-ws">
      <StockHeader t={t} />
      <div className="sw-body">
        <StockLeftRail active={active} setActive={setActive} />
        <div className="sw-main">
          <div className="sw-chart-wrap">
            <ChartToolbar tf={tf} setTf={setTf} indicators={indicators} toggleIndicator={toggleIndicator} />
            <CandleChart
              candles={candles}
              height={380}
              showVolume={true}
              showMA={indicators.ma}
              showBollinger={indicators.bb}
              showRSI={indicators.rsi}
            />
          </div>
          <div className="sw-content">
            {active === 'overview'   && <OverviewTab     t={t} fix={fix} candles={candles} indicators={indicators} />}
            {active === 'transact'   && <TransactionalTab fix={fix} />}
            {active === 'financials' && <FinancialsTab    fix={fix} />}
            {active === 'comparable' && <ComparableTab    fix={fix} />}
            {active === 'owners'     && <OwnersTab        fix={fix} />}
            {active === 'risk'       && <RiskTab          fix={fix} />}
            {active === 'esg'        && <EsgTab           fix={fix} />}
            {active === 'thesis'     && <ThesisTab        fix={fix} />}
            {active === 'monte'      && <MonteCarloTab    fix={fix} />}
            {active === 'notes'      && <NotesTab />}
          </div>
        </div>
      </div>
    </div>
  );
};

window.StockWorkspace = StockWorkspace;
