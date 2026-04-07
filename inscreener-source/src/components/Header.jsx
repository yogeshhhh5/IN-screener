import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Sun, Moon, ArrowLeft, X, TrendingUp } from 'lucide-react';
import { searchStocks } from '../api/yahoo';
import { useTheme } from '../context/ThemeContext';
import styles from './Header.module.css';

export default function Header() {
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const dropRef = useRef(null);
  const timerRef = useRef(null);

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) { setResults([]); setOpen(false); return; }
    setLoading(true);
    try {
      const res = await searchStocks(q);
      setResults(res);
      setOpen(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const onInput = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(timerRef.current);
    if (val.trim().length < 1) { setResults([]); setOpen(false); return; }
    timerRef.current = setTimeout(() => doSearch(val), 320);
  };

  const pick = (stock) => {
    setOpen(false);
    setQuery('');
    navigate(`/stock/${encodeURIComponent(stock.symbol)}`);
  };

  useEffect(() => {
    const handler = (e) => {
      if (!dropRef.current?.contains(e.target) && !inputRef.current?.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        {!isHome && (
          <button className={styles.backBtn} onClick={() => navigate(-1)} title="Go back">
            <ArrowLeft size={18} />
          </button>
        )}
        <button className={styles.logo} onClick={() => navigate('/')} title="Go home">
          <TrendingUp size={20} strokeWidth={2.5} />
          <span>IN<em>screener</em></span>
        </button>
      </div>

      <div className={styles.searchWrap}>
        <div className={styles.searchBox}>
          {loading
            ? <div className={styles.spinner} />
            : <Search size={16} className={styles.searchIcon} />
          }
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={onInput}
            onFocus={() => results.length > 0 && setOpen(true)}
            placeholder="Search any NSE / BSE stock…"
            className={styles.input}
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button className={styles.clearBtn} onClick={() => { setQuery(''); setResults([]); setOpen(false); inputRef.current?.focus(); }}>
              <X size={14} />
            </button>
          )}
        </div>

        {open && (
          <div className={styles.dropdown} ref={dropRef}>
            {results.length === 0 ? (
              <div className={styles.dropEmpty}>No NSE/BSE stocks found for "{query}"</div>
            ) : (
              results.map(s => (
                <button key={s.symbol} className={styles.dropItem} onClick={() => pick(s)}>
                  <div className={styles.dropLeft}>
                    <span className={`${styles.dropSym} mono`}>{s.nseSymbol}</span>
                    <span className={styles.dropName}>{s.shortName}</span>
                  </div>
                  <span className={styles.dropExch}>{s.exchange}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className={styles.right}>
        <button className={styles.themeBtn} onClick={toggle} title={dark ? 'Light mode' : 'Dark mode'}>
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
