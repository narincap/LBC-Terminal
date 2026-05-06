// ================================================================
// Industry Lab — focused 3-tier zoom
// Tier 1: All sectors (cards) → Tier 2: sub-industries (rows)
// Tier 3: leaders (full cards) → click opens stock workspace
// ================================================================

const IndustryWorkspace = ({ openTab }) => {
  const fmt = window.fmt;
  const Spark = window.Spark;
  const G = window.DATA_EXT.INDUSTRY_GRAPH;
  const TICKER_UNIVERSE = window.DATA_EXT.TICKER_UNIVERSE;

  const [tier, setTier] = React.useState(1);          // 1 | 2 | 3
  const [activeSector, setActiveSector] = React.useState(null);
  const [activeSubInd, setActiveSubInd] = React.useState(null);

  const sectorColor = (perf) => {
    if (perf >= 3) return 'var(--pos)';
    if (perf >= 1) return '#3FA774';
    if (perf >= 0) return '#5DB89C';
    if (perf >= -1) return '#C46874';
    return 'var(--neg)';
  };

  const goSector = (sec) => { setActiveSector(sec); setActiveSubInd(null); setTier(2); };
  const goSubInd  = (sub) => { setActiveSubInd(sub); setTier(3); };
  const goHome    = () => { setActiveSector(null); setActiveSubInd(null); setTier(1); };

  // Sector mini bars (deterministic per sector id)
  const sparkFor = (id) => {
    const seed = id.charCodeAt(0) + id.charCodeAt(id.length - 1);
    const out = [];
    for (let i = 0; i < 12; i++) out.push(Math.sin(seed + i * 0.7) + Math.cos(seed * 1.3 + i * 0.4));
    return out;
  };

  // Sub-industry data with synthetic perf
  const subIndustries = activeSector ? (G.subIndustries[activeSector.id] || []) : [];
  const enrichedSubs = subIndustries.map((s, i) => ({
    ...s,
    perf: +(activeSector.perf1m + (Math.sin(i * 1.7) * 2.4)).toFixed(2),
    breadth: 0.4 + Math.sin(i * 0.8) * 0.4 + 0.4,
  })).sort((a, b) => b.perf - a.perf);

  return (
    <div className="in-ws">
      {/* Left rail: persistent sector list with quick perf */}
      <div className="in-rail">
        <div className="in-rail-h">Sectors</div>
        <div className="in-rail-list">
          <div className={`in-rail-row ${tier === 1 ? 'active' : ''}`} onClick={goHome}>
            <span className="in-rail-dot" style={{ background: 'var(--brand-steel)' }}></span>
            <span className="in-rail-name">All sectors</span>
            <span className="in-rail-perf" style={{ color: 'var(--text-tertiary)' }}>{G.sectors.length}</span>
          </div>
          {G.sectors.map(s => (
            <div key={s.id}
                 className={`in-rail-row ${activeSector?.id === s.id ? 'active' : ''}`}
                 onClick={() => goSector(s)}>
              <span className="in-rail-dot" style={{ background: sectorColor(s.perf1m) }}></span>
              <span className="in-rail-name">{s.label}</span>
              <span className={`in-rail-perf ${s.perf1m >= 0 ? 'pos' : 'neg'}`}>{s.perf1m >= 0 ? '+' : ''}{s.perf1m.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main */}
      <div className="in-main">
        {/* Breadcrumb */}
        <div className="in-bc">
          <span className={`crumb ${tier === 1 ? 'cur' : ''}`} onClick={goHome}>Industry Lab</span>
          {activeSector && <><span className="sep">›</span><span className={`crumb ${tier === 2 ? 'cur' : ''}`} onClick={() => { setActiveSubInd(null); setTier(2); }}>{activeSector.label}</span></>}
          {activeSubInd && <><span className="sep">›</span><span className="crumb cur">{activeSubInd.label}</span></>}
        </div>

        {/* TIER 1 — All sectors */}
        {tier === 1 && (
          <>
            <div className="in-tier">
              <div>
                <div className="in-tier-title">All sectors · IDX</div>
                <div className="in-tier-sub">10 GICS sectors · 403 listed tickers · click any sector to drill into sub-industries</div>
              </div>
              <div className="in-tier-stats">
                <div className="in-tier-stat"><div className="l">Composite 1m</div><div className="v pos">+2.14%</div></div>
                <div className="in-tier-stat"><div className="l">Best</div><div className="v pos">Materials +4.6%</div></div>
                <div className="in-tier-stat"><div className="l">Worst</div><div className="v neg">Energy −1.8%</div></div>
              </div>
            </div>

            <div className="in-grid">
              {[...G.sectors].sort((a, b) => b.perf1m - a.perf1m).map(s => {
                const spark = sparkFor(s.id);
                return (
                  <div key={s.id} className="in-card" onClick={() => goSector(s)}>
                    <div className="in-card-h">
                      <div>
                        <div className="in-card-name">{s.label}</div>
                        <div className="in-card-meta">{s.nTickers} tickers · {Object.keys(G.subIndustries[s.id] || {}).length || 0} sub-industries</div>
                      </div>
                      <div className={`in-card-perf ${s.perf1m >= 0 ? 'pos' : 'neg'}`}>
                        {s.perf1m >= 0 ? '+' : ''}{s.perf1m.toFixed(1)}<span style={{ fontSize: 10, marginLeft: 2, color: 'var(--text-tertiary)', fontWeight: 500 }}>%</span>
                      </div>
                    </div>
                    <div className="in-card-bar">
                      {spark.map((v, i) => {
                        const norm = (v + 2) / 4;
                        return <span key={i} style={{
                          height: `${20 + norm * 80}%`,
                          background: v >= 0 ? sectorColor(s.perf1m) : 'rgba(240,71,92,0.5)',
                        }} />;
                      })}
                    </div>
                    <div className="in-card-foot">
                      <span>1m</span>
                      <span style={{ color: 'var(--brand-steel)' }}>Drill in ›</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* TIER 2 — Sub-industries within sector */}
        {tier === 2 && activeSector && (
          <>
            <div className="in-tier">
              <div>
                <div className="in-tier-title">{activeSector.label}</div>
                <div className="in-tier-sub">{enrichedSubs.length} sub-industries · {activeSector.nTickers} tickers · ranked by 1m performance</div>
              </div>
              <div className="in-tier-stats">
                <div className="in-tier-stat"><div className="l">Sector 1m</div><div className={`v ${activeSector.perf1m >= 0 ? 'pos' : 'neg'}`}>{activeSector.perf1m >= 0 ? '+' : ''}{activeSector.perf1m.toFixed(1)}%</div></div>
                <div className="in-tier-stat"><div className="l">Breadth</div><div className="v">{Math.round(60 + Math.random() * 30)}% advancing</div></div>
                <div className="in-tier-stat"><div className="l">Foreign flow 5d</div><div className="v pos">+Rp 1.4T</div></div>
              </div>
            </div>

            <div className="in-sub-list">
              {enrichedSubs.map((s, i) => (
                <div key={s.id} className="in-sub-row" onClick={() => goSubInd(s)}>
                  <div className="in-sub-rank">{(i + 1).toString().padStart(2, '0')}</div>
                  <div>
                    <div className="in-sub-name">{s.label}</div>
                    <div className="in-sub-count">{s.size} tickers · breadth {Math.round(s.breadth * 100)}%</div>
                  </div>
                  <div className={`in-sub-perf ${s.perf >= 0 ? 'pos' : 'neg'}`}>
                    {s.perf >= 0 ? '+' : ''}{s.perf.toFixed(1)}%
                  </div>
                  <div className="in-sub-bar">
                    <span style={{
                      left: '50%',
                      width: `${Math.min(50, Math.abs(s.perf) * 5)}%`,
                      [s.perf >= 0 ? 'left' : 'right']: '50%',
                      background: s.perf >= 0 ? 'var(--pos)' : 'var(--neg)',
                    }}></span>
                  </div>
                  <div className="in-sub-leaders">
                    {s.leaders.slice(0, 3).map(l => <span key={l} className="in-sub-leader">{l}</span>)}
                  </div>
                  <div className="in-sub-go">Open ›</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* TIER 3 — Leaders within sub-industry */}
        {tier === 3 && activeSubInd && (
          <>
            <div className="in-tier">
              <div>
                <div className="in-tier-title">{activeSubInd.label}</div>
                <div className="in-tier-sub">{activeSubInd.size} tickers · {activeSubInd.leaders.length} leaders shown · click any to open full workspace</div>
              </div>
              <div className="in-tier-stats">
                <div className="in-tier-stat"><div className="l">Sub-ind 1m</div><div className={`v ${activeSubInd.perf >= 0 ? 'pos' : 'neg'}`}>{activeSubInd.perf >= 0 ? '+' : ''}{activeSubInd.perf.toFixed(1)}%</div></div>
                <div className="in-tier-stat"><div className="l">Avg P/E</div><div className="v">14.6x</div></div>
                <div className="in-tier-stat"><div className="l">Avg ROE</div><div className="v">17.4%</div></div>
              </div>
            </div>

            <div className="in-leaders-grid">
              {activeSubInd.leaders.map(sym => {
                const t = TICKER_UNIVERSE[sym] || {
                  symbol: sym, name: sym, price: 1000 + Math.random() * 5000,
                  chg: (Math.random() - 0.5) * 100, chgp: (Math.random() - 0.5) * 3,
                  pe: 10 + Math.random() * 15, pb: 1 + Math.random() * 4,
                  divYield: Math.random() * 6, mcap: 'Rp ' + Math.round(50 + Math.random() * 800) + ' T',
                };
                return (
                  <div key={sym} className="in-leader-card" onClick={() => openTab && openTab({ kind: 'stock', symbol: sym, title: `${sym} · ${t.name}` })}>
                    <div className="in-leader-h">
                      <div>
                        <div className="in-leader-sym">{sym}</div>
                        <div className="in-leader-name">{t.name}</div>
                      </div>
                      <div className="in-leader-px">
                        <div className="p">{fmt.num(t.price, 0)}</div>
                        <div className={`c ${t.chgp >= 0 ? 'pos' : 'neg'}`}>{t.chgp >= 0 ? '+' : ''}{t.chgp.toFixed(2)}%</div>
                      </div>
                    </div>
                    <div className="in-leader-stats">
                      <div><div className="l">Mcap</div><div className="v">{t.mcap}</div></div>
                      <div><div className="l">P/E</div><div className="v">{t.pe?.toFixed?.(1) || '—'}</div></div>
                      <div><div className="l">P/B</div><div className="v">{t.pb?.toFixed?.(1) || '—'}</div></div>
                      <div><div className="l">Div Y</div><div className="v">{t.divYield?.toFixed?.(1) || '—'}%</div></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

window.IndustryWorkspace = IndustryWorkspace;
