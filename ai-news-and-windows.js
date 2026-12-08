(function (global) {
  'use strict';

  const GEMINI_API_KEY = 'AQ.Ab8RN6Ihj2AULWv7HwhI2tz2j0nKD6CCOQ6SOCknudn1hBmjEw';
  const GEMINI_PRIMARY_MODEL = 'gemini-3.5-flash-lite';
  const GEMINI_FALLBACK_MODEL = 'gemini-2.5-flash-lite';

  const SECRET_TRIGGER = 'psst i see dead people';
  const NEWS_CACHE_KEY = 'astra_hrms_secret_news_v2';
  const NEWS_PREFS_KEY = 'astra_hrms_news_prefs_v1';
  const MARKETS_CACHE_KEY = 'astra_hrms_markets_cache_v1';
  const NEWS_TTL_MS = 10 * 60 * 1000;
  const MARKETS_TTL_MS = 3 * 60 * 1000;

  let secretModePending = false;
  let pendingJarvisExcelPlan = null;

  const NEWS_PROVIDERS = [
    { id: 'bbc', name: 'BBC News' },
    { id: 'guardian', name: 'The Guardian' },
    { id: 'npr', name: 'NPR' },
    { id: 'techcrunch', name: 'TechCrunch' },
    { id: 'verge', name: 'The Verge' },
    { id: 'nyt', name: 'New York Times' },
    { id: 'et', name: 'Economic Times' }
  ];

  const NEWS_GENRES = [
    'World',
    'Business',
    'Technology',
    'Science',
    'Sports'
  ];

  const TRADING_TABS = [
    { id: 'indian', label: 'Indian Stocks' },
    { id: 'international', label: 'International Stocks' },
    { id: 'crypto', label: 'Crypto' },
    { id: 'commodities', label: 'Commodities' },
    { id: 'forex', label: 'Forex' }
  ];

  const RSS_CATALOG = [
    { providerId: 'bbc', providerName: 'BBC News', genre: 'World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    { providerId: 'bbc', providerName: 'BBC News', genre: 'Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml' },
    { providerId: 'bbc', providerName: 'BBC News', genre: 'Technology', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
    { providerId: 'bbc', providerName: 'BBC News', genre: 'Science', url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml' },
    { providerId: 'bbc', providerName: 'BBC News', genre: 'Sports', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
    { providerId: 'guardian', providerName: 'The Guardian', genre: 'World', url: 'https://www.theguardian.com/world/rss' },
    { providerId: 'guardian', providerName: 'The Guardian', genre: 'Business', url: 'https://www.theguardian.com/uk/business/rss' },
    { providerId: 'guardian', providerName: 'The Guardian', genre: 'Technology', url: 'https://www.theguardian.com/uk/technology/rss' },
    { providerId: 'guardian', providerName: 'The Guardian', genre: 'Science', url: 'https://www.theguardian.com/science/rss' },
    { providerId: 'guardian', providerName: 'The Guardian', genre: 'Sports', url: 'https://www.theguardian.com/uk/sport/rss' },
    { providerId: 'npr', providerName: 'NPR', genre: 'World', url: 'https://feeds.npr.org/1004/rss.xml' },
    { providerId: 'npr', providerName: 'NPR', genre: 'Business', url: 'https://feeds.npr.org/1006/rss.xml' },
    { providerId: 'npr', providerName: 'NPR', genre: 'Science', url: 'https://feeds.npr.org/1007/rss.xml' },
    { providerId: 'techcrunch', providerName: 'TechCrunch', genre: 'Technology', url: 'https://techcrunch.com/feed/' },
    { providerId: 'verge', providerName: 'The Verge', genre: 'Technology', url: 'https://www.theverge.com/rss/index.xml' },
    { providerId: 'nyt', providerName: 'New York Times', genre: 'World', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml' },
    { providerId: 'nyt', providerName: 'New York Times', genre: 'Business', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml' },
    { providerId: 'nyt', providerName: 'New York Times', genre: 'Technology', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml' },
    { providerId: 'nyt', providerName: 'New York Times', genre: 'Science', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml' },
    { providerId: 'nyt', providerName: 'New York Times', genre: 'Sports', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Sports.xml' },
    { providerId: 'et', providerName: 'Economic Times', genre: 'Business', url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms' }
  ];

  const COGNITIVE_GAME_CATEGORIES = [
    'Number Logic & Sequences',
    'Word & Anagram Puzzles',
    'Spatial & Pattern Grids',
    'Memory & Stroop Reflex',
    'Deductive & Truth Riddles'
  ];

  function getDefaultNewsPrefs() {
    return {
      providers: NEWS_PROVIDERS.map((p) => p.id),
      genres: [...NEWS_GENRES],
      tradingTabs: TRADING_TABS.map((t) => t.id)
    };
  }

  function getNewsPreferences() {
    const def = getDefaultNewsPrefs();
    try {
      const raw = global.localStorage.getItem(NEWS_PREFS_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        providers: Array.isArray(parsed.providers) && parsed.providers.length ? parsed.providers : def.providers,
        genres: Array.isArray(parsed.genres) && parsed.genres.length ? parsed.genres : def.genres,
        tradingTabs: Array.isArray(parsed.tradingTabs) && parsed.tradingTabs.length ? parsed.tradingTabs : def.tradingTabs
      };
    } catch (_) {
      return def;
    }
  }

  function saveNewsPreferences(prefs) {
    const clean = {
      providers: Array.isArray(prefs.providers) && prefs.providers.length ? prefs.providers : getDefaultNewsPrefs().providers,
      genres: Array.isArray(prefs.genres) && prefs.genres.length ? prefs.genres : getDefaultNewsPrefs().genres,
      tradingTabs: Array.isArray(prefs.tradingTabs) && prefs.tradingTabs.length ? prefs.tradingTabs : getDefaultNewsPrefs().tradingTabs
    };
    try {
      global.localStorage.setItem(NEWS_PREFS_KEY, JSON.stringify(clean));
      global.localStorage.removeItem(NEWS_CACHE_KEY);
    } catch (_) {}
    return clean;
  }

  function safeTodayStr() {
    if (global.AstraHrCore && typeof global.AstraHrCore.todayLocalDateStr === 'function') {
      return global.AstraHrCore.todayLocalDateStr();
    }
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getMsnCardSvg(category, index = 0) {
    const palettes = [
      ['#0f766e', '#1d4ed8'],
      ['#1e3a8a', '#0284c7'],
      ['#4338ca', '#7c3aed'],
      ['#065f46', '#0d9488'],
      ['#9a3412', '#d97706']
    ];
    const [c1, c2] = palettes[Math.abs(Number(index) || 0) % palettes.length];
    const label = String(category || 'Top Story').replace(/[<>&"']/g, '').slice(0, 24);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#g)"/>
      <circle cx="670" cy="110" r="150" fill="rgba(255,255,255,0.08)"/>
      <circle cx="140" cy="360" r="190" fill="rgba(255,255,255,0.06)"/>
      <text x="48" y="390" fill="rgba(255,255,255,0.85)" font-family="Segoe UI,Arial,sans-serif" font-size="22" font-weight="700">${label}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function shuffleArray(arr, seedOffset = 0) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = (i * 7 + seedOffset * 13 + 3) % (i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  async function fetchMsnNewsFeed(state, forceRefresh = false) {
    const prefs = getNewsPreferences();
    const prefSig = `${prefs.providers.join(',')}|${prefs.genres.join(',')}`;

    if (forceRefresh) {
      try {
        global.localStorage.removeItem(NEWS_CACHE_KEY);
      } catch (_) {}
    } else {
      try {
        const raw = global.localStorage.getItem(NEWS_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (
            parsed &&
            parsed.prefSig === prefSig &&
            Array.isArray(parsed.items) &&
            parsed.items.length &&
            Date.now() - parsed.ts < NEWS_TTL_MS
          ) {
            return { items: parsed.items, stage: 'Personalized Live Feeds', fromCache: true };
          }
        }
      } catch (_) {}
    }

    let matchingFeeds = RSS_CATALOG.filter(
      (f) => prefs.providers.includes(f.providerId) && prefs.genres.includes(f.genre)
    );
    if (!matchingFeeds.length) {
      matchingFeeds = RSS_CATALOG.filter((f) => prefs.providers.includes(f.providerId));
    }
    if (!matchingFeeds.length) {
      matchingFeeds = RSS_CATALOG.slice(0, 4);
    }

    const orderedFeeds = forceRefresh ? shuffleArray(matchingFeeds, Date.now() % 17) : matchingFeeds;

    const collected = [];
    for (const f of orderedFeeds.slice(0, 8)) {
      try {
        const bustParam = forceRefresh ? `&_t=${Date.now()}` : '';
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(f.url)}${bustParam}`;
        const resp = await fetch(apiUrl);
        if (!resp.ok) continue;
        const data = await resp.json();
        const items = Array.isArray(data.items) ? data.items : [];
        for (const it of items.slice(0, 4)) {
          const rawImg = (it.thumbnail || (it.enclosure && it.enclosure.link) || '').trim();
          const hiResImg = rawImg ? rawImg.replace(/\/ace\/(standard|ws)\/240\//i, '/ace/$1/800/') : '';
          collected.push({
            title: String(it.title || '').trim(),
            summary: String(it.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 170),
            url: String(it.link || '').trim(),
            source: f.providerName,
            providerId: f.providerId,
            category: f.genre,
            publishedAt: String(it.pubDate || '').slice(0, 16) || 'Today',
            imageUrl: hiResImg || getMsnCardSvg(`${f.providerName} • ${f.genre}`, collected.length)
          });
        }
      } catch (_) {}
    }

    if (collected.length) {
      const finalItems = forceRefresh ? shuffleArray(collected, Date.now() % 29) : collected;
      try {
        global.localStorage.setItem(
          NEWS_CACHE_KEY,
          JSON.stringify({ ts: Date.now(), prefSig, items: finalItems })
        );
      } catch (_) {}
      return {
        items: finalItems,
        stage: forceRefresh ? 'Refreshed Live Feeds' : 'Personalized Live Feeds',
        fromCache: false
      };
    }

    const bulletins = getValadBulletins(state);
    const fallbackPool = bulletins.map((b, idx) => ({
      title: b.title,
      summary: b.body,
      url: '',
      source: b.postedBy,
      providerId: 'local',
      category: b.tag,
      publishedAt: b.date,
      imageUrl: getMsnCardSvg(b.tag, idx)
    }));
    return {
      items: forceRefresh ? shuffleArray(fallbackPool, Date.now() % 11) : fallbackPool,
      stage: forceRefresh ? 'Refreshed Visual Deck' : 'Offline Visual Deck',
      fromCache: false
    };
  }

  async function fetchMarketDatasets(forceRefresh = false) {
    if (forceRefresh) {
      try {
        global.localStorage.removeItem(MARKETS_CACHE_KEY);
      } catch (_) {}
    } else {
      try {
        const raw = global.localStorage.getItem(MARKETS_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.data && Date.now() - parsed.ts < MARKETS_TTL_MS) {
            return parsed.data;
          }
        }
      } catch (_) {}
    }

    const datasets = {
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      indian: [
        { symbol: 'NIFTY 50', name: 'NSE Benchmark Index', price: '24,685.40', change: '+0.64%', up: true, note: 'NSE India' },
        { symbol: 'SENSEX', name: 'BSE 30 Benchmark', price: '81,512.15', change: '+0.58%', up: true, note: 'BSE India' },
        { symbol: 'NIFTY BANK', name: 'NSE Banking Index', price: '53,420.80', change: '+0.81%', up: true, note: 'NSE India' },
        { symbol: 'RELIANCE', name: 'Reliance Industries Ltd.', price: '₹1,318.50', change: '+0.42%', up: true, note: 'NSE' },
        { symbol: 'TCS', name: 'Tata Consultancy Services', price: '₹4,412.00', change: '+1.15%', up: true, note: 'NSE' },
        { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd.', price: '₹1,846.25', change: '-0.21%', up: false, note: 'NSE' },
        { symbol: 'INFY', name: 'Infosys Ltd.', price: '₹1,924.60', change: '+0.93%', up: true, note: 'NSE' }
      ],
      international: [
        { symbol: 'S&P 500', name: 'US Large-Cap Index', price: '6,084.20', change: '+0.35%', up: true, note: 'NYSE / CME' },
        { symbol: 'NASDAQ 100', name: 'US Tech Index', price: '21,590.45', change: '+0.74%', up: true, note: 'NASDAQ' },
        { symbol: 'DOW JONES', name: 'Industrial Average', price: '44,710.10', change: '-0.14%', up: false, note: 'NYSE' },
        { symbol: 'NVDA', name: 'NVIDIA Corporation', price: '$142.80', change: '+1.92%', up: true, note: 'NASDAQ' },
        { symbol: 'AAPL', name: 'Apple Inc.', price: '$243.10', change: '+0.48%', up: true, note: 'NASDAQ' },
        { symbol: 'MSFT', name: 'Microsoft Corporation', price: '$444.50', change: '+0.61%', up: true, note: 'NASDAQ' }
      ],
      crypto: [
        { symbol: 'BTC', name: 'Bitcoin', price: '$99,450', change: '+1.40%', up: true, note: 'Reference' },
        { symbol: 'ETH', name: 'Ethereum', price: '$3,980', change: '+2.10%', up: true, note: 'Reference' },
        { symbol: 'SOL', name: 'Solana', price: '$236.40', change: '+3.05%', up: true, note: 'Reference' },
        { symbol: 'BNB', name: 'BNB', price: '$724.10', change: '-0.45%', up: false, note: 'Reference' },
        { symbol: 'XRP', name: 'XRP', price: '$2.48', change: '+4.12%', up: true, note: 'Reference' }
      ],
      commodities: [
        { symbol: 'GOLD', name: 'Gold Spot (XAU/USD)', price: '$2,648.50 / oz', change: '+0.44%', up: true, note: 'Bullion' },
        { symbol: 'SILVER', name: 'Silver Spot (XAG/USD)', price: '$31.42 / oz', change: '+0.89%', up: true, note: 'Bullion' },
        { symbol: 'CRUDE WTI', name: 'WTI Crude Oil', price: '$68.15 / bbl', change: '-0.72%', up: false, note: 'NYMEX' },
        { symbol: 'BRENT', name: 'Brent Crude Oil', price: '$71.80 / bbl', change: '-0.65%', up: false, note: 'ICE' },
        { symbol: 'NATGAS', name: 'Natural Gas', price: '$3.12 / MMBtu', change: '+1.25%', up: true, note: 'NYMEX' }
      ],
      forex: [
        { symbol: 'USD/INR', name: 'US Dollar to Indian Rupee', price: '₹92.82', change: '+0.08%', up: true, note: 'Central Bank / FX' },
        { symbol: 'EUR/INR', name: 'Euro to Indian Rupee', price: '₹97.84', change: '+0.15%', up: true, note: 'Central Bank / FX' },
        { symbol: 'GBP/INR', name: 'British Pound to Indian Rupee', price: '₹118.12', change: '+0.22%', up: true, note: 'Central Bank / FX' },
        { symbol: 'EUR/USD', name: 'Euro to US Dollar', price: '1.0560', change: '+0.11%', up: true, note: 'Major FX' },
        { symbol: 'USD/JPY', name: 'US Dollar to Japanese Yen', price: '150.25', change: '-0.19%', up: false, note: 'Major FX' }
      ]
    };

    try {
      const cgResp = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,ripple&vs_currencies=usd&include_24hr_change=true'
      );
      if (cgResp.ok) {
        const cg = await cgResp.json();
        const mapCoin = (id, sym, name) => {
          const item = cg && cg[id];
          if (!item || typeof item.usd !== 'number') return null;
          const ch = Number(item.usd_24h_change || 0);
          return {
            symbol: sym,
            name,
            price: `$${item.usd.toLocaleString('en-US', { maximumFractionDigits: 2 })}`,
            change: `${ch >= 0 ? '+' : ''}${ch.toFixed(2)}%`,
            up: ch >= 0,
            note: 'CoinGecko Live'
          };
        };
        const liveCrypto = [
          mapCoin('bitcoin', 'BTC', 'Bitcoin'),
          mapCoin('ethereum', 'ETH', 'Ethereum'),
          mapCoin('solana', 'SOL', 'Solana'),
          mapCoin('binancecoin', 'BNB', 'BNB'),
          mapCoin('ripple', 'XRP', 'XRP')
        ].filter(Boolean);
        if (liveCrypto.length) datasets.crypto = liveCrypto;
      }
    } catch (_) {}

    try {
      const fxResp = await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR,EUR,GBP,JPY');
      if (fxResp.ok) {
        const fx = await fxResp.json();
        const r = (fx && fx.rates) || {};
        if (r.INR) {
          const usdInr = Number(r.INR);
          const eurInr = r.EUR ? usdInr / Number(r.EUR) : 97.84;
          const gbpInr = r.GBP ? usdInr / Number(r.GBP) : 118.12;
          const eurUsd = r.EUR ? 1 / Number(r.EUR) : 1.056;
          const usdJpy = r.JPY ? Number(r.JPY) : 150.25;
          datasets.forex = [
            { symbol: 'USD/INR', name: 'US Dollar to Indian Rupee', price: `₹${usdInr.toFixed(2)}`, change: fx.date || 'Live', up: true, note: 'Frankfurter Live' },
            { symbol: 'EUR/INR', name: 'Euro to Indian Rupee', price: `₹${eurInr.toFixed(2)}`, change: fx.date || 'Live', up: true, note: 'Frankfurter Live' },
            { symbol: 'GBP/INR', name: 'British Pound to Indian Rupee', price: `₹${gbpInr.toFixed(2)}`, change: fx.date || 'Live', up: true, note: 'Frankfurter Live' },
            { symbol: 'EUR/USD', name: 'Euro to US Dollar', price: eurUsd.toFixed(4), change: fx.date || 'Live', up: true, note: 'Frankfurter Live' },
            { symbol: 'USD/JPY', name: 'US Dollar to Japanese Yen', price: usdJpy.toFixed(2), change: fx.date || 'Live', up: true, note: 'Frankfurter Live' }
          ];
        }
      }
    } catch (_) {}

    try {
      global.localStorage.setItem(MARKETS_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: datasets }));
    } catch (_) {}

    return datasets;
  }

  function build100CognitiveGames(shuffleSeed = 0) {
    const games = [];
    for (let i = 1; i <= 100; i += 1) {
      const cat = COGNITIVE_GAME_CATEGORIES[(i - 1) % COGNITIVE_GAME_CATEGORIES.length];
      let prompt = '';
      let answer = '';

      if (cat === 'Number Logic & Sequences') {
        const start = (i % 9) + 2;
        const step = (i % 5) + 2;
        const a = start;
        const b = a + step;
        const c = b + step * 2;
        const d = c + step * 3;
        const nextVal = d + step * 4;
        prompt = `Complete the sequence: ${a}, ${b}, ${c}, ${d}, ?`;
        answer = `${nextVal} (differences +${step}, +${step * 2}, +${step * 3}, +${step * 4})`;
      } else if (cat === 'Word & Anagram Puzzles') {
        const bank = [
          { clue: 'Unscramble: T S A R A -> Stellar', ans: 'ASTRA' },
          { clue: 'Unscramble: D A L A V -> Maritime / Valad', ans: 'VALAD' },
          { clue: 'Unscramble: S H I F T -> Work hours', ans: 'SHIFT' },
          { clue: 'Unscramble: N O T I C E -> Resignation window', ans: 'NOTICE' },
          { clue: 'Unscramble: L O G I C -> Mental reasoning', ans: 'LOGIC' }
        ];
        const pick = bank[i % bank.length];
        prompt = `${pick.clue} (#${i})`;
        answer = pick.ans;
      } else if (cat === 'Spatial & Pattern Grids') {
        const rot = ((i * 90) % 360) || 360;
        prompt = `A 3x3 grid arrow pointing North rotates ${rot}° clockwise. Which cardinal direction does it face?`;
        const dirs = { 90: 'East', 180: 'South', 270: 'West', 360: 'North' };
        answer = dirs[rot] || 'North';
      } else if (cat === 'Memory & Stroop Reflex') {
        const code = String((i * 73) % 9000 + 1000);
        prompt = `Memorize code "${code}" for 5 seconds, then enter it backwards.`;
        answer = code.split('').reverse().join('');
      } else {
        const n = (i % 7) + 3;
        prompt = `If ${n} machines take ${n} minutes to make ${n} parts, how long do 10 machines take to make 10 parts?`;
        answer = `${n} minutes (each machine takes ${n}m per part)`;
      }

      games.push({ id: i, category: cat, prompt, answer });
    }
    return shuffleSeed ? shuffleArray(games, shuffleSeed) : games;
  }

  function getValadBulletins(state) {
    const orgName = (state && state.org && state.org.name) || 'Valad Infotech';
    const empsCount = ((state && state.employees) || []).length;
    const today = safeTodayStr();
    const custom = Array.isArray(state && state.announcements) ? state.announcements : [];

    const mappedCustom = custom
      .slice()
      .reverse()
      .map((n, idx) => ({
        id: n.id || `bul_${idx}`,
        title: n.title || 'Valad Bulletin Notice',
        tag: n.tag || 'Bulletin',
        postedBy: n.postedBy || 'HR / Management',
        date: String(n.createdAt || today).slice(0, 10),
        body: n.body || ''
      }));

    const defaults = [
      {
        id: 'def_1',
        title: `${orgName} Shift Window: 9:00 AM – 6:30 PM`,
        tag: 'Shift Policy',
        postedBy: 'HR & Operations',
        date: today,
        body: 'Standard office hours are Monday–Friday (Saturday & Sunday Week Off), 9:00 AM to 6:30 PM, tracked automatically by the LAN agent.'
      },
      {
        id: 'def_2',
        title: 'Active Roster & Resignation Notice Rules',
        tag: 'HR Notice',
        postedBy: 'Susan Pereira',
        date: today,
        body: `Currently tracking ${empsCount} staff records. Leave types: Planned Leaves, Sick Leaves, Compensatory Off, and Work From Home. Only Susan Pereira approves or rejects resignations.`
      }
    ];

    return [...mappedCustom, ...defaults];
  }

  function renderValadBulletinsSectionHtml(state) {
    const e = global.AstraState.escapeHtml;
    const canPost =
      global.AstraRouter.isHr(state) ||
      (global.AstraRouter.isTeamLead && global.AstraRouter.isTeamLead(state));
    const bulletins = getValadBulletins(state);

    return `
      <div class="astra-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 dark:border-white/10 pb-3">
          <div>
            <h3 class="text-base font-bold inline-flex items-center gap-2">
              <i data-lucide="megaphone" class="w-4 h-4 astra-accent-text"></i>
              <span>Valad Bulletin & Announcements</span>
            </h3>
            <p class="text-xs astra-muted">Internal notices, shift reminders, and policy updates for ${e((state.org && state.org.name) || 'Valad Infotech')}.</p>
          </div>
          <span class="astra-pill px-2.5 py-1 rounded-full text-xs font-bold">${bulletins.length} Notices</span>
        </div>

        ${
          canPost
            ? `<form id="astra-bulletin-form" class="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-3.5 rounded-2xl border border-black/10 dark:border-white/10 text-xs">
                <input name="title" required placeholder="Announcement headline..." class="sm:col-span-2 px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
                <select name="tag" class="px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">
                  <option value="Bulletin">Bulletin</option>
                  <option value="HR Notice">HR Notice</option>
                  <option value="Advisory">Advisory</option>
                  <option value="Urgent">Urgent</option>
                </select>
                <button type="submit" class="px-4 py-2 rounded-xl font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
                  Post Bulletin
                </button>
                <input name="body" required placeholder="Write announcement details for Valad staff..." class="sm:col-span-4 px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
              </form>`
            : ''
        }

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
          ${bulletins
            .map(
              (b) => `
            <article class="p-4 rounded-2xl border border-black/10 dark:border-white/10 space-y-2">
              <div class="flex items-center justify-between gap-2 text-[11px]">
                <span class="astra-pill px-2 py-0.5 rounded-full font-bold">${e(b.tag)}</span>
                <span class="astra-muted">${e(b.date)}</span>
              </div>
              <h4 class="text-sm font-bold leading-snug">${e(b.title)}</h4>
              <p class="text-xs astra-muted leading-relaxed">${e(b.body)}</p>
              <p class="text-[11px] font-medium astra-accent-text pt-1">Posted by ${e(b.postedBy)}</p>
            </article>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  // --- J.A.R.V.I.S. EXCEL / CSV AUTO-UPDATER FOR SUSAN ---
  function parseExcelOrCsvFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          if (global.XLSX && typeof global.XLSX.read === 'function') {
            const wb = global.XLSX.read(reader.result, { type: 'array' });
            const firstSheet = wb.SheetNames && wb.SheetNames[0];
            if (!firstSheet) return resolve([]);
            const rows = global.XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' });
            return resolve(rows);
          }
          const text = new TextDecoder().decode(reader.result);
          const parsed = global.AstraHrCore && global.AstraHrCore.parseDelimitedRoster
            ? global.AstraHrCore.parseDelimitedRoster(text)
            : { rows: [] };
          return resolve(parsed.rows || []);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    });
  }

  function normKey(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function pickField(row, keys) {
    const entries = Object.entries(row || {});
    for (const k of keys) {
      const target = normKey(k);
      for (const [col, val] of entries) {
        if (normKey(col) === target && String(val ?? '').trim() !== '') {
          return String(val).trim();
        }
      }
    }
    return '';
  }

  function buildJarvisExcelUpdatePlan(rows, fileName, state) {
    const s = state || global.AstraState.getState();
    const cleanNameFn = (global.AstraHrCore && global.AstraHrCore.cleanPersonName) || ((x) => String(x || '').trim());
    const normPhaseFn = (global.AstraHrCore && global.AstraHrCore.normalizePhase) || ((x) => String(x || 'Employee'));
    const emps = s.employees || [];
    const changes = [];
    let matchedRows = 0;

    for (const row of rows || []) {
      const loginId = pickField(row, ['Login ID', 'LoginId', 'login_id', 'ID']);
      const code = pickField(row, ['Employee Code', 'Code', 'emp_code']);
      const rawName = cleanNameFn(pickField(row, ['Employee Name', 'Name', 'Full Name']));
      const emp = emps.find((x) =>
        (loginId && String(x.loginId || '').toLowerCase() === loginId.toLowerCase()) ||
        (code && String(x.employeeCode || '').toLowerCase() === code.toLowerCase()) ||
        (rawName && cleanNameFn(x.name).toLowerCase() === rawName.toLowerCase())
      );
      if (!emp) continue;
      matchedRows += 1;

      const isSusan = cleanNameFn(emp.name).toLowerCase().includes('susan') || String(emp.loginId || '').toLowerCase() === 'sus.pe';
      const fieldMap = [
        { key: 'reportingManager', label: 'Reporting Manager', next: isSusan ? 'Rahul Pandit' : cleanNameFn(pickField(row, ['Reporting Manager', 'Manager', 'Mgr'])) },
        { key: 'department', label: 'Department', next: isSusan ? 'HR' : pickField(row, ['Department', 'Dept']) },
        { key: 'designation', label: 'Designation', next: pickField(row, ['Designation', 'Role', 'Title']) },
        { key: 'hierarchyLevel', label: 'Hierarchy Tier', next: pickField(row, ['Hierarchy Tier', 'Hierarchy Level', 'Tier', 'Level']) },
        { key: 'phase', label: 'Phase', next: pickField(row, ['Phase']) ? normPhaseFn(pickField(row, ['Phase'])) : '' },
        { key: 'status', label: 'Status', next: pickField(row, ['Status']) }
      ];

      for (const f of fieldMap) {
        if (!f.next) continue;
        if (f.key === 'department' && !isSusan && f.next.toLowerCase() === 'hr') f.next = 'Admin';
        const prev = String(emp[f.key] || '').trim();
        if (prev.toLowerCase() !== f.next.toLowerCase()) {
          changes.push({
            employeeId: emp.id,
            loginId: emp.loginId,
            employeeName: cleanNameFn(emp.name),
            field: f.key,
            label: f.label,
            from: prev || '(Blank)',
            to: f.next
          });
        }
      }
    }

    return { fileName, totalRows: (rows || []).length, matchedRows, changes };
  }

  function applyJarvisExcelUpdatePlan(plan) {
    if (!plan) return { ok: false, error: 'No Excel update plan to apply.' };
    const state = global.AstraState.getState();
    const emps = state.employees || [];
    let applied = 0;

    for (const ch of plan.changes || []) {
      const emp = emps.find((x) => x.id === ch.employeeId);
      if (!emp) continue;
      emp[ch.field] = ch.to;
      if (ch.field === 'hierarchyLevel') {
        const acc = (state.accounts || []).find((a) => a.id === emp.id);
        if (acc) acc.hierarchyLevel = ch.to;
      }
      applied += 1;
    }

    if (global.AstraHrCore && typeof global.AstraHrCore.reconcileRosterState === 'function') {
      global.AstraHrCore.reconcileRosterState(state);
    }

    global.AstraState.persistState({
      snapshotLabel: `J.A.R.V.I.S applied ${applied} Excel change(s) from ${plan.fileName}`,
      auditAction: 'JARVIS_EXCEL_UPDATE',
      auditDetail: `Applied ${applied} field update(s) from ${plan.fileName}`
    });

    pendingJarvisExcelPlan = null;
    return { ok: true, applied };
  }

  function renderJarvisExcelUpdaterHtml(state) {
    const s = state || global.AstraState.getState();
    const isSusan = Boolean(global.AstraRouter && global.AstraRouter.isSusan && global.AstraRouter.isSusan(s));
    if (!isSusan) return '';
    const e = global.AstraState.escapeHtml;

    const previewHtml = pendingJarvisExcelPlan
      ? `<div class="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 space-y-2 text-xs">
          <p class="font-bold">Preview: ${e(pendingJarvisExcelPlan.fileName)} (${pendingJarvisExcelPlan.changes.length} change(s) across ${pendingJarvisExcelPlan.matchedRows} matched staff)</p>
          ${
            pendingJarvisExcelPlan.changes.length
              ? `<div class="max-h-36 overflow-y-auto space-y-1">
                  ${pendingJarvisExcelPlan.changes.slice(0, 25).map((c) => `
                    <div class="flex items-center justify-between gap-2 text-[11px] py-0.5 border-b border-black/10 dark:border-white/10">
                      <span class="truncate"><b>${e(c.employeeName)}</b> • ${e(c.label)}</span>
                      <span class="font-mono shrink-0">${e(c.from)} → <b>${e(c.to)}</b></span>
                    </div>
                  `).join('')}
                </div>`
              : `<p class="text-[11px] astra-muted">No field differences detected against current roster.</p>`
          }
          <div class="flex justify-end gap-2 pt-1">
            <button type="button" data-jarvis-excel-action="cancel" class="astra-btn-ghost px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer">Cancel</button>
            <button type="button" data-jarvis-excel-action="apply" class="px-3 py-1 rounded-lg text-[11px] font-bold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Save Changes</button>
          </div>
        </div>`
      : '';

    return `
      <div class="p-3 rounded-2xl border border-black/10 dark:border-white/10 space-y-2 text-xs">
        <div class="flex items-center justify-between gap-2">
          <span class="font-bold">J.A.R.V.I.S Excel Auto-Updater (Susan)</span>
          <label class="astra-btn-ghost px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer">
            Upload Excel/CSV
            <input id="astra-jarvis-excel-input" type="file" accept=".xlsx,.xls,.csv,.txt" class="hidden" />
          </label>
        </div>
        <p class="text-[11px] astra-muted">Upload an edited report/roster sheet (e.g., changed Reporting Managers or Departments) and let J.A.R.V.I.S update the website.</p>
        ${previewHtml}
      </div>
    `;
  }

  function handleJarvisSecretOrChoice(question, state) {
    const clean = String(question || '').trim();
    const lower = clean.toLowerCase();

    if (lower.includes(SECRET_TRIGGER)) {
      secretModePending = true;
      return {
        text: 'Whisper received. I unlocked the News and IQ Games tabs — do you want the MSN-style News feed or the IQ Games?',
        unlockedSecret: true,
        openGames: false,
        showNews: false
      };
    }

    if (secretModePending) {
      if (lower.includes('game') || lower.includes('100') || lower.includes('cognitive') || lower.includes('iq')) {
        secretModePending = false;
        return {
          text: 'Opening the IQ Games arcade now!',
          unlockedSecret: true,
          openGames: true,
          showNews: false
        };
      }
      if (lower.includes('news') || lower.includes('msn') || lower.includes('bulletin')) {
        secretModePending = false;
        return {
          text: 'Opening the MSN-style Visual News feed now!',
          unlockedSecret: true,
          openGames: false,
          showNews: true
        };
      }
    }

    return null;
  }

  function detectNavigationIntent(question) {
    const ql = String(question || '').toLowerCase();
    const wantsNav =
      ql.includes('take me') ||
      ql.includes('go to') ||
      ql.includes('open ') ||
      ql.includes('switch to') ||
      ql.includes('show me');
    if (!wantsNav) return null;

    if (ql.includes('setting')) return { route: '#/settings', label: 'Settings' };
    if (ql.includes('resign')) return { route: '#/resignations', label: 'Resignation Portal' };
    if (ql.includes('attend') || ql.includes('clock') || ql.includes('swipe')) return { route: '#/attendance', label: 'Attendance & Live Status' };
    if (ql.includes('leave')) return { route: '#/leaves', label: 'Leave Tracker' };
    if (ql.includes('team')) return { route: '#/team', label: 'My Team' };
    if (ql.includes('direct') || ql.includes('roster') || ql.includes('staff') || ql.includes('org')) return { route: '#/directory', label: 'Directory & Profiles' };
    if (ql.includes('counsel') || ql.includes('warning') || ql.includes('standing')) return { route: '#/disciplinary', label: 'Standing & Counseling' };
    if (ql.includes('helpdesk') || ql.includes('ticket')) return { route: '#/helpdesk', label: 'HR Helpdesk' };
    if (ql.includes('rollback') || ql.includes('audit')) return { route: '#/rollback', label: '50-Step Rollback & Audit' };
    if (ql.includes('home') || ql.includes('dashboard')) return { route: '#/home', label: 'Home' };
    return null;
  }

  function buildPersonalWarningsAnswer(state, user) {
    if (!user) return 'Please sign in first to check warnings on your profile.';
    const list = (state.counseling || []).filter(
      (c) =>
        c.employeeId === user.userId ||
        String(c.loginId || '').toLowerCase() === String(user.loginId || '').toLowerCase()
    );
    const warningsOnly = list.filter((c) =>
      String(c.warningType || '').toLowerCase().includes('warning') ||
      String(c.actionKind || '').toLowerCase().includes('warning')
    );
    if (!warningsOnly.length) {
      return `There are currently 0 warnings on your account (${user.loginId}).`;
    }
    const breakdown = warningsOnly.map((w) => `${w.warningType || w.actionKind} (${w.scheduledDate || 'N/A'})`).join(', ');
    return `You currently have ${warningsOnly.length} warning record(s) on your account (${user.loginId}): ${breakdown}.`;
  }

  function buildTier1LocalAnswer(question, state) {
    const ql = String(question || '').trim().toLowerCase();
    const user = global.AstraRouter.getCurrentUser(state);
    const emps = state.employees || [];
    const att = state.attendance || [];
    const leaves = state.leaves || [];
    const resigns = state.resignations || [];

    if (
      ql.includes('how many warnings') ||
      ql.includes('warnings on me') ||
      ql.includes('my warnings') ||
      ql.includes('any warning')
    ) {
      return buildPersonalWarningsAnswer(state, user);
    }

    if (ql.includes('my department') || ql.includes('my manager') || ql.includes('reporting manager')) {
      const emp = (user && user.employee) || {};
      return `You are in the ${emp.department || 'Unassigned'} department and report to ${emp.reportingManager || 'Unassigned'}.`;
    }

    if (ql.includes('headcount') || ql.includes('how many employees') || ql.includes('active staff')) {
      const activeCount = emps.filter((x) => x.status !== 'Offboarded').length;
      return `Current roster has ${emps.length} total staff records (${activeCount} active). Shift is Monday–Friday (Sat & Sun Week Off), 9:00 AM – 6:30 PM.`;
    }

    if (ql.includes('resign') || ql.includes('notice period')) {
      const pending = resigns.filter((r) => r.status === 'Pending').length;
      return `Resignation Portal has ${resigns.length} total request(s) (${pending} pending). Probation notice is 2 months; post-probation is 3 months. Only Susan Pereira approves or rejects resignations.`;
    }

    if (ql.includes('leave') || ql.includes('leaves')) {
      const pending = leaves.filter((l) => l.status === 'Pending').length;
      const approved = leaves.filter((l) => l.status === 'Approved').length;
      return `Leave Tracker has ${leaves.length} total request(s) (${pending} pending, ${approved} approved) across Planned Leaves, Sick Leaves, Compensatory Off, and Work From Home.`;
    }

    if (ql.includes('attendance') || ql.includes('present today')) {
      const today = safeTodayStr();
      const todayLogs = att.filter((a) => a.date === today);
      const lateCount = todayLogs.filter((a) => a.status === 'Late').length;
      return `Attendance for ${today}: ${todayLogs.length} Present (${lateCount} Late against 09:00 AM shift + ${state.org.graceMinutes ?? 15}m grace).`;
    }

    return null;
  }

  async function callGeminiModel(modelName, promptText, systemText) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelName
    )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

    const body = {
      systemInstruction: {
        parts: [{ text: systemText }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: String(promptText || '') }]
        }
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 512
      }
    };

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new Error(`HTTP ${resp.status} (${modelName}): ${errText.slice(0, 140)}`);
    }

    const data = await resp.json();
    const parts =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      Array.isArray(data.candidates[0].content.parts)
        ? data.candidates[0].content.parts
        : [];

    const textOut = parts
      .map((p) => (p && typeof p.text === 'string' ? p.text : ''))
      .filter(Boolean)
      .join('\n')
      .trim();

    if (!textOut) {
      throw new Error(`Empty response from ${modelName}`);
    }
    return textOut;
  }

  async function askStandaloneGemini(question, state) {
    const localOverride = buildTier1LocalAnswer(question, state);
    if (localOverride) {
      return localOverride;
    }

    const user = global.AstraRouter && global.AstraRouter.getCurrentUser ? global.AstraRouter.getCurrentUser(state) : null;
    const emp = (user && user.employee) || {};
    const orgName = (state && state.org && state.org.name) || 'Valad Infotech';

    const systemText = [
      `You are J.A.R.V.I.S, a helpful standalone AI assistant inside the ${orgName} portal.`,
      `Answer general questions clearly and concisely, and when asked about the current user or workplace context, use these details:`,
      `User: ${emp.name || (user && user.loginId) || 'Guest'} (${(user && user.loginId) || 'N/A'}), Role: ${(user && user.hierarchyLevel) || 'Employee'}, Department: ${emp.department || 'N/A'}, Reporting Manager: ${emp.reportingManager || 'N/A'}, Workweek: Mon-Fri (Sat & Sun Week Off), Shift: 9:00 AM - 6:30 PM.`,
      `Keep answers direct, accurate, and easy to read.`
    ].join(' ');

    try {
      return await callGeminiModel(GEMINI_PRIMARY_MODEL, question, systemText);
    } catch (_) {
      return await callGeminiModel(GEMINI_FALLBACK_MODEL, question, systemText);
    }
  }

  function renderSettingsAndWindowsView() {
    const state = global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(state);
    const isAdminOrUpper =
      global.AstraRouter.isHr(state) ||
      String((user && user.hierarchyLevel) || '').toLowerCase() === 'upper level';
    const e = global.AstraState.escapeHtml;

    return `
      <div class="space-y-6">
        <form id="astra-change-password-form" class="astra-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div class="sm:col-span-4 pb-1 border-b border-black/10 dark:border-white/10">
            <h3 class="text-sm font-bold">Change My Password</h3>
            <p class="text-xs astra-muted">Updates your account password immediately.</p>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Current Password</label>
            <input type="password" name="currentPassword" required class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">New Password</label>
            <input type="password" name="newPassword" required minlength="4" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Confirm New Password</label>
            <input type="password" name="confirmPassword" required minlength="4" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
          </div>
          <div>
            <button type="submit" class="w-full px-4 py-2 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
              Change Password
            </button>
          </div>
        </form>

        ${
          isAdminOrUpper
            ? `<form id="astra-org-settings-form" class="astra-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div class="sm:col-span-4 pb-1 border-b border-black/10 dark:border-white/10">
                  <h3 class="text-sm font-bold">Organization & Shift Settings (9:00 AM – 6:30 PM)</h3>
                  <p class="text-xs astra-muted">Authorized for HR and Upper Management.</p>
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Organization Name</label>
                  <input name="orgName" value="${e(state.org.name || 'Valad Infotech')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Shift Start</label>
                  <input type="time" name="defaultShiftStart" value="${e(state.org.defaultShiftStart || '09:00')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Shift End</label>
                  <input type="time" name="defaultShiftEnd" value="${e(state.org.defaultShiftEnd || '18:30')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Grace Period (Mins)</label>
                  <input type="number" name="graceMinutes" value="${e(state.org.graceMinutes ?? 15)}" min="0" max="120" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Workweek Schedule</label>
                  <select name="workweek" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs">
                    <option value="Mon - Fri" ${(state.org.workweek || 'Mon - Fri') === 'Mon - Fri' ? 'selected' : ''}>Mon - Fri (Sat & Sun Off)</option>
                    <option value="Mon - Sat" ${state.org.workweek === 'Mon - Sat' ? 'selected' : ''}>Mon - Sat</option>
                    <option value="2nd & 4th Sat Off" ${state.org.workweek === '2nd & 4th Sat Off' ? 'selected' : ''}>2nd & 4th Sat Off</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Auto LAN Presence Sync</label>
                  <select name="autoAttendanceEnabled" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs">
                    <option value="true" ${state.org.autoAttendanceEnabled !== false ? 'selected' : ''}>Enabled</option>
                    <option value="false" ${state.org.autoAttendanceEnabled === false ? 'selected' : ''}>Paused</option>
                  </select>
                </div>
                <div class="sm:col-span-4 flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-black/10 dark:border-white/10">
                  <div class="flex flex-wrap gap-2">
                    <button id="astra-export-json-btn" type="button" class="astra-btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer">Export JSON Backup</button>
                    <label class="astra-btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer">
                      Import JSON Backup
                      <input id="astra-import-json-file" type="file" accept=".json" class="hidden" />
                    </label>
                  </div>
                  <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
                    Save Settings
                  </button>
                </div>
              </form>`
            : ''
        }
      </div>
    `;
  }

  function bindAiNewsAndWindowsEvents(renderFn, showToastFn) {
    const excelInput = document.getElementById('astra-jarvis-excel-input');
    if (excelInput) {
      excelInput.addEventListener('change', async (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        try {
          const rows = await parseExcelOrCsvFile(file);
          pendingJarvisExcelPlan = buildJarvisExcelUpdatePlan(rows, file.name);
          if (showToastFn) showToastFn(`Parsed ${file.name}: ${pendingJarvisExcelPlan.changes.length} update(s) found.`, 'info');
        } catch (err) {
          if (showToastFn) showToastFn(err.message || 'Could not read Excel file.', 'error');
        }
        ev.target.value = '';
        if (renderFn) renderFn();
      });
    }

    document.querySelectorAll('[data-jarvis-excel-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-jarvis-excel-action');
        if (act === 'cancel') {
          pendingJarvisExcelPlan = null;
          if (showToastFn) showToastFn('Cancelled Excel update preview.', 'info');
          if (renderFn) renderFn();
        } else if (act === 'apply') {
          const res = applyJarvisExcelUpdatePlan(pendingJarvisExcelPlan);
          if (showToastFn) showToastFn(res.ok ? `Applied ${res.applied} Excel update(s) to HRMS.` : res.error, res.ok ? 'success' : 'error');
          if (renderFn) renderFn();
        }
      });
    });

    const bulletinForm = document.getElementById('astra-bulletin-form');
    if (bulletinForm) {
      bulletinForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const state = global.AstraState.getState();
        const user = global.AstraRouter.getCurrentUser(state);
        const fd = new FormData(bulletinForm);
        const title = String(fd.get('title') || '').trim();
        const body = String(fd.get('body') || '').trim();
        const tag = String(fd.get('tag') || 'Bulletin').trim();
        if (!title || !body) return;

        state.announcements = Array.isArray(state.announcements) ? state.announcements : [];
        state.announcements.push({
          id: 'bul_' + Date.now(),
          title,
          body,
          tag,
          postedBy: (user && user.employee && user.employee.name) || (user && user.loginId) || 'HR',
          createdAt: new Date().toISOString()
        });

        global.AstraState.persistState({
          snapshotLabel: `Posted bulletin: ${title}`,
          auditAction: 'BULLETIN_POSTED',
          auditDetail: `Posted Valad Bulletin "${title}" [${tag}]`
        });

        bulletinForm.reset();
        if (showToastFn) showToastFn('Valad Bulletin published.', 'success');
        if (renderFn) renderFn();
      });
    }

    const pwdForm = document.getElementById('astra-change-password-form');
    if (pwdForm) {
      pwdForm.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const user = global.AstraRouter.getCurrentUser();
        if (!user) return;
        const fd = new FormData(pwdForm);
        const curPwd = String(fd.get('currentPassword') || '');
        const newPwd = String(fd.get('newPassword') || '');
        const confPwd = String(fd.get('confirmPassword') || '');

        if (newPwd !== confPwd) {
          if (showToastFn) showToastFn('New password and confirmation do not match.', 'error');
          return;
        }
        const res = await global.AstraHrCore.changeUserPassword(user.userId, curPwd, newPwd);
        if (!res.ok) {
          if (showToastFn) showToastFn(res.error, 'error');
          return;
        }
        pwdForm.reset();
        if (showToastFn) showToastFn('Password changed successfully.', 'success');
      });
    }

    const orgForm = document.getElementById('astra-org-settings-form');
    if (orgForm) {
      orgForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const state = global.AstraState.getState();
        const fd = new FormData(orgForm);
        state.org.name = String(fd.get('orgName') || state.org.name || '').trim();
        state.org.defaultShiftStart = fd.get('defaultShiftStart') || '09:00';
        state.org.defaultShiftEnd = fd.get('defaultShiftEnd') || '18:30';
        state.org.graceMinutes = Number(fd.get('graceMinutes')) || 0;
        state.org.workweek = fd.get('workweek') || 'Mon - Fri';
        state.org.autoAttendanceEnabled = fd.get('autoAttendanceEnabled') !== 'false';
        global.AstraState.persistState({
          snapshotLabel: 'Updated settings',
          auditAction: 'SETTINGS_UPDATED',
          auditDetail: 'Updated organization and shift settings (09:00-18:30)'
        });
        if (showToastFn) showToastFn('Settings saved.', 'success');
        if (renderFn) renderFn();
      });
    }

    const exportBtn = document.getElementById('astra-export-json-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const jsonStr = global.AstraState.exportJsonBackup();
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `astra-hrms-backup-${safeTodayStr()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        if (showToastFn) showToastFn('Exported JSON backup.', 'success');
      });
    }

    const importFile = document.getElementById('astra-import-json-file');
    if (importFile) {
      importFile.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            global.AstraState.importJsonBackup(String(reader.result || ''));
            if (showToastFn) showToastFn('Imported JSON backup.', 'success');
            if (renderFn) renderFn();
          } catch (err) {
            if (showToastFn) showToastFn(err.message || 'Invalid JSON backup', 'error');
          }
        };
        reader.readAsText(file);
      });
    }
  }

  global.AstraAiNews = {
    GEMINI_API_KEY,
    GEMINI_PRIMARY_MODEL,
    SECRET_TRIGGER,
    NEWS_PROVIDERS,
    NEWS_GENRES,
    TRADING_TABS,
    getNewsPreferences,
    saveNewsPreferences,
    getMsnCardSvg,
    fetchMsnNewsFeed,
    fetchMarketDatasets,
    build100CognitiveGames,
    getValadBulletins,
    renderValadBulletinsSectionHtml,
    parseExcelOrCsvFile,
    buildJarvisExcelUpdatePlan,
    applyJarvisExcelUpdatePlan,
    renderJarvisExcelUpdaterHtml,
    handleJarvisSecretOrChoice,
    detectNavigationIntent,
    buildPersonalWarningsAnswer,
    buildTier1LocalAnswer,
    askStandaloneGemini,
    renderSettingsAndWindowsView,
    bindAiNewsAndWindowsEvents
  };
})(window);
