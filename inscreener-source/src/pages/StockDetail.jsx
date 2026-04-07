import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RefreshCw, ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { getQuoteSummary, fmt, fmtCompact, fmtPct, fmtRatio } from '../api/yahoo';
import styles from './StockDetail.module.css';

/* ── Sub-components ── */
function KpiCard({ label, value, sub, highlight }) {
  return (
    <div className={`${styles.kpiCard} ${highlight ? styles.kpiHighlight : ''}`}>
      <div className={styles.kpiLabel}>{label}</div>
      <div className={styles.kpiValue}>{value}</div>
      {sub && <div className={styles.kpiSub}>{sub}</div>}
    </div>
  );
}

function InfoRow({ label, value, color }) {
  return (
    <div className={styles.infoRow}>
      <span className={styles.infoKey}>{label}</span>
      <span className={`${styles.infoVal} mono`} style={color ? { color } : undefined}>{value}</span>
    </div>
  );
}

function RangeBar({ low, high, current }) {
  if (!low || !high || !current) return null;
  const pct = Math.max(2, Math.min(98, ((current - low) / (high - low)) * 100));
  return (
    <div className={styles.rangeWrap}>
      <div className={styles.rangeLabels}>
        <div><div className={styles.rLabel}>52W Low</div><div className={`${styles.rVal} mono`}>₹{fmt(low)}</div></div>
        <div style={{ textAlign: 'center' }}><div className={styles.rLabel}>Current</div><div className={`${styles.rVal} mono`}>₹{fmt(current)}</div></div>
        <div style={{ textAlign: 'right' }}><div className={styles.rLabel}>52W High</div><div className={`${styles.rVal} mono`}>₹{fmt(high)}</div></div>
      </div>
      <div className={styles.rangeTrack}>
        <div className={styles.rangeFill} />
        <div className={styles.rangeDot} style={{ left: `${pct}%` }} />
      </div>
      <div className={styles.rLabel} style={{ textAlign: 'center', marginTop: '0.4rem' }}>
        {pct.toFixed(1)}% from 52W low
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return <h3 className={`${styles.sectionTitle} syne`}>{children}</h3>;
}

/* ── Skeleton loading ── */
function SkeletonCard() {
  return (
    <div className={styles.page}>
      <div className={styles.skHeader}>
        <div className={`skeleton ${styles.skLine}`} style={{ width: 220, height: 32 }} />
        <div className={`skeleton ${styles.skLine}`} style={{ width: 140, height: 20, marginTop: 8 }} />
      </div>
      <div className={styles.kpiGrid} style={{ marginTop: '2rem' }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className={`skeleton ${styles.kpiCard}`} style={{ height: 90 }} />
        ))}
      </div>
    </div>
  );
}

/* ── MAIN ── */
export default function StockDetail() {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = await getQuoteSummary(decodeURIComponent(symbol));
      setData(q);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message || 'Failed to load stock data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [symbol]);

  if (loading) return <SkeletonCard />;
  if (error) return (
    <div className={styles.page}>
      <div className={styles.errorBox}>
        <div className={styles.errorIcon}>⚠️</div>
        <div className={styles.errorTitle}>Could not load stock data</div>
        <div className={styles.errorSub}>{error}</div>
        <button className={styles.retryBtn} onClick={load}>Try Again</button>
      </div>
    </div>
  );
  if (!data) return null;

  const p = data.price || {};
  const sd = data.summaryDetail || {};
  const ks = data.defaultKeyStatistics || {};
  const fd = data.financialData || {};
  const ap = data.assetProfile || {};

  const price = p.regularMarketPrice?.raw;
  const change = p.regularMarketChange?.raw;
  const changePct = p.regularMarketChangePercent?.raw;
  const prevClose = p.regularMarketPreviousClose?.raw;
  const open = p.regularMarketOpen?.raw;
  const dayHigh = p.regularMarketDayHigh?.raw;
  const dayLow = p.regularMarketDayLow?.raw;
  const volume = p.regularMarketVolume?.raw;
  const mktCap = p.marketCap?.raw;
  const name = p.longName || p.shortName || symbol;
  const exch = p.exchangeName || (symbol.includes('.NS') ? 'NSE' : 'BSE');
  const nseSymbol = symbol.replace(/\.(NS|BO)$/, '');
  const isUp = changePct >= 0;
  const TrendIcon = isUp ? TrendingUp : (changePct === 0 ? Minus : TrendingDown);

  const w52Low  = sd.fiftyTwoWeekLow?.raw;
  const w52High = sd.fiftyTwoWeekHigh?.raw;
  const pe  = sd.trailingPE?.raw;
  const fpe = sd.forwardPE?.raw;
  const pb  = ks.priceToBook?.raw;
  const eps = ks.trailingEps?.raw;
  const divYield = sd.dividendYield?.raw;
  const beta = ks.beta?.raw;
  const roe  = fd.returnOnEquity?.raw;
  const debtEq = fd.debtToEquity?.raw;
  const currRatio = fd.currentRatio?.raw;
  const profitM = fd.profitMargins?.raw;
  const grossM  = fd.grossMargins?.raw;
  const ebitdaM = fd.ebitdaMargins?.raw;
  const revenueGrowth = fd.revenueGrowth?.raw;
  const earningsGrowth = fd.earningsGrowth?.raw;
  const freeCashflow = fd.freeCashflow?.raw;
  const totalCash = fd.totalCash?.raw;
  const totalDebt = fd.totalDebt?.raw;
  const bookVal = ks.bookValue?.raw;
  const avgVol = sd.averageVolume?.raw;
  const fwdEps = ks.forwardEps?.raw;
  const peg = ks.pegRatio?.raw;

  return (
    <div className={styles.page}>
      {/* ── TOP CARD ── */}
      <div className={`${styles.topCard} animate-fadeUp`}>
        <div className={styles.stockMeta}>
          <div className={styles.stockName}>{name}</div>
          <div className={styles.stockTags}>
            <span className={`${styles.sym} mono`}>{nseSymbol}</span>
            <span className={styles.exchBadge}>{exch}</span>
            {ap.sector && <span className={styles.sectorBadge}>{ap.sector}</span>}
            {ap.industry && <span className={styles.industryBadge}>{ap.industry}</span>}
          </div>
        </div>

        <div className={styles.priceBlock}>
          <div className={`${styles.priceMain} mono ${isUp ? 'up' : 'down'}`}>₹{fmt(price)}</div>
          <div className={`${styles.priceChange} ${isUp ? 'up' : 'down'}`}>
            <TrendIcon size={16} strokeWidth={2.5} />
            <span className="mono">₹{fmt(Math.abs(change))} ({Math.abs(changePct * 100).toFixed(2)}%)</span>
          </div>
          <div className={styles.prevClose}>Prev close: <span className="mono">₹{fmt(prevClose)}</span></div>
          <div className={styles.topActions}>
            <button className={styles.refreshBtn} onClick={load}>
              <RefreshCw size={13} /> Refresh
            </button>
            {lastUpdated && (
              <span className={styles.updatedAt}>
                Updated {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── KPI ROW ── */}
      <div className={styles.kpiGrid}>
        <KpiCard label="Market Cap"   value={fmtCompact(mktCap)} highlight />
        <KpiCard label="P/E (TTM)"    value={fmtRatio(pe)} sub={`Fwd P/E: ${fmtRatio(fpe)}`} />
        <KpiCard label="P/B Ratio"    value={fmtRatio(pb)} />
        <KpiCard label="EPS (TTM)"    value={eps != null ? `₹${fmt(eps)}` : '—'} sub={`Fwd EPS: ₹${fmt(fwdEps)}`} />
        <KpiCard label="Div Yield"    value={divYield != null ? fmtPct(divYield * 100, true) : '—'} />
        <KpiCard label="Beta"         value={fmtRatio(beta)} />
      </div>

      {/* ── 52W RANGE ── */}
      <div className={styles.card}>
        <RangeBar low={w52Low} high={w52High} current={price} />
      </div>

      {/* ── TODAY ── */}
      <div className={styles.card}>
        <SectionTitle>Today's Trading</SectionTitle>
        <div className={styles.infoGrid}>
          <InfoRow label="Open"         value={open ? `₹${fmt(open)}` : '—'} />
          <InfoRow label="Day High"     value={dayHigh ? `₹${fmt(dayHigh)}` : '—'} color="var(--green)" />
          <InfoRow label="Day Low"      value={dayLow ? `₹${fmt(dayLow)}` : '—'} color="var(--red)" />
          <InfoRow label="Prev Close"   value={prevClose ? `₹${fmt(prevClose)}` : '—'} />
          <InfoRow label="Volume"       value={volume ? Number(volume).toLocaleString('en-IN') : '—'} />
          <InfoRow label="Avg Volume"   value={avgVol ? Number(avgVol).toLocaleString('en-IN') : '—'} />
        </div>
      </div>

      {/* ── VALUATION ── */}
      <div className={styles.card}>
        <SectionTitle>Valuation Ratios</SectionTitle>
        <div className={styles.infoGrid}>
          <InfoRow label="P/E (TTM)"      value={fmtRatio(pe)} />
          <InfoRow label="Forward P/E"    value={fmtRatio(fpe)} />
          <InfoRow label="PEG Ratio"      value={fmtRatio(peg)} />
          <InfoRow label="Price / Book"   value={fmtRatio(pb)} />
          <InfoRow label="EPS (TTM)"      value={eps != null ? `₹${fmt(eps)}` : '—'} />
          <InfoRow label="Fwd EPS"        value={fwdEps != null ? `₹${fmt(fwdEps)}` : '—'} />
          <InfoRow label="Book Value/Sh"  value={bookVal != null ? `₹${fmt(bookVal)}` : '—'} />
          <InfoRow label="Div Yield"      value={divYield != null ? fmtPct(divYield * 100, true) : '—'} />
        </div>
      </div>

      {/* ── PROFITABILITY ── */}
      <div className={styles.card}>
        <SectionTitle>Profitability &amp; Margins</SectionTitle>
        <div className={styles.infoGrid}>
          <InfoRow label="ROE"            value={roe != null ? fmtPct(roe) : '—'} />
          <InfoRow label="Profit Margin"  value={profitM != null ? fmtPct(profitM) : '—'} />
          <InfoRow label="Gross Margin"   value={grossM != null ? fmtPct(grossM) : '—'} />
          <InfoRow label="EBITDA Margin"  value={ebitdaM != null ? fmtPct(ebitdaM) : '—'} />
          <InfoRow label="Rev Growth YoY" value={revenueGrowth != null ? fmtPct(revenueGrowth) : '—'} />
          <InfoRow label="Earnings Growth" value={earningsGrowth != null ? fmtPct(earningsGrowth) : '—'} />
        </div>
      </div>

      {/* ── FINANCIAL HEALTH ── */}
      <div className={styles.card}>
        <SectionTitle>Financial Health</SectionTitle>
        <div className={styles.infoGrid}>
          <InfoRow label="Total Cash"     value={fmtCompact(totalCash)} />
          <InfoRow label="Total Debt"     value={fmtCompact(totalDebt)} />
          <InfoRow label="Free Cash Flow" value={fmtCompact(freeCashflow)} />
          <InfoRow label="Debt / Equity"  value={debtEq != null ? fmtRatio(debtEq) : '—'} />
          <InfoRow label="Current Ratio"  value={currRatio != null ? fmtRatio(currRatio) : '—'} />
          <InfoRow label="Beta (risk)"    value={fmtRatio(beta)} />
        </div>
      </div>

      {/* ── ABOUT ── */}
      {ap.longBusinessSummary && (
        <div className={styles.card}>
          <SectionTitle>About {name}</SectionTitle>
          <p className={styles.about}>{ap.longBusinessSummary}</p>
          {ap.website && (
            <a href={ap.website} target="_blank" rel="noopener noreferrer" className={styles.websiteLink}>
              <ExternalLink size={13} /> {ap.website}
            </a>
          )}
          <div className={styles.companyGrid}>
            {ap.fullTimeEmployees && <InfoRow label="Employees" value={Number(ap.fullTimeEmployees).toLocaleString('en-IN')} />}
            {ap.country && <InfoRow label="Country" value={ap.country} />}
            {ap.city && <InfoRow label="HQ" value={`${ap.city}${ap.state ? ', ' + ap.state : ''}`} />}
          </div>
        </div>
      )}

      <div className={styles.disclaimer}>
        Data sourced via Yahoo Finance · For informational purposes only · Not financial advice
      </div>
    </div>
  );
}
