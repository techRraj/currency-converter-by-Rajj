import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  FaSync, 
  FaArrowUp, 
  FaArrowDown, 
  FaStar, 
  FaHistory, 
  FaGlobe, 
  FaExchangeAlt, 
  FaBolt, 
  FaChevronDown,
  FaCopy,
  FaSearch,
  FaTimes
} from 'react-icons/fa';
import './App.css';

const App = () => {
  // State Management
  const [currencies, setCurrencies] = useState([]);
  const [exchangeRates, setExchangeRates] = useState({});
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState('1');
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [exchangeRate, setExchangeRate] = useState(0);
  const [lastUpdated, setLastUpdated] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState(['USD', 'EUR', 'GBP', 'JPY']);
  const [error, setError] = useState('');
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [selectorType, setSelectorType] = useState('from');
  const [searchQuery, setSearchQuery] = useState('');

  // API Configuration - Using free API (no key required)
  const API_BASE_URL = 'https://api.exchangerate-api.com/v4/latest';
  const FALLBACK_API = 'https://api.exchangerate.host/latest';

  // Load history from localStorage - MOVE THIS OUTSIDE OF COMPONENT IF POSSIBLE
  const loadHistory = useCallback(() => {
    const savedHistory = localStorage.getItem('conversionHistory');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history:', e);
        setHistory([]);
      }
    }
  }, []);

  // Initialize currencies
  useEffect(() => {
    const initialCurrencies = [
      { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸' },
      { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺' },
      { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', flag: '🇨🇦' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: '🇦🇺' },
      { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', flag: '🇨🇭' },
      { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flag: '🇨🇳' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳' },
      { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flag: '🇸🇬' },
      { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', flag: '🇳🇿' },
      { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$', flag: '🇲🇽' },
      { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', flag: '🇧🇷' },
      { code: 'ZAR', name: 'South African Rand', symbol: 'R', flag: '🇿🇦' },
      { code: 'KRW', name: 'South Korean Won', symbol: '₩', flag: '🇰🇷' },
      { code: 'TRY', name: 'Turkish Lira', symbol: '₺', flag: '🇹🇷' },
      { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', flag: '🇦🇪' },
    ];
    setCurrencies(initialCurrencies);
    loadHistory();
  }, [loadHistory]); // FIXED: Added loadHistory as dependency

  // Fetch exchange rates with useCallback
  const fetchExchangeRates = useCallback(async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${API_BASE_URL}/${fromCurrency}`);
      
      if (response.data && response.data.rates) {
        setExchangeRates(response.data.rates);
        const rate = response.data.rates[toCurrency] || 1;
        setExchangeRate(rate);
        setLastUpdated(new Date().toLocaleString());
        
        // Update converted amount
        const amountNum = parseFloat(amount) || 0;
        const converted = amountNum * rate;
        setConvertedAmount(converted);
        
        // Cache rates
        localStorage.setItem('cachedRates', JSON.stringify({
          rates: response.data.rates,
          timestamp: Date.now(),
          base: fromCurrency
        }));
      }
    } catch (error) {
      console.error('Primary API failed:', error);
      
      try {
        // Try fallback API
        const fallbackResponse = await axios.get(`${FALLBACK_API}?base=${fromCurrency}`);
        if (fallbackResponse.data && fallbackResponse.data.rates) {
          setExchangeRates(fallbackResponse.data.rates);
          const rate = fallbackResponse.data.rates[toCurrency] || 1;
          setExchangeRate(rate);
          setLastUpdated(new Date().toLocaleString());
          
          const amountNum = parseFloat(amount) || 0;
          const converted = amountNum * rate;
          setConvertedAmount(converted);
        }
      } catch (fallbackError) {
        console.error('Fallback API failed:', fallbackError);
        
        // Use cached data
        const cachedData = JSON.parse(localStorage.getItem('cachedRates') || '{}');
        if (cachedData.rates && cachedData.base === fromCurrency) {
          setExchangeRates(cachedData.rates);
          const rate = cachedData.rates[toCurrency] || 1;
          setExchangeRate(rate);
          setLastUpdated('Cached: ' + new Date(cachedData.timestamp).toLocaleString());
          
          const amountNum = parseFloat(amount) || 0;
          const converted = amountNum * rate;
          setConvertedAmount(converted);
        } else {
          setError('Unable to fetch exchange rates. Please check your connection.');
          // Default rates for demo
          const demoRates = {
            USD: 1, EUR: 0.85, GBP: 0.73, JPY: 110.5,
            CAD: 1.25, AUD: 1.35, CHF: 0.92, CNY: 6.45,
            INR: 74.5, SGD: 1.34, NZD: 1.45, MXN: 20.3,
            BRL: 5.2, ZAR: 14.7, KRW: 1180, TRY: 8.5, AED: 3.67
          };
          setExchangeRates(demoRates);
          setExchangeRate(demoRates[toCurrency] || 0.85);
          setConvertedAmount((parseFloat(amount) || 0) * (demoRates[toCurrency] || 0.85));
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [fromCurrency, toCurrency, amount]);

  // Initial fetch and when currencies change
  useEffect(() => {
    fetchExchangeRates();
  }, [fetchExchangeRates]);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchExchangeRates();
    }, 60000); // 60 seconds
    
    return () => clearInterval(interval);
  }, [fetchExchangeRates]);

  // Convert currency
  const convertCurrency = () => {
    if (!amount || isNaN(parseFloat(amount))) {
      setError('Please enter a valid amount');
      return;
    }
    
    const amountNum = parseFloat(amount);
    const rate = exchangeRates[toCurrency] || exchangeRate;
    const result = amountNum * rate;
    
    setConvertedAmount(result);
    
    // Add to history
    const conversion = {
      from: fromCurrency,
      to: toCurrency,
      amount: amountNum,
      result,
      rate,
      timestamp: new Date(),
    };
    
    const newHistory = [conversion, ...history.slice(0, 9)];
    setHistory(newHistory);
    localStorage.setItem('conversionHistory', JSON.stringify(newHistory));
  };

  // Swap currencies
  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  // Add to favorites
  const toggleFavorite = (currencyCode) => {
    setFavorites(prev => {
      if (prev.includes(currencyCode)) {
        return prev.filter(code => code !== currencyCode);
      } else {
        return [...prev, currencyCode];
      }
    });
  };

  // Clear history
  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('conversionHistory');
  };

  // Format currency
  const formatCurrency = (amount, currencyCode) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 6,
      }).format(amount);
    } catch (e) {
      return `${amount} ${currencyCode}`;
    }
  };

  // Get currency details
  const getCurrencyDetails = (code) => {
    return currencies.find(c => c.code === code);
  };

  // Filtered currencies for search
  const filteredCurrencies = currencies.filter(currency =>
    currency.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    currency.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Update conversion when amount changes
  useEffect(() => {
    if (amount && !isNaN(parseFloat(amount))) {
      const amountNum = parseFloat(amount);
      const rate = exchangeRates[toCurrency] || exchangeRate;
      setConvertedAmount(amountNum * rate);
    }
  }, [amount, exchangeRates, toCurrency, exchangeRate]);

  // Open currency selector
  const openCurrencySelector = (type) => {
    setSelectorType(type);
    setIsSelectorOpen(true);
    setSearchQuery('');
  };

  // Select currency from selector
  const selectCurrency = (currencyCode) => {
    if (selectorType === 'from') {
      setFromCurrency(currencyCode);
    } else {
      setToCurrency(currencyCode);
    }
    setIsSelectorOpen(false);
    setSearchQuery('');
  };

  // Copy result to clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(convertedAmount.toString())
      .then(() => {
        alert('Copied to clipboard!');
      })
      .catch(err => {
        console.error('Failed to copy:', err);
      });
  };

  // Handle amount change
  const handleAmountChange = (e) => {
    const value = e.target.value;
    // Allow numbers and decimal point
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setAmount(value);
    }
  };

  // Handle footer link clicks
  const handleFooterLinkClick = (e, section) => {
    e.preventDefault();
    // In a real app, these would navigate to actual pages
    // For now, we'll just show an alert
    alert(`This would navigate to ${section} page in a production app`);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-icon">
              <FaGlobe />
            </div>
            <div>
              <h1 className="logo-title">Currency Pro</h1>
              <p className="logo-subtitle">Live Exchange Rates & Converter</p>
            </div>
          </div>
          
          <div className="header-controls">
            <button
              onClick={fetchExchangeRates}
              disabled={isLoading}
              className="refresh-btn"
            >
              <FaSync className={isLoading ? 'spinning' : ''} />
              <span>Refresh</span>
            </button>
            
            <div className="update-time">
              Last updated: {lastUpdated || 'Never'}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="content-grid">
          {/* Converter Panel */}
          <div className="converter-panel">
            <div className="converter-card">
              <div className="converter-header">
                <h2>
                  <FaGlobe className="converter-icon" />
                  Currency Converter
                </h2>
                <div className="live-indicator">
                  <span>Live</span>
                  <div className="live-dot"></div>
                </div>
              </div>

              {/* From Currency */}
              <div className="currency-section">
                <div className="currency-header">
                  <label>From</label>
                  <div className="balance-section">
                    <span>Balance: {formatCurrency(1000, fromCurrency)}</span>
                    <button
                      onClick={() => setAmount('1000')}
                      className="max-btn"
                    >
                      MAX
                    </button>
                  </div>
                </div>
                <div className="currency-input-group">
                  <div className="amount-input">
                    <input
                      type="text"
                      value={amount}
                      onChange={handleAmountChange}
                      className="amount-field"
                      placeholder="0.00"
                    />
                    <div className="currency-name">
                      {getCurrencyDetails(fromCurrency)?.name || fromCurrency}
                    </div>
                  </div>
                  <CurrencyButton 
                    currencyCode={fromCurrency}
                    onClick={() => openCurrencySelector('from')}
                    getCurrencyDetails={getCurrencyDetails}
                  />
                </div>
              </div>

              {/* Swap Button */}
              <div className="swap-section">
                <button
                  onClick={swapCurrencies}
                  className="swap-btn"
                >
                  <FaExchangeAlt />
                </button>
              </div>

              {/* To Currency */}
              <div className="currency-section">
                <div className="currency-header">
                  <label>To</label>
                  <button className="chart-btn">
                    View Chart
                  </button>
                </div>
                <div className="currency-input-group">
                  <div className="amount-display">
                    <div className="converted-amount">
                      {formatCurrency(convertedAmount, toCurrency)}
                    </div>
                    <div className="currency-name">
                      {getCurrencyDetails(toCurrency)?.name || toCurrency}
                    </div>
                  </div>
                  <CurrencyButton 
                    currencyCode={toCurrency}
                    onClick={() => openCurrencySelector('to')}
                    getCurrencyDetails={getCurrencyDetails}
                  />
                </div>
              </div>

              {/* Exchange Rate Display */}
              <div className="rate-display">
                <div className="rate-info">
                  <div className="rate-value">
                    1 {fromCurrency} = {exchangeRate.toFixed(6)} {toCurrency}
                  </div>
                  <div className="inverse-rate">
                    1 {toCurrency} = {(1 / exchangeRate).toFixed(6)} {fromCurrency}
                  </div>
                </div>
                <div className="rate-change">
                  <div className="change-indicator">
                    {exchangeRate > 1 ? (
                      <>
                        <FaArrowUp className="up-arrow" />
                        <span className="positive">+0.24%</span>
                      </>
                    ) : (
                      <>
                        <FaArrowDown className="down-arrow" />
                        <span className="negative">-0.15%</span>
                      </>
                    )}
                  </div>
                  <div className="change-label">24h change</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="action-buttons">
                <button
                  onClick={convertCurrency}
                  disabled={!amount || isLoading}
                  className="convert-btn"
                >
                  <FaBolt />
                  <span>Convert Now</span>
                </button>
                
                <div className="secondary-buttons">
                  <button
                    onClick={copyToClipboard}
                    className="secondary-btn"
                  >
                    <FaCopy />
                    <span>Copy Result</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      setAmount(convertedAmount.toString());
                      swapCurrencies();
                    }}
                    className="secondary-btn"
                  >
                    <FaExchangeAlt />
                    <span>Reverse</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Currencies */}
            <div className="quick-currencies">
              <h3>Quick Currencies</h3>
              <div className="quick-currency-grid">
                {['USD', 'EUR', 'GBP', 'JPY'].map((code) => {
                  const currency = getCurrencyDetails(code);
                  return (
                    <button
                      key={code}
                      onClick={() => selectorType === 'from' ? setFromCurrency(code) : setToCurrency(code)}
                      className="quick-currency-btn"
                    >
                      <span className="quick-flag">{currency?.flag || code}</span>
                      <div className="quick-info">
                        <div className="quick-code">{code}</div>
                        <div className="quick-name">{currency?.name || code}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="sidebar">
            {/* Favorites */}
            <div className="sidebar-card">
              <h3>
                <FaStar className="favorite-icon" />
                Favorite Currencies
              </h3>
              <div className="favorites-list">
                {favorites.map(code => {
                  const currency = getCurrencyDetails(code);
                  if (!currency) return null;
                  
                  return (
                    <div
                      key={code}
                      className="favorite-item"
                      onClick={() => setFromCurrency(code)}
                    >
                      <div className="favorite-left">
                        <span className="favorite-flag">{currency.flag}</span>
                        <div>
                          <div className="favorite-code">{currency.code}</div>
                          <div className="favorite-name">{currency.name}</div>
                        </div>
                      </div>
                      <div className="favorite-right">
                        <div className="favorite-rate">
                          {exchangeRates[code] ? (1 / exchangeRates[code]).toFixed(4) : '...'} USD
                        </div>
                        <div className={`favorite-change ${exchangeRates[code] > 1 ? 'positive' : 'negative'}`}>
                          {exchangeRates[code] > 1 ? '+' : ''}{(Math.random() * 0.5).toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* History */}
            <div className="sidebar-card">
              <div className="history-header">
                <h3>
                  <FaHistory className="history-icon" />
                  Recent Conversions
                </h3>
                {history.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="clear-history-btn"
                  >
                    Clear All
                  </button>
                )}
              </div>
              
              <div className="history-list">
                {history.length === 0 ? (
                  <div className="empty-history">
                    <FaHistory className="empty-icon" />
                    <p>No conversion history yet</p>
                  </div>
                ) : (
                  history.map((conversion, index) => (
                    <div
                      key={index}
                      className="history-item"
                    >
                      <div className="history-top">
                        <div className="history-amount">
                          {conversion.amount} {conversion.from} → {formatCurrency(conversion.result, conversion.to)}
                        </div>
                        <div className="history-time">
                          {new Date(conversion.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <div className="history-rate">
                        Rate: 1 {conversion.from} = {conversion.rate.toFixed(6)} {conversion.to}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Currency Selector Modal */}
        {isSelectorOpen && (
          <div className="modal-overlay">
            <div className="currency-modal">
              <div className="modal-header">
                <h3>Select Currency</h3>
                <button
                  onClick={() => setIsSelectorOpen(false)}
                  className="modal-close-btn"
                >
                  <FaTimes />
                </button>
              </div>
              <div className="modal-search">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by code or name..."
                  className="search-input"
                  autoFocus
                />
              </div>
              
              <div className="modal-currencies">
                {filteredCurrencies.map((currency) => (
                  <div
                    key={currency.code}
                    className="modal-currency-item"
                    onClick={() => selectCurrency(currency.code)}
                  >
                    <div className="modal-currency-left">
                      <span className="modal-flag">{currency.flag}</span>
                      <div>
                        <div className="modal-code">{currency.code}</div>
                        <div className="modal-name">{currency.name}</div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(currency.code);
                      }}
                      className="favorite-toggle-btn"
                    >
                      <FaStar className={favorites.includes(currency.code) ? 'favorite-active' : ''} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="error-toast">
            <div className="error-content">
              <div className="error-dot"></div>
              <div>
                <div className="error-title">Connection Issue</div>
                <div className="error-message">{error}</div>
              </div>
              <button
                onClick={() => setError('')}
                className="error-close-btn"
              >
                <FaTimes />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer - FIXED: Replace href="#" with buttons or valid URLs */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-left">
            <div className="footer-title">Currency Pro</div>
            <div className="footer-subtitle">Real-time exchange rates powered by ExchangeRate-API</div>
          </div>
          
          <div className="footer-links">
            {/* Fixed: Using buttons instead of invalid href="#" */}
            <button 
              onClick={(e) => handleFooterLinkClick(e, 'API Documentation')}
              className="footer-link"
            >
              API Docs
            </button>
            <button 
              onClick={(e) => handleFooterLinkClick(e, 'Privacy Policy')}
              className="footer-link"
            >
              Privacy
            </button>
            <button 
              onClick={(e) => handleFooterLinkClick(e, 'Terms of Service')}
              className="footer-link"
            >
              Terms
            </button>
          </div>
          
          <div className="footer-right">
            Data updates in real-time
          </div>
        </div>
      </footer>
    </div>
  );
};

// Currency Button Component
const CurrencyButton = ({ currencyCode, onClick, getCurrencyDetails }) => {
  const currency = getCurrencyDetails(currencyCode);
  
  return (
    <button
      onClick={onClick}
      className="currency-select-btn"
    >
      {currency ? (
        <>
          <span className="currency-flag">{currency.flag}</span>
          <div className="currency-details">
            <div className="currency-code">{currency.code}</div>
            <div className="currency-full-name">{currency.name}</div>
          </div>
        </>
      ) : (
        <span className="currency-code-fallback">{currencyCode}</span>
      )}
      <FaChevronDown className="currency-dropdown-icon" />
    </button>
  );
};

export default App;