// Yahoo Finance integration via CORS proxy
// NSE stocks use .NS suffix, BSE stocks use .BO suffix

const PROXY = 'https://api.allorigins.win/get?url=';

function proxied(url) {
  return `${PROXY}${encodeURIComponent(url)}`;
}

async function yfFetch(url) {
  const res = await fetch(proxied(url), { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const wrapper = await res.json();
  return JSON.parse(wrapper.contents);
}

// ── SEARCH: uses Yahoo Finance autocomplete
export async function searchStocks(query) {
  if (!query || query.trim().length < 1) return [];
  const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&lang=en-IN&region=IN&quotesCount=20&newsCount=0&enableFuzzyQuery=false&quotesQueryId=tss_match_phrase_query&multiQuoteQueryId=multi_quote_single_token_query&enableCb=false&enableNavLinks=false&enableEnhancedTrivialQuery=true`;
  const data = await yfFetch(url);
  const quotes = data?.finance?.result?.[0]?.quotes || [];

  // Filter to NSE (.NS) and BSE (.BO) only
  return quotes
    .filter(q => q.symbol && (q.symbol.endsWith('.NS') || q.symbol.endsWith('.BO')))
    .map(q => ({
      symbol: q.symbol,
      shortName: q.shortname || q.longname || q.symbol,
      longName: q.longname || q.shortname || q.symbol,
      exchange: q.symbol.endsWith('.NS') ? 'NSE' : 'BSE',
      nseSymbol: q.symbol.replace(/\.(NS|BO)$/, ''),
      type: q.typeDisp || 'Equity',
    }));
}

// ── QUOTE SUMMARY: full fundamentals
export async function getQuoteSummary(symbol) {
  const modules = [
    'summaryDetail',
    'defaultKeyStatistics',
    'financialData',
    'price',
    'assetProfile',
    'incomeStatementHistory',
    'balanceSheetHistory',
  ].join(',');
  const url = `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=${modules}&region=IN&lang=en-IN`;
  const data = await yfFetch(url);
  const result = data?.quoteSummary?.result?.[0];
  if (!result) throw new Error('No data returned for symbol');
  return result;
}

// ── CHART: historical OHLCV for sparklines / charts
export async function getChart(symbol, range = '1mo', interval = '1d') {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false&region=IN`;
  const data = await yfFetch(url);
  const result = data?.chart?.result?.[0];
  if (!result) throw new Error('No chart data');
  const timestamps = result.timestamp || [];
  const closes = result.indicators?.quote?.[0]?.close || [];
  return timestamps.map((t, i) => ({ t: t * 1000, c: closes[i] })).filter(p => p.c != null);
}

// ── POPULAR NSE stocks for the home page
export const POPULAR_SYMBOLS = [
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries', exchange: 'NSE' },
  { symbol: 'TCS.NS',      name: 'Tata Consultancy Services', exchange: 'NSE' },
  { symbol: 'INFY.NS',     name: 'Infosys', exchange: 'NSE' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank', exchange: 'NSE' },
  { symbol: 'SBIN.NS',     name: 'State Bank of India', exchange: 'NSE' },
  { symbol: 'TATAMOTORS.NS', name: 'Tata Motors', exchange: 'NSE' },
  { symbol: 'ADANIENT.NS', name: 'Adani Enterprises', exchange: 'NSE' },
  { symbol: 'ZOMATO.NS',   name: 'Zomato', exchange: 'NSE' },
  { symbol: 'ICICIBANK.NS',name: 'ICICI Bank', exchange: 'NSE' },
  { symbol: 'BAJFINANCE.NS',name:'Bajaj Finance', exchange: 'NSE' },
  { symbol: 'LT.NS',       name: 'Larsen & Toubro', exchange: 'NSE' },
  { symbol: 'WIPRO.NS',    name: 'Wipro', exchange: 'NSE' },
];

// ── Batch price fetch for multiple symbols
export async function getBatchPrices(symbols) {
  const joined = symbols.join(',');
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(joined)}&region=IN&lang=en-IN`;
  const data = await yfFetch(url);
  const quotes = data?.quoteResponse?.result || [];
  return quotes.reduce((acc, q) => {
    acc[q.symbol] = {
      price: q.regularMarketPrice,
      change: q.regularMarketChange,
      changePct: q.regularMarketChangePercent,
      name: q.longName || q.shortName,
    };
    return acc;
  }, {});
}

// ── Formatting helpers
export function fmt(n, dec = 2) {
  if (n == null || isNaN(n)) return '—';
  return Number(n).toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

export function fmtCompact(n) {
  if (n == null || isNaN(n)) return '—';
  const cr = n / 1e7;
  if (cr >= 1e5) return `₹${(cr / 1e5).toFixed(2)}L Cr`;
  if (cr >= 1e3) return `₹${(cr / 1e3).toFixed(2)}K Cr`;
  if (cr >= 1) return `₹${cr.toFixed(2)} Cr`;
  return `₹${fmt(n)}`;
}

export function fmtPct(n, alreadyPct = false) {
  if (n == null || isNaN(n)) return '—';
  const val = alreadyPct ? n : n * 100;
  return `${val.toFixed(2)}%`;
}

export function fmtRatio(n, dec = 2) {
  if (n == null || isNaN(n)) return '—';
  return Number(n).toFixed(dec);
}
