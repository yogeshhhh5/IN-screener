import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, BarChart2, Zap, Shield, Globe } from 'lucide-react';
import { POPULAR_SYMBOLS, getBatchPrices, fmt } from '../api/yahoo';
import styles from './Home.module.css';

function StockChip({ stock, priceData }) {
  const navigate = useNavigate();
  const d = priceData?.[stock.symbol];
  const isUp = d ? d.changePct >= 0 : null;

  return (
    <button
      className={styles.chip}
      onClick={() => navigate(`/stock/${encodeURIComponent(stock.symbol)}`)}
    >
      <div className={styles.chipTop}>
        <span className={`${styles.chipSym} mono`}>{stock.symbol.replace(/\.(NS|BO)$/, '')}</span>
        <span className={styles.chipExch}>{stock.exchange}</span>
      </div>
      <div className={styles.chipName}>{stock.name}</div>
      <div className={styles.chipBottom}>
        {d ? (
          <>
            <span className={`${styles.chipPrice} mono`}>₹{fmt(d.price)}</span>
            <span className={`${styles.chipChange} mono ${isUp ? 'up' : 'down'}`}>
              {isUp ? '▲' : '▼'} {Math.abs(d.changePct).toFixed(2)}%
            </span>
          </>
        ) : (
          <span className={`${styles.chipLoading} skeleton`} />
        )}
      </div>
    </button>
  );
}

const FEATURES = [
  { icon: <Zap size={22} />, title: 'Real-Time Data', desc: 'Live prices and quotes from NSE & BSE via Yahoo Finance.' },
  { icon: <BarChart2 size={22} />, title: 'Deep Fundamentals', desc: 'P/E, ROE, D/E, margins, growth — all the ratios that matter.' },
  { icon: <Globe size={22} />, title: 'Full Market Coverage', desc: 'Every stock listed on NSE or BSE. Search anything, find everything.' },
  { icon: <Shield size={22} />, title: 'No Noise', desc: 'Clean, fast, and distraction-free. Built for serious investors.' },
];

export default function Home() {
  const [prices, setPrices] = useState({});

  useEffect(() => {
    const symbols = POPULAR_SYMBOLS.map(s => s.symbol);
    getBatchPrices(symbols).then(setPrices).catch(() => {});
  }, []);

  return (
    <div className={styles.page}>
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>
          <TrendingUp size={14} />
          <span>NSE &amp; BSE · Live Data</span>
        </div>
        <h1 className={`${styles.heroTitle} syne`}>
          India's Sharpest<br />
          <span className={styles.heroAccent}>Stock Screener</span>
        </h1>
        <p className={styles.heroSub}>
          Search any listed stock. Get real-time prices, financials,
          key ratios, and deep fundamentals — all in one place.
        </p>
        <div className={styles.heroHint}>
          <span>↑</span> Use the search bar to find any NSE or BSE stock
        </div>
      </section>

      {/* POPULAR */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={`${styles.sectionTitle} syne`}>Popular Stocks</h2>
          <span className={styles.sectionSub}>Click any stock to explore</span>
        </div>
        <div className={styles.chipGrid}>
          {POPULAR_SYMBOLS.map(s => (
            <StockChip key={s.symbol} stock={s} priceData={prices} />
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className={styles.section}>
        <h2 className={`${styles.sectionTitle} syne`} style={{ marginBottom: '1.2rem' }}>Why INscreener?</h2>
        <div className={styles.featGrid}>
          {FEATURES.map(f => (
            <div key={f.title} className={styles.featCard}>
              <div className={styles.featIcon}>{f.icon}</div>
              <div className={styles.featTitle}>{f.title}</div>
              <div className={styles.featDesc}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <p>INscreener · Data via Yahoo Finance · For informational purposes only · Not financial advice</p>
      </footer>
    </div>
  );
}
