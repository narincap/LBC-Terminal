// ================================================================
// Scanners Workspace — list of scanners + matching tickers,
// each row inline-expands to a 3-tab drawer.
// ================================================================

const ScannersWorkspace = ({ selectedSymbol, setSelectedSymbol, openTab }) => {
  const SCANNERS = window.DATA_EXT.SCANNERS;
  const TICKERS = window.DATA_EXT.SCANNER_TICKERS;
  const [activeScanner, setActiveScanner] = React.useState('best80');
  const [expanded, setExpanded] = React.useState(null);
  const [drawerTab, setDrawerTab] = React.useState('one-pager');
  const [search, setSearch] = React.useState('');

  const scanner = SCANNERS.find(s => s.id === activeScanner);
  const rows = (TICKERS[activeScanner] || []).filter(r =>
    !search || r.sym.toLowerCase().includes(search.toLowerCase()) || r.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="sc-ws">
      {/* Left rail: scanner list */}
      <div className="sc-rail">
        <div className="sc-rail-h">
          <span>Scanners</span>
          <span className="count">{SCANNERS.length}</span>
        </div>
        <div className="sc-rail-search">
          <input placeholder="Filter scanners…" />
        </div>
        <div className="sc-rail-list">
          {SCANNERS.map(s => (
            <div key={s.id}
                 className={`sc-rail-item ${activeScanner === s.id ? 'active' : ''}`}
                 onClick={() => { setActiveScanner(s.id); setExpanded(null); }}>
              <div className="sc-rail-name">
                <span>{s.name}</span>
                <span className="sc-rail-cad">{s.cadence}</span>
              </div>
              <div className="sc-rail-desc">{s.description}</div>
              <div className="sc-rail-foot">
                <span><b>{s.nMatches}</b> matches</span>
                <span className="dot-sep">·</span>
                <span>conv {s.avgConv}</span>
                <span className="dot-sep">·</span>
                <span className="pos">+{s.medRet1m.toFixed(1)}% 1m</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main: scanner header + table */}
      <div className="sc-main">
        <div className="sc-head">
          <div>
            <div className="sc-head-name">{scanner.name}</div>
            <div className="sc-head-desc">{scanner.description}</div>
          </div>
          <div className="sc-head-stats">
            <div className="sc-hs"><div className="l">Universe</div><div className="v">{scanner.universe}</div></div>
            <div className="sc-hs"><div className="l">Run cadence</div><div className="v">{scanner.cadence}</div></div>
            <div className="sc-hs"><div className="l">Last run</div><div className="v">{scanner.runAt}</div></div>
            <div className="sc-hs"><div className="l">Matches</div><div className="v">{scanner.nMatches}</div></div>
            <div className="sc-hs"><div className="l">Avg conv</div><div className="v">{scanner.avgConv}</div></div>
            <div className="sc-hs"><div className="l">Med 1m return</div><div className="v pos">+{scanner.medRet1m.toFixed(1)}%</div></div>
          </div>
          <div className="sc-head-actions">
            <input className="sc-search" placeholder="Filter symbols / names…" value={search} onChange={e => setSearch(e.target.value)} />
            <button className="sc-btn">Export CSV</button>
            <button className="sc-btn primary">+ Save as alert</button>
          </div>
        </div>

        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead>
              <tr>
                <th style={{ width: 28 }}></th>
                <th>Symbol</th>
                <th>Name</th>
                <th style={{ textAlign: 'right' }}>Conv</th>
                <th style={{ textAlign: 'right' }}>1W</th>
                <th style={{ textAlign: 'right' }}>1M</th>
                <th style={{ textAlign: 'right' }}>3M</th>
                <th style={{ textAlign: 'right' }}>6M</th>
                <th style={{ textAlign: 'right' }}>1Y</th>
                <th>Catalyst</th>
                <th style={{ width: 80 }}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const isExp = expanded === r.sym;
                return (
                  <React.Fragment key={r.sym}>
                    <tr className={`sc-row ${isExp ? 'exp' : ''}`} onClick={() => { setExpanded(isExp ? null : r.sym); }}>
                      <td><span className={`sc-caret ${isExp ? 'open' : ''}`}>▸</span></td>
                      <td><span className="brk-code">{r.sym}</span></td>
                      <td className="ln">{r.name}</td>
                      <td style={{ textAlign: 'right' }}>
                        <span className="sc-conv">
                          <span className="sc-conv-bar"><span style={{ width: `${r.conv}%` }}></span></span>
                          <span className="sc-conv-num">{r.conv}</span>
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }} className={`num ${r.r1w >= 0 ? 'pos' : 'neg'}`}>{r.r1w >= 0 ? '+' : ''}{r.r1w.toFixed(1)}%</td>
                      <td style={{ textAlign: 'right' }} className={`num ${r.r1m >= 0 ? 'pos' : 'neg'}`}>{r.r1m >= 0 ? '+' : ''}{r.r1m.toFixed(1)}%</td>
                      <td style={{ textAlign: 'right' }} className={`num ${r.r3m >= 0 ? 'pos' : 'neg'}`}>{r.r3m >= 0 ? '+' : ''}{r.r3m.toFixed(1)}%</td>
                      <td style={{ textAlign: 'right' }} className={`num ${r.r6m >= 0 ? 'pos' : 'neg'}`}>{r.r6m >= 0 ? '+' : ''}{r.r6m.toFixed(1)}%</td>
                      <td style={{ textAlign: 'right' }} className={`num ${r.r252 >= 0 ? 'pos' : 'neg'}`}>{r.r252 >= 0 ? '+' : ''}{r.r252.toFixed(1)}%</td>
                      <td className="sc-cat">{r.catalyst}</td>
                      <td className="sc-go" onClick={(e) => { e.stopPropagation(); openTab && openTab({ kind: 'stock', symbol: r.sym, title: `${r.sym} · ${r.name}` }); }}>
                        Open ›
                      </td>
                    </tr>
                    {isExp && (
                      <tr className="sc-drawer-row">
                        <td colSpan={11} style={{ padding: 0 }}>
                          <ScannerDrawer
                            row={r}
                            tab={drawerTab}
                            setTab={setDrawerTab}
                            openTab={openTab}
                          />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Drawer with 3 tabs: One-pager, News, Events
const ScannerDrawer = ({ row, tab, setTab, openTab }) => {
  const candles = React.useMemo(() => buildCandles(60, 5000 + Math.random()*8000, 0.022), [row.sym]);
  return (
    <div className="sc-drawer">
      <div className="sc-drawer-tabs">
        {['one-pager','news','events','financials'].map(k => (
          <div key={k} className={`sc-drawer-tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>
            {k === 'one-pager' && 'One-pager'}
            {k === 'news' && 'News'}
            {k === 'events' && 'Events'}
            {k === 'financials' && 'Financials'}
          </div>
        ))}
        <div className="sc-drawer-spacer"></div>
        <button className="sc-btn primary" onClick={() => openTab && openTab({ kind: 'stock', symbol: row.sym, title: `${row.sym} · ${row.name}` })}>
          Open full workspace ›
        </button>
      </div>
      <div className="sc-drawer-body">
        {tab === 'one-pager' && (
          <div className="sc-onepager">
            <div className="sc-op-chart">
              <div className="sc-op-h">Price · 60d</div>
              <CandleChart candles={candles} height={220} showVolume={true} showMA={true} bottomPad={18} topPad={12} rightPad={50} />
            </div>
            <div className="sc-op-stats">
              <div className="sc-op-h">Why it matched</div>
              <div className="sc-op-catalyst">{row.catalyst}</div>
              <div className="sc-op-grid">
                <div><div className="l">Conviction</div><div className="v">{row.conv}</div></div>
                <div><div className="l">1m return</div><div className={`v ${row.r1m >= 0 ? 'pos' : 'neg'}`}>{row.r1m >= 0 ? '+' : ''}{row.r1m.toFixed(1)}%</div></div>
                <div><div className="l">3m return</div><div className={`v ${row.r3m >= 0 ? 'pos' : 'neg'}`}>{row.r3m >= 0 ? '+' : ''}{row.r3m.toFixed(1)}%</div></div>
                <div><div className="l">6m return</div><div className={`v ${row.r6m >= 0 ? 'pos' : 'neg'}`}>{row.r6m >= 0 ? '+' : ''}{row.r6m.toFixed(1)}%</div></div>
                <div><div className="l">1y return</div><div className={`v ${row.r252 >= 0 ? 'pos' : 'neg'}`}>{row.r252 >= 0 ? '+' : ''}{row.r252.toFixed(1)}%</div></div>
                <div><div className="l">Vol 30d</div><div className="v">18.4%</div></div>
              </div>
              <div className="sc-op-h" style={{ marginTop: 14 }}>AI summary</div>
              <p className="sc-op-summary">
                {row.sym} screens on {row.catalyst.split('+')[0].trim().toLowerCase()}.
                {' '}Recent price action ({row.r1m >= 0 ? 'up' : 'down'} {Math.abs(row.r1m).toFixed(1)}% over 1m) is consistent with the thesis;
                {' '}momentum ({row.r3m >= 0 ? '+' : ''}{row.r3m.toFixed(1)}% 3m) confirms participation. Conviction {row.conv}/100 weights fundamental, technical, and flow signals equally.
              </p>
            </div>
          </div>
        )}
        {tab === 'news' && (
          <div className="sc-news">
            {[
              { time: '14:32', src: 'Bisnis.com', title: `${row.sym} prepares for catalyst — analysts see 12-18% upside on base case`, sent: 'pos' },
              { time: '11:08', src: 'Reuters',    title: `Indonesia banking sector outlook positive — ${row.sym} cited as top pick on capital strength`, sent: 'pos' },
              { time: '09:12', src: 'CNBC Indo',  title: `Foreign investors net buyers — ${row.sym} sees Rp 184B inflow yesterday`, sent: 'pos' },
              { time: 'Yesterday', src: 'Kontan', title: `Q1 results preview: consensus expects EPS Rp 444 (+12.4% YoY)`, sent: 'neutral' },
              { time: '2d ago',   src: 'Bloomberg', title: `Sector rotation favoring quality — ${row.sym} P/B premium widens vs peers`, sent: 'neutral' },
              { time: '3d ago',   src: 'Investor Daily', title: `Mid-cycle review: Indonesia bank earnings revisions inflecting positive`, sent: 'pos' },
            ].map((n, i) => (
              <div key={i} className="sc-news-item">
                <span className="sc-news-time">{n.time}</span>
                <span className="sc-news-src">{n.src}</span>
                <span className={`sc-news-sent ${n.sent}`}>{n.sent === 'pos' ? '▲' : n.sent === 'neg' ? '▼' : '◆'}</span>
                <span className="sc-news-title">{n.title}</span>
              </div>
            ))}
          </div>
        )}
        {tab === 'events' && (
          <div className="sc-events">
            {[
              { date: 'May 14',  type: 'earnings', title: 'Q1 FY26 Earnings Release',     impact: 'high', desc: 'Pre-market — guidance update expected' },
              { date: 'May 22',  type: 'rate',     title: 'BI Rate Decision',              impact: 'med',  desc: 'BI 7-day RR — consensus hold at 6.00%' },
              { date: 'Jun 18',  type: 'corp',     title: 'AGM — Dividend declaration',    impact: 'med',  desc: 'Base case 60% payout = Rp 266 / share' },
              { date: 'Jun 25',  type: 'macro',    title: 'May CPI + PMI release',         impact: 'low',  desc: 'Inflation forecast 2.4-2.6%' },
              { date: 'Jul 14',  type: 'earnings', title: 'Q2 FY26 Earnings Preview',      impact: 'high', desc: 'Watch NIM trajectory + loan growth FY guide' },
            ].map((e, i) => (
              <div key={i} className="sc-event-item">
                <div className="sc-event-date">{e.date}</div>
                <div className={`sc-event-type t-${e.type}`}>{e.type}</div>
                <div className="sc-event-body">
                  <div className="sc-event-title">{e.title}</div>
                  <div className="sc-event-desc">{e.desc}</div>
                </div>
                <span className={`imp imp-${e.impact}`}>{e.impact}</span>
              </div>
            ))}
          </div>
        )}
        {tab === 'financials' && (
          <div className="sc-financials">
            <table className="sw-tbl" style={{ fontSize: 11 }}>
              <thead><tr><th>Line item</th><th style={{ textAlign: 'right' }}>FY23</th><th style={{ textAlign: 'right' }}>FY24</th><th style={{ textAlign: 'right' }}>FY25</th><th style={{ textAlign: 'right' }}>YoY</th><th style={{ textAlign: 'right' }}>5y</th></tr></thead>
              <tbody>
                {[
                  ['Revenue',          85564, 98140, 110317],
                  ['Operating Income', 50703, 59332, 68456],
                  ['Net Income',       40642, 47812, 54784],
                  ['EPS (IDR)',        330,   388,   444],
                  ['Book Value',       2480,  2784,  3142],
                  ['Cash Flow / Op',   42186, 49284, 56428],
                ].map((r, i) => {
                  const yoy = ((r[3] - r[2]) / r[2]) * 100;
                  return (
                    <tr key={i}>
                      <td className="ln">{r[0]}</td>
                      <td style={{ textAlign: 'right' }} className="num">{fmt.num(r[1], 0)}</td>
                      <td style={{ textAlign: 'right' }} className="num">{fmt.num(r[2], 0)}</td>
                      <td style={{ textAlign: 'right' }} className="num">{fmt.num(r[3], 0)}</td>
                      <td style={{ textAlign: 'right' }} className={`num ${yoy >= 0 ? 'pos' : 'neg'}`}>{yoy >= 0 ? '+' : ''}{yoy.toFixed(1)}%</td>
                      <td style={{ textAlign: 'right' }}>
                        <Spark data={[r[1]*0.85, r[1], r[2], r[3], r[3]*1.08]} color={yoy >= 0 ? 'var(--pos)' : 'var(--neg)'} w={70} h={20} fill={false} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

window.ScannersWorkspace = ScannersWorkspace;
