(function (global) {
  'use strict';

  const WEBLLM_MODEL_ID = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
  const SECRET_TRIGGER = 'psst i see dead people';
  const NEWS_CACHE_KEY = 'astra_hrms_secret_news_v1';
  const NEWS_TTL_MS = 15 * 60 * 1000;

  let webllmEngine = null;
  let webllmLoadingPromise = null;
  let secretModePending = false;

  const COGNITIVE_GAME_CATEGORIES = [
    'Number Logic & Sequences',
    'Word & Anagram Puzzles',
    'Spatial & Pattern Grids',
    'Memory & Stroop Reflex',
    'Deductive & Truth Riddles'
  ];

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

  async function fetchMsnNewsFeed(state, forceRefresh = false) {
    if (!forceRefresh) {
      try {
        const raw = global.localStorage.getItem(NEWS_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.items) && parsed.items.length && Date.now() - parsed.ts < NEWS_TTL_MS) {
            return { items: parsed.items, stage: 'Stage 1: Live Visual Feeds', fromCache: true };
          }
        }
      } catch (_) {}
    }

    const feeds = [
      { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', source: 'BBC World', category: 'World' },
      { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', source: 'BBC Tech', category: 'Tech' },
      { url: 'https://feeds.bbci.co.uk/news/business/rss.xml', source: 'BBC Business', category: 'Business' }
    ];

    const collected = [];
    for (const f of feeds) {
      try {
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(f.url)}`;
        const resp = await fetch(apiUrl);
        if (!resp.ok) continue;
        const data = await resp.json();
        const items = Array.isArray(data.items) ? data.items : [];
        for (const it of items.slice(0, 5)) {
          const rawImg = (it.thumbnail || (it.enclosure && it.enclosure.link) || '').trim();
          const hiResImg = rawImg ? rawImg.replace(/\/ace\/(standard|ws)\/240\//i, '/ace/$1/800/') : '';
          collected.push({
            title: String(it.title || '').trim(),
            summary: String(it.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 170),
            url: String(it.link || '').trim(),
            source: f.source,
            category: f.category,
            publishedAt: String(it.pubDate || '').slice(0, 16) || 'Today',
            imageUrl: hiResImg || getMsnCardSvg(f.category, collected.length)
          });
        }
      } catch (_) {}
    }

    if (collected.length) {
      try {
        global.localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({ ts: Date.now(), items: collected }));
      } catch (_) {}
      return { items: collected, stage: 'Stage 1: Live Visual Feeds', fromCache: false };
    }

    // Offline LAN fallback: turn Valad Bulletins + global briefing cards into MSN visual cards
    const bulletins = getValadBulletins(state);
    const fallbackCards = bulletins.map((b, idx) => ({
      title: b.title,
      summary: b.body,
      url: '',
      source: b.postedBy,
      category: b.tag,
      publishedAt: b.date,
      imageUrl: getMsnCardSvg(b.tag, idx)
    }));
    return { items: fallbackCards, stage: 'Offline LAN Visual Deck', fromCache: false };
  }

  function build100CognitiveGames() {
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
    return games;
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
        body: 'Standard office hours are 9:00 AM to 6:30 PM. First daily PC unlock/boot around 9:00 AM or first portal sign-in locks your Present mark.'
      },
      {
        id: 'def_2',
        title: `Active Roster & Resignation Notice Rules`,
        tag: 'HR Notice',
        postedBy: 'Susan Pereira',
        date: today,
        body: `Currently tracking ${empsCount} staff records. Probation notice period is 2 months; post-probation notice period is 3 months. Only Susan Pereira approves/rejects/extends resignations.`
      },
      {
        id: 'def_3',
        title: 'Shared LAN Presence & Background Hosting',
        tag: 'IT Advisory',
        postedBy: 'IT Team',
        date: today,
        body: 'Deploy VITS_Presence.ps1 on the shared LAN folder for 9:00 AM background check-ins, and use Start_Astra_LAN.ps1 so 192.168.1.143:8080 stays reachable after closing VS Code.'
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
              <span>Valad Bulletin &amp; Announcements</span>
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
                  <option value="IT Advisory">IT Advisory</option>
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

  function renderSecretGamesModalHtml() {
    const e = global.AstraState.escapeHtml;
    const games = build100CognitiveGames();
    return `
      <div id="astra-secret-games-panel" class="astra-card p-5 border-2 border-purple-500/40 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 dark:border-white/10 pb-3">
          <div>
            <h3 class="text-sm font-bold">100 Small Cognitive Games (Unlocked)</h3>
            <p class="text-xs astra-muted">Quick micro-puzzles across 5 cognitive categories. Click any card to reveal its solution.</p>
          </div>
          <button type="button" data-action="close-secret-games" class="astra-btn-ghost px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer">
            Hide Games
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-96 overflow-y-auto pr-1 text-xs">
          ${games
            .map(
              (g) => `
            <div data-reveal-game="${g.id}" class="p-3 rounded-xl border border-black/10 dark:border-white/10 hover:border-teal-500/50 cursor-pointer space-y-1.5">
              <div class="flex items-center justify-between text-[10px] font-bold astra-accent-text">
                <span>GAME #${g.id}</span>
                <span class="astra-muted">${e(g.category)}</span>
              </div>
              <p class="font-medium leading-snug">${e(g.prompt)}</p>
              <p id="astra-game-ans-${g.id}" class="hidden text-[11px] font-bold text-emerald-700 dark:text-emerald-300 pt-1 border-t border-black/10 dark:border-white/10">
                Answer: ${e(g.answer)}
              </p>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function handleJarvisSecretOrChoice(question, state) {
    const clean = String(question || '').trim();
    const lower = clean.toLowerCase();

    if (lower.includes(SECRET_TRIGGER)) {
      secretModePending = true;
      return {
        text: 'Whisper received. I unlocked the News tab between Home and Valad Bulletin — do you want the MSN-style News feed or the 100 Small Cognitive Games?',
        unlockedSecret: true,
        openGames: false,
        showNews: false
      };
    }

    if (secretModePending) {
      if (lower.includes('game') || lower.includes('100') || lower.includes('cognitive')) {
        secretModePending = false;
        return {
          text: 'Launching the 100 Small Cognitive Games deck on your workspace now!',
          unlockedSecret: true,
          openGames: true,
          showNews: false
        };
      }
      if (lower.includes('news') || lower.includes('msn') || lower.includes('bulletin')) {
        secretModePending = false;
        return {
          text: 'Opening the MSN-style Visual News tab right between Home and Valad Bulletin!',
          unlockedSecret: true,
          openGames: false,
          showNews: true
        };
      }
    }

    return null;
  }

  function buildTier1LocalAnswer(question, state) {
    const secret = handleJarvisSecretOrChoice(question, state);
    if (secret) return secret.text;

    const q = String(question || '').trim();
    const ql = q.toLowerCase();
    const user = global.AstraRouter.getCurrentUser(state);
    const emps = state.employees || [];
    const att = state.attendance || [];
    const leaves = state.leaves || [];
    const resigns = state.resignations || [];

    if (!user) {
      return 'Please sign in first so I can answer using your role-scoped Astra HRMS data.';
    }

    if (ql.includes('headcount') || ql.includes('how many') || ql.includes('employees') || ql.includes('staff')) {
      const activeCount = emps.filter((e) => e.status !== 'Offboarded').length;
      return `Current roster has ${emps.length} total employee record(s) (${activeCount} active). Shift is 9:00 AM – 6:30 PM.`;
    }

    if (ql.includes('resign') || ql.includes('notice')) {
      const pending = resigns.filter((r) => r.status === 'Pending').length;
      return `Resignation Portal has ${resigns.length} total request(s) (${pending} Pending). Probation notice is 2 months; post-probation is 3 months. Only Susan Pereira approves, rejects, or extends resignations.`;
    }

    if (ql.includes('leave') || ql.includes('leaves')) {
      const pending = leaves.filter((l) => l.status === 'Pending').length;
      const approved = leaves.filter((l) => l.status === 'Approved').length;
      return `Leave Tracker summary — ${leaves.length} total request(s) (${pending} Pending, ${approved} Approved).`;
    }

    if (ql.includes('attendance') || ql.includes('clock') || ql.includes('late') || ql.includes('present')) {
      const today = safeTodayStr();
      const todayLogs = att.filter((a) => a.date === today);
      const lateCount = todayLogs.filter((a) => a.status === 'Late').length;
      return `Attendance for ${today} — ${todayLogs.length} Present (${lateCount} Late against 09:00 AM shift + ${state.org.graceMinutes ?? 15}m grace).`;
    }

    if (ql.includes('draft') || ql.includes('notice') || ql.includes('policy') || ql.includes('memo') || ql.includes('bulletin')) {
      return `Draft Bulletin (${state.org.name || 'Valad Infotech'}): "${q}" — Ready to post under Valad Bulletin & Announcements.`;
    }

    return `Logged in as ${user.loginId} (${user.role}) at ${state.org.name || 'Valad Infotech'}. Shift is 9:00 AM – 6:30 PM. Ask me about headcount, 9 AM attendance, leaves, resignations, or bulletins.`;
  }

  async function checkWebGpuCapability() {
    const secure = Boolean(global.isSecureContext);
    const hasGpu = Boolean(global.navigator && global.navigator.gpu);
    if (!secure) {
      return {
        supported: false,
        reason: 'Browser WebGPU requires HTTPS or localhost. On plain LAN HTTP, J.A.R.V.I.S runs locally.'
      };
    }
    if (!hasGpu) {
      return {
        supported: false,
        reason: 'navigator.gpu is not available in this browser.'
      };
    }
    try {
      const adapter = await global.navigator.gpu.requestAdapter();
      if (!adapter) {
        return { supported: false, reason: 'No WebGPU adapter returned.' };
      }
      return { supported: true, reason: 'WebGPU adapter available.' };
    } catch (err) {
      return {
        supported: false,
        reason: `WebGPU check error: ${err && err.message ? err.message : String(err)}`
      };
    }
  }

  async function runTier2WebLlm(promptText, onProgress) {
    const cap = await checkWebGpuCapability();
    if (!cap.supported) {
      throw new Error(cap.reason);
    }

    if (!webllmEngine) {
      if (!webllmLoadingPromise) {
        webllmLoadingPromise = (async () => {
          const mod = await import('https://esm.run/@mlc-ai/web-llm');
          const createEngine = mod.CreateMLCEngine || mod.createMLCEngine;
          if (typeof createEngine !== 'function') {
            throw new Error('WebLLM engine factory not found in module');
          }
          const engine = await createEngine(WEBLLM_MODEL_ID, {
            initProgressCallback: (report) => {
              if (typeof onProgress === 'function' && report && report.text) {
                onProgress(report.text);
              }
            }
          });
          webllmEngine = engine;
          return engine;
        })();
      }
      await webllmLoadingPromise;
    }

    const completion = await webllmEngine.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are J.A.R.V.I.S, the AI assistant for VITS Astra HRMS at Valad Infotech (shift 9:00 AM - 6:30 PM). Keep responses concise and practical.'
        },
        { role: 'user', content: String(promptText || '') }
      ],
      temperature: 0.3,
      max_tokens: 300
    });

    const reply =
      completion &&
      completion.choices &&
      completion.choices[0] &&
      completion.choices[0].message &&
      completion.choices[0].message.content;

    return String(reply || 'No response generated.');
  }

  function buildUltraLightPresenceScript() {
    return [
      '$ErrorActionPreference = "SilentlyContinue"',
      '$shareDir = Split-Path -Parent $MyInvocation.MyCommand.Path',
      '$outDir = Join-Path $shareDir "presence_logs"',
      'if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }',
      '$now = Get-Date',
      '$today = $now.ToString("yyyy-MM-dd")',
      '$user = $env:USERNAME',
      '$pc = $env:COMPUTERNAME',
      '$logFile = Join-Path $outDir "$today.json"',
      '$records = @()',
      'if (Test-Path $logFile) { try { $records = @(Get-Content -Raw $logFile | ConvertFrom-Json) } catch { $records = @() } }',
      '$existing = $records | Where-Object { $_.pc -eq $pc -and $_.date -eq $today } | Select-Object -First 1',
      'if (-not $existing) {',
      '  $firstSeen = $now.ToString("o")',
      '  $statusMark = if ($now.Hour -gt 9 -or ($now.Hour -eq 9 -and $now.Minute -gt 15)) { "Late" } else { "On Time" }',
      '  $records += [PSCustomObject]@{ date=$today; pc=$pc; windowsUser=$user; loginId=""; activity="Present"; statusMark=$statusMark; firstSeen=$firstSeen; lastSeen=$firstSeen; source="lan-9am-pc-unlock" }',
      '} else {',
      '  $existing.lastSeen = $now.ToString("o")',
      '  $existing.activity = "Present"',
      '}',
      '$records | ConvertTo-Json -Depth 3 | Set-Content -Path $logFile -Encoding UTF8'
    ].join('\r\n');
  }

  function buildWindowsStartupArtifacts(targetUrl) {
    const cleanUrl = String(targetUrl || 'http://192.168.1.143:8080/').trim();
    const folderPath = 'C:\\Users\\Karan.Lavate\\SOFTWARES\\Astra HRMS';

    const detachedLanServerPs1 = [
      `$root = "${folderPath}"`,
      '$port = 8080',
      '$existing = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue',
      'if (-not $existing) {',
      '  Start-Process -FilePath "python" -ArgumentList "-m http.server $port --bind 0.0.0.0" -WorkingDirectory $root -WindowStyle Hidden',
      '}'
    ].join('\r\n');

    const batScript = [
      '@echo off',
      'REM VITS Astra HRMS — Detached LAN Server + Browser Launcher',
      `start "" /min powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "${folderPath}\\Start_Astra_LAN.ps1"`,
      `start "" "${cleanUrl}"`,
      'exit /b 0'
    ].join('\r\n');

    const regScript = [
      'Windows Registry Editor Version 5.00',
      '',
      '[HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Run]',
      `"VITSAstraHRMS"="cmd.exe /c start \\"\\" /min powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File \\"${folderPath}\\\\Start_Astra_LAN.ps1\\""`
    ].join('\r\n');

    return { cleanUrl, batScript, regScript, detachedLanServerPs1 };
  }

  function renderSettingsAndWindowsView() {
    const state = global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(state);
    const isAdminOrUpper =
      global.AstraRouter.isHr(state) ||
      String((user && user.hierarchyLevel) || '').toLowerCase() === 'upper level';
    const e = global.AstraState.escapeHtml;
    const defaultUrl =
      (state.org && state.org.lanSubnetNote) ||
      'http://192.168.1.143:8080/';
    const artifacts = buildWindowsStartupArtifacts(defaultUrl);
    const presenceScript = buildUltraLightPresenceScript();

    return `
      <div class="space-y-6">
        <form id="astra-change-password-form" class="astra-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div class="sm:col-span-4 pb-1 border-b border-black/10 dark:border-white/10">
            <h3 class="text-sm font-bold">Change My Password</h3>
            <p class="text-xs astra-muted">Updates your per-user salted SHA-256 credential immediately.</p>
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
                  <h3 class="text-sm font-bold">Organization, Shift (9:00 AM – 6:30 PM) &amp; LAN Configuration</h3>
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
                    <option value="Mon - Sat" ${(state.org.workweek || 'Mon - Sat') === 'Mon - Sat' ? 'selected' : ''}>Mon - Sat</option>
                    <option value="Mon - Fri" ${state.org.workweek === 'Mon - Fri' ? 'selected' : ''}>Mon - Fri</option>
                    <option value="2nd & 4th Sat Off" ${state.org.workweek === '2nd & 4th Sat Off' ? 'selected' : ''}>2nd &amp; 4th Sat Off</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Auto 9:00 AM / Login Present</label>
                  <select name="autoAttendanceEnabled" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs">
                    <option value="true" ${state.org.autoAttendanceEnabled !== false ? 'selected' : ''}>Enabled</option>
                    <option value="false" ${state.org.autoAttendanceEnabled === false ? 'selected' : ''}>Manual Only</option>
                  </select>
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-xs font-semibold mb-1">LAN URL (e.g. http://192.168.1.143:8080/)</label>
                  <input id="astra-win-url-input" name="lanSubnetNote" value="${e(defaultUrl)}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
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
                    Save HRMS Settings
                  </button>
                </div>
              </form>`
            : ''
        }

        <div class="astra-card p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold">Ultra-Light 9:00 AM PC Unlock / Boot Presence File (VITS_Presence.ps1)</h3>
              <p class="text-xs astra-muted">Drop into your shared LAN folder and schedule at 9:00 AM / Workstation Unlock so the first PC check-in of the day counts as Present.</p>
            </div>
            <button type="button" data-action="download-presence-script" class="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
              Download VITS_Presence.ps1
            </button>
          </div>
          <pre class="p-3 rounded-xl bg-black/10 dark:bg-white/5 text-xs overflow-x-auto font-mono">${e(presenceScript)}</pre>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="astra-card p-4 space-y-2">
            <h3 class="text-sm font-bold">Detached Background LAN Host (Start_Astra_LAN.ps1)</h3>
            <p class="text-xs astra-muted">Keeps <code>http://192.168.1.143:8080</code> alive even after closing VS Code or pressing <code>Ctrl + C</code>.</p>
            <pre class="p-3 rounded-xl bg-black/10 dark:bg-white/5 text-xs overflow-x-auto font-mono">${e(artifacts.detachedLanServerPs1)}</pre>
          </div>

          <div class="astra-card p-4 space-y-2">
            <h3 class="text-sm font-bold">Windows Startup Launcher (.bat) &amp; HKCU (.reg)</h3>
            <p class="text-xs astra-muted">Auto-starts the detached LAN server on sign-in.</p>
            <pre id="astra-bat-preview" class="p-3 rounded-xl bg-black/10 dark:bg-white/5 text-xs overflow-x-auto font-mono">${e(artifacts.batScript)}</pre>
            <pre id="astra-reg-preview" class="p-3 rounded-xl bg-black/10 dark:bg-white/5 text-xs overflow-x-auto font-mono">${e(artifacts.regScript)}</pre>
          </div>
        </div>
      </div>
    `;
  }

  function bindAiNewsAndWindowsEvents(renderFn, showToastFn) {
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
        state.org.workweek = fd.get('workweek') || 'Mon - Sat';
        state.org.autoAttendanceEnabled = fd.get('autoAttendanceEnabled') !== 'false';
        state.org.lanSubnetNote = String(fd.get('lanSubnetNote') || '').trim();
        global.AstraState.persistState({
          snapshotLabel: 'Updated HRMS settings',
          auditAction: 'SETTINGS_UPDATED',
          auditDetail: 'Updated HRMS shift (09:00-18:30) and LAN configuration'
        });
        if (showToastFn) showToastFn('HRMS settings saved.', 'success');
        if (renderFn) renderFn();
      });
    }

    const winUrlInput = document.getElementById('astra-win-url-input');
    if (winUrlInput) {
      winUrlInput.addEventListener('input', () => {
        const art = buildWindowsStartupArtifacts(winUrlInput.value);
        const batEl = document.getElementById('astra-bat-preview');
        const regEl = document.getElementById('astra-reg-preview');
        if (batEl) batEl.textContent = art.batScript;
        if (regEl) regEl.textContent = art.regScript;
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
    WEBLLM_MODEL_ID,
    SECRET_TRIGGER,
    getMsnCardSvg,
    fetchMsnNewsFeed,
    getValadBulletins,
    renderValadBulletinsSectionHtml,
    renderSecretGamesModalHtml,
    handleJarvisSecretOrChoice,
    buildTier1LocalAnswer,
    checkWebGpuCapability,
    runTier2WebLlm,
    buildUltraLightPresenceScript,
    buildWindowsStartupArtifacts,
    renderSettingsAndWindowsView,
    bindAiNewsAndWindowsEvents
  };
})(window);
