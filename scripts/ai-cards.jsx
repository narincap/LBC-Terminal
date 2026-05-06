// ================================================================
// Daily Brief — top strip on Markets workspace
// ----------------------------------------------------------------
// Renamed from "AI Brief" because nothing in the product should
// announce itself as AI-generated. This is just today's market
// brief, structured editorially.
//
// Asymmetric layout: 1 hero card (2 columns) + 2 supporting cards
// (1 column each). Senior-designer move — symmetric 3-up grids
// are the AI-template default.
// ================================================================

const DailyBriefStrip = () => {
  const B = window.DATA_EXT.AI_BRIEF;

  // Hero is the local market — Indonesia. Two supporting cards are
  // global macro mix and US session close.
  const hero = { id: 'id',     region: 'Jakarta',     dateline: 'IHSG · 14:58 WIB',     data: B.id,     sources: 47 };
  const supp = [
    { id: 'us',     region: 'New York',  dateline: '04:00 WIB · pre-market',  data: B.us,     sources: 31 },
    { id: 'global', region: 'Global',    dateline: 'Macro mix · 14:32 WIB',   data: B.global, sources: 62 },
  ];

  const sentimentWord = (s) => {
    if (s.bull >= 0.50) return { word: 'Bullish',    tone: 'pos' };
    if (s.bear >= 0.40) return { word: 'Bearish',    tone: 'neg' };
    if (Math.abs(s.bull - s.bear) < 0.10) return { word: 'Mixed', tone: 'flat' };
    return s.bull > s.bear
      ? { word: 'Constructive', tone: 'pos' }
      : { word: 'Cautious',     tone: 'neg' };
  };

  const Card = ({ entry, hero }) => {
    const sent = sentimentWord(entry.data.sentiment);
    // Net sentiment on a -100..+100 scale, where 0 is neutral.
    const net  = Math.round((entry.data.sentiment.bull - entry.data.sentiment.bear) * 100);
    const tickPct = ((net + 100) / 200) * 100;

    return (
      <article className={`db-card ${hero ? 'db-card--hero' : ''}`}>
        <header className="db-card__head">
          <div className="db-card__region">{entry.region}</div>
          <time className="db-card__dateline">{entry.dateline}</time>
        </header>

        <h2 className="db-card__headline">{entry.data.headline}</h2>

        {hero && (
          <p className="db-card__lede">{entry.data.body}</p>
        )}

        <ul className="db-card__points">
          {entry.data.bullets.slice(0, hero ? 4 : 3).map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>

        <footer className="db-card__foot">
          <div className="db-card__sent">
            <span className={`db-card__sent-word db-card__sent-word--${sent.tone}`}>
              {sent.word}
            </span>
            <span className="db-card__sent-track">
              <span
                className="db-card__sent-tick"
                style={{ left: `${tickPct}%` }}
                aria-hidden="true"
              ></span>
            </span>
            <span className="db-card__sent-net">
              {net >= 0 ? '+' : ''}{net}
            </span>
          </div>
          <div className="db-card__source">
            Compiled from {entry.sources} sources
          </div>
        </footer>
      </article>
    );
  };

  return (
    <section className="db-strip" aria-label="Today's Brief">
      <div className="db-strip__rule" aria-hidden="true">
        <span className="db-strip__title">Today’s Brief</span>
        <span className="db-strip__line"></span>
        <span className="db-strip__date">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </span>
      </div>
      <div className="db-strip__grid">
        <Card entry={hero} hero={true} />
        <div className="db-strip__supp">
          {supp.map(e => <Card key={e.id} entry={e} hero={false} />)}
        </div>
      </div>
    </section>
  );
};

// Keep the old name as an alias so existing imports don't break.
window.DailyBriefStrip = DailyBriefStrip;
window.AIBriefStrip    = DailyBriefStrip;
