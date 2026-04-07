import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import Home from './pages/Home';
import StockDetail from './pages/StockDetail';

export default function App() {
  return (
    <ThemeProvider>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/stock/:symbol" element={<StockDetail />} />
        <Route path="*" element={
          <div style={{ textAlign: 'center', padding: '6rem 2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>404</div>
            <div style={{ color: 'var(--text2)' }}>Page not found</div>
          </div>
        } />
      </Routes>
    </ThemeProvider>
  );
}
