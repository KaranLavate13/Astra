(function (global) {
  'use strict';

  const SECRET_UNLOCK_KEY = 'astra_hrms_secret_unlocked_v1';
  const GUIDE_DONE_KEY = 'astra_hrms_guide_dismissed_v1';
  const GAMES_PER_PAGE = 8;
  const WARNING_TYPES = ['Verbal', 'Recorded', 'Warning Letter - I', 'Warning Letter - II', 'Final Warning Letter'];

  const GUIDE_STEPS = [
    { title: 'Menu & Tabs', desc: 'Click the top-left emblem to open or close the navigation menu, and use the top-right sub-tabs on Home or Directory to switch sections fast.', targetRoute: '#/home', openSidebar: true },
    { title: 'Attendance & Leaves', desc: 'Mark Present or Clock Out for the 9:00 AM – 6:30 PM shift in Attendance, and submit or review leave requests in Leave Tracker.', targetRoute: '#/attendance', openSidebar: false },
    { title: 'Resignations & Counseling', desc: 'Submit resignations with live 2-month (probation) or 3-month (completed) Last Working Day previews, or log counseling & warnings in Standing & Counseling.', targetRoute: '#/resignations', openSidebar: false },
    { title: 'J.A.R.V.I.S Chat & Excel Tabs', desc: 'Click J.A.R.V.I.S to open the right-hand chat drawer with instant typing focus, ask questions, switch to Excel Tabs for CSV exports, or use the secret phrase to unlock News & IQ Games.', targetRoute: null, openSidebar: false, openJarvis: true },
    { title: 'Settings & Theme', desc: 'Change your password, update shift/org settings (for HR/Upper Level), export/import JSON backups, and toggle between Light and Dark glass themes anytime.', targetRoute: '#/settings', openSidebar: false, openJarvis: false }
  ];

  let homeSectionTab = 'dashboard';
  let secretUnlocked = false;
  let guideOpen = false;
  let guideStepIndex = 0;
  let newsSubTab = 'top';
  let newsCustomizeOpen = false;
  let newsGenreFilter = 'All';
  let activeTradingTab = 'indian';
  let marketDatasetsCache = null;
  let iqCategoryFilter = 'All';
  let iqCurrentPage = 1;
  let iqShuffleSeed = 0;
  const revealedGameIds = new Set();
  let jarvisDrawerOpen = false;
  let jarvisActiveTab = 'chat';
  let jarvisMessages = [];
  let liveClockTimer = null;
  let globalListenersBound = false;

  const displayNameOf = (n) => String(n || '').trim() || 'Team Member';
  const uid = (p) => `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  function applyMumbaiHeaderLocation() {
    const scrub = (root) => {
      const walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && /KANJURMARG\s*DMART/i.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(/KANJURMARG\s*DMART/gi, 'MUMBAI, INDIA');
        }
      }
    };
    if (document.body) scrub(document.body);
    if (!global._astraLocObserver && document.body) {
      global._astraLocObserver = new MutationObserver(() => scrub(document.body));
      global._astraLocObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }

  function safeInitials(rawName) {
    if (global.AstraHrCore && typeof global.AstraHrCore.getInitials === 'function') return global.AstraHrCore.getInitials(rawName);
    const parts = String(rawName || 'U').trim().split(/\s+/).filter(Boolean);
    return !parts.length ? 'U' : parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function isSusanOrHr(state) {
    return Boolean(global.AstraRouter && (global.AstraRouter.isHr(state) || (global.AstraRouter.isSusan && global.AstraRouter.isSusan(state))));
  }

  function isManagerOrAbove(state) {
    const user = global.AstraRouter && global.AstraRouter.getCurrentUser ? global.AstraRouter.getCurrentUser(state) : null;
    if (!user) return false;
    if (isSusanOrHr(state)) return true;
    return ['manager', 'upper level', 'upper_level'].includes(String(user.hierarchyLevel || '').trim().toLowerCase());
  }

  function getAssignedReporteesForUser(state, user) {
    const emps = state.employees || [];
    if (!user) return [];
    const emp = user.employee || emps.find((x) => x.id === user.userId) || {};
    const myName = String(emp.name || '').trim().toLowerCase();
    const myLogin = String(user.loginId || '').trim().toLowerCase();
    return emps.filter((m) => {
      if (m.id === user.userId) return false;
      const mgr = String(m.reportingManager || '').trim().toLowerCase();
      return mgr && ((myName && (mgr === myName || mgr.includes(myName) || myName.includes(mgr))) || (myLogin && mgr === myLogin));
    });
  }

  function isHideSecretCommand(text) {
    const t = String(text || '').trim().toLowerCase();
    return ['hide', 'hide it'].includes(t) || ['hide news', 'hide game', 'hide tab', 'hide secret', 'lock news', 'lock game', 'close news', 'close game'].some((k) => t.includes(k));
  }

  const readFlag = (key) => { try { return global.localStorage.getItem(key) === '1'; } catch (_) { return false; } };
  const writeFlag = (key, enabled) => { try { if (enabled) global.localStorage.setItem(key, '1'); else global.localStorage.removeItem(key); } catch (_) {} };
  const saveSecretUnlockState = (val) => { secretUnlocked = Boolean(val); writeFlag(SECRET_UNLOCK_KEY, secretUnlocked); };
  const markGuideDismissed = () => { guideOpen = false; writeFlag(GUIDE_DONE_KEY, true); };

  function setSidebarCollapsed(collapsed) {
    const sidebar = document.getElementById('astra-sidebar');
    const btn = document.getElementById('astra-menu-btn');
    if (!sidebar) return;
    sidebar.classList.toggle('is-collapsed', Boolean(collapsed));
    if (btn) btn.setAttribute('aria-expanded', String(!collapsed));
  }

  function focusJarvisInputSoon() {
    if (!jarvisDrawerOpen || jarvisActiveTab !== 'chat') return;
    global.requestAnimationFrame(() => {
      const input = document.getElementById('astra-jarvis-chat-input');
      if (input) input.focus();
    });
  }

  function showToast(message, type = 'info') {
    const stack = document.getElementById('astra-toast-stack');
    if (!stack) return;
    const toast = document.createElement('div');
    const accent = type === 'error' ? 'border-rose-500/50 text-rose-800 dark:text-rose-200' : type === 'success' ? 'border-emerald-500/50 text-emerald-800 dark:text-emerald-200' : 'border-teal-500/40';
    toast.className = `astra-overlay-surface pointer-events-auto rounded-2xl px-4 py-3 text-xs font-medium border ${accent}`;
    toast.textContent = String(message || '');
    stack.appendChild(toast);
    global.setTimeout(() => toast.remove(), 4200);
  }

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      try { global.lucide.createIcons(); } catch (_) {}
    }
  }

  function applyTheme(themeName) {
    const next = themeName === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    document.querySelectorAll('.astra-theme-label').forEach((el) => { el.textContent = next === 'dark' ? 'Dark' : 'Light'; });
    if (global.AstraState && typeof global.AstraState.getState === 'function') {
      const state = global.AstraState.getState();
      if (state && state.meta && state.meta.theme !== next) {
        state.meta.theme = next;
        global.AstraState.persistState({ skipSnapshot: true });
      }
    }
  }

  function getGreetingByHour() {
    const hr = new Date().getHours();
    return hr < 12 ? 'Good Morning' : hr < 17 ? 'Good Afternoon' : 'Good Evening';
  }

  function formatLiveClockParts() {
    const now = new Date();
    return {
      dateLabel: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }),
      dayLabel: now.toLocaleDateString('en-US', { weekday: 'long' }),
      clockText: `${String(now.getHours()).padStart(2, '0')} : ${String(now.getMinutes()).padStart(2, '0')} : ${String(now.getSeconds()).padStart(2, '0')}`
    };
  }

  function startLiveClockLoop() {
    if (liveClockTimer) return;
    liveClockTimer = global.setInterval(() => {
      const el = document.getElementById('astra-live-clock');
      if (el) el.textContent = formatLiveClockParts().clockText;
    }, 1000);
  }

  function downloadExcelCsv(filename, headers, rows) {
    const bom = String.fromCharCode(0xfeff);
    const csv = [headers, ...rows].map((r) => r.map(global.AstraState.escapeCsvCell).join(',')).join('\r\n');
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  function getExportSuggestionsForUser(state) {
    const user = global.AstraRouter.getCurrentUser(state);
    const isHr = global.AstraRouter.isHr(state);
    const lvl = String((user && user.hierarchyLevel) || '').toLowerCase();
    const isMgmt = isHr || ['manager', 'upper level'].includes(lvl) || global.AstraRouter.isTeamLead(state);
    const out = [];

    if (isHr || isMgmt) {
      out.push(
        { key: 'hr_roster', title: 'Employee Roster & Login IDs', desc: 'All Valad staff with departments, reporting managers, and First3.Last2 IDs.' },
        { key: 'hr_attendance', title: 'Daily & Historical Attendance Log', desc: '09:00 AM shift check-ins and Present / Late status.' },
        { key: 'hr_leaves', title: 'Leave Tracker & Approvals', desc: 'All leave requests, dates, reasons, approval status, and approvers.' },
        { key: 'hr_resignations', title: 'Resignations & Notice Periods', desc: 'On Spot, Early Release, and Whole Notice Period requests with Susan decisions.' },
        { key: 'hr_counseling', title: 'Standing, Counseling & Warnings Log', desc: 'Corrective counseling tasks, appointments, letters, and warning records.' }
      );
    }
    if (isMgmt) out.push({ key: 'mgmt_dept_summary', title: 'Department & Tier Headcount Summary', desc: 'Headcount rollup by department and hierarchy tier.' });
    if (isHr) out.push({ key: 'hr_audit', title: 'Audit & Change Trail', desc: 'Timestamped actions, actors, and system changes.' });
    if (!out.length) {
      out.push(
        { key: 'self_attendance', title: 'My Attendance & Swipe History', desc: 'Your personal 09:00 AM – 06:30 PM attendance logs.' },
        { key: 'self_resignations', title: 'My Resignation & Notice Status', desc: 'Your submitted resignation type, requested LWD, and status.' }
      );
    }
    return out;
  }

  function exportReportByKey(reportKey, state) {
    const today = global.AstraHrCore.todayLocalDateStr();
    const user = global.AstraRouter.getCurrentUser(state);
    const specs = {
      hr_roster: [`valad-employee-roster-${today}.csv`, ['Login ID', 'Employee Name', 'Employee Code', 'Department', 'Designation', 'Hierarchy Tier', 'Reporting Manager', 'DOJ', 'Status'], (state.employees || []).map((m) => [m.loginId, displayNameOf(m.name), m.employeeCode, m.department, m.designation, m.hierarchyLevel, displayNameOf(m.reportingManager), m.doj, m.status]), 'Employee Roster & Login IDs'],
      hr_attendance: [`valad-attendance-${today}.csv`, ['Date', 'Login ID', 'Employee Name', 'Department', 'First In', 'Clock Out', 'Status', 'Source'], (state.attendance || []).map((a) => [a.date, a.loginId, displayNameOf(a.employeeName), a.department, a.clockInFormatted, a.clockOutFormatted || '', a.status, a.source || 'portal']), 'Daily & Historical Attendance Log'],
      hr_leaves: [`valad-leaves-${today}.csv`, ['Login ID', 'Employee Name', 'Leave Type', 'From Date', 'To Date', 'Reason', 'Status', 'Decided By'], (state.leaves || []).map((l) => [l.loginId, displayNameOf(l.employeeName), l.leaveType, l.fromDate, l.toDate, l.reason, l.status, l.decidedBy || '']), 'Leave Tracker & Approvals'],
      hr_resignations: [`valad-resignations-${today}.csv`, ['Login ID', 'Employee Name', 'Resignation Type', 'Requested LWD', 'Reason', 'Status', 'Decided By'], (state.resignations || []).map((r) => [r.loginId, displayNameOf(r.employeeName), r.resignationType, r.requestedLwd, r.reason, r.status, r.decidedBy || '']), 'Resignations & Notice Periods'],
      self_resignations: [`my-resignations-${today}.csv`, ['Login ID', 'Employee Name', 'Resignation Type', 'Requested LWD', 'Reason', 'Status', 'Decided By'], (state.resignations || []).filter((r) => r.employeeId === (user && user.userId)).map((r) => [r.loginId, displayNameOf(r.employeeName), r.resignationType, r.requestedLwd, r.reason, r.status, r.decidedBy || '']), 'Resignations & Notice Periods'],
      hr_counseling: [`valad-standing-counseling-${today}.csv`, ['Date', 'Login ID', 'Employee Name', 'Action Kind', 'Warning Type', 'Subject', 'Details', 'Attachment', 'Status', 'Issued By'], (state.counseling || []).map((c) => [c.scheduledDate || '', c.loginId, displayNameOf(c.employeeName), c.actionKind || 'Warning', c.warningType || '-', c.subject || '', c.notes || '', c.attachmentName || '', c.status || 'Open', c.issuedBy || 'Susan Pereira']), 'Standing, Counseling & Warnings Log'],
      hr_audit: [`valad-audit-log-${today}.csv`, ['Timestamp', 'Actor', 'Role', 'Action', 'Detail'], (state.auditLog || []).map((x) => [x.timestamp, x.actor, x.role, x.action, x.detail]), 'Audit & Change Trail']
    };

    if (specs[reportKey]) {
      const [file, headers, rows, title] = specs[reportKey];
      downloadExcelCsv(file, headers, rows);
      return title;
    }
    if (reportKey === 'mgmt_dept_summary') {
      const map = new Map();
      for (const emp of state.employees || []) {
        const key = `${emp.department || 'Unassigned'} | ${emp.hierarchyLevel || 'Employee'}`;
        map.set(key, (map.get(key) || 0) + 1);
      }
      downloadExcelCsv(`valad-headcount-summary-${today}.csv`, ['Department', 'Hierarchy Tier', 'Headcount'], Array.from(map.entries()).map(([k, n]) => [...k.split(' | '), n]));
      return 'Department & Tier Headcount Summary';
    }
    const myLogs = (state.attendance || []).filter((a) => a.employeeId === (user && user.userId));
    downloadExcelCsv(`my-attendance-${today}.csv`, ['Date', 'First In', 'Clock Out', 'Status'], myLogs.map((a) => [a.date, a.clockInFormatted, a.clockOutFormatted || '', a.status]));
    return 'My Attendance & Swipe History';
  }

  function renderGuideOverlay(state) {
    const container = document.getElementById('astra-guide-container');
    if (!container) return;
    const user = global.AstraRouter && global.AstraRouter.getCurrentUser ? global.AstraRouter.getCurrentUser(state) : null;
    if (!user || !guideOpen) { container.innerHTML = ''; return; }
    const total = GUIDE_STEPS.length;
    const idx = Math.max(0, Math.min(total - 1, guideStepIndex));
    const step = GUIDE_STEPS[idx];
    const e = global.AstraState.escapeHtml;
    container.innerHTML = `
      <div id="astra-guide-modal" class="fixed bottom-20 right-4 z-50 w-80 sm:w-96 astra-popup-surface p-4 space-y-3 shadow-2xl">
        <div class="flex items-center justify-between gap-2">
          <span class="astra-pill px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">Step ${idx + 1} of ${total}</span>
          <button type="button" data-action="skip-guide" class="text-xs font-semibold astra-muted hover:text-white cursor-pointer">Skip</button>
        </div>
        <div class="space-y-1">
          <h4 class="text-sm font-extrabold">${e(step.title)}</h4>
          <p class="text-xs astra-muted leading-relaxed">${e(step.desc)}</p>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-white/15">
          <div class="flex items-center gap-1.5">${GUIDE_STEPS.map((_, i) => `<span class="h-1.5 rounded-full transition-all ${i === idx ? 'w-5 bg-teal-400' : 'w-1.5 bg-white/30'}"></span>`).join('')}</div>
          <div class="flex items-center gap-1.5">
            ${idx > 0 ? `<button type="button" data-action="prev-guide" class="astra-btn-ghost px-3 py-1.5 text-xs font-semibold cursor-pointer">Back</button>` : ''}
            <button type="button" data-action="next-guide" class="px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">${idx === total - 1 ? 'Done' : 'Next'}</button>
          </div>
        </div>
      </div>`;
  }

  function applyGuideStepSideEffects(step) {
    if (!step) return;
    if (typeof step.openSidebar === 'boolean') setSidebarCollapsed(!step.openSidebar);
    if (typeof step.openJarvis === 'boolean') {
      jarvisDrawerOpen = step.openJarvis;
      if (jarvisDrawerOpen) jarvisActiveTab = 'chat';
      renderJarvisWidget(global.AstraState.getState());
      refreshIcons();
      if (jarvisDrawerOpen) focusJarvisInputSoon();
    }
    if (step.targetRoute) {
      if (global.location.hash !== step.targetRoute) global.location.hash = step.targetRoute;
      else renderCurrentRoute();
    } else {
      renderGuideOverlay(global.AstraState.getState());
    }
  }

  function pushJarvisMessage(sender, text, extraHtml = '') {
    jarvisMessages.push({ sender, text: String(text || ''), extraHtml });
    if (jarvisMessages.length > 40) jarvisMessages = jarvisMessages.slice(-40);
  }

  function renderJarvisWidget(state) {
    const container = document.getElementById('astra-jarvis-container');
    if (!container) return;
    const user = global.AstraRouter.getCurrentUser(state);
    if (!user) { container.innerHTML = ''; jarvisDrawerOpen = false; return; }

    if (!jarvisMessages.length) {
      const first = ((user.employee && user.employee.name) || user.loginId || 'there').split(/\s+/)[0];
      pushJarvisMessage('ai', `Hi ${first} — ask me anything, ask me to open a tab (like Settings), or ask about your warnings, department, or manager.`);
    }

    const e = global.AstraState.escapeHtml;
    const suggestions = getExportSuggestionsForUser(state);

    const bodyHtml = jarvisActiveTab === 'chat' ? `
      <div class="flex-1 flex flex-col justify-between min-h-0 gap-3">
        <div id="astra-jarvis-chat-thread" class="flex-1 overflow-y-auto space-y-3 pr-1">
          ${jarvisMessages.map((m) => m.sender === 'user'
            ? `<div class="flex justify-end"><div class="max-w-[85%] px-3 py-2 rounded-xl bg-teal-700 text-white text-xs leading-relaxed">${e(m.text)}</div></div>`
            : `<div class="space-y-1.5">
                <div class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider astra-muted"><i data-lucide="sparkles" class="w-3 h-3 astra-accent-text"></i><span>J.A.R.V.I.S</span></div>
                <div class="px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-slate-900/75 text-xs leading-relaxed space-y-2"><p>${e(m.text)}</p>${m.extraHtml || ''}</div>
              </div>`
          ).join('')}
        </div>
        <div class="pt-2 border-t border-black/10 dark:border-white/10 space-y-2 shrink-0">
          <div class="flex flex-wrap gap-1.5">
            <button type="button" data-quick-prompt="How many warnings are on me?" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold astra-btn-ghost cursor-pointer">My Warnings</button>
            <button type="button" data-quick-prompt="Take me to settings" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold astra-btn-ghost cursor-pointer">Open Settings</button>
            ${secretUnlocked ? `<button type="button" data-quick-prompt="hide it" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold astra-btn-ghost text-rose-600 dark:text-rose-400 cursor-pointer">Hide Tabs</button>` : ''}
          </div>
          <div class="rounded-xl border border-black/15 dark:border-white/15 bg-white/90 dark:bg-slate-900/85 p-2 space-y-2">
            <input id="astra-jarvis-chat-input" type="text" placeholder="Ask J.A.R.V.I.S anything..." class="w-full px-2.5 py-1.5 rounded-lg bg-transparent text-xs focus:outline-none" />
            <div class="flex items-center justify-between gap-2 pt-1 border-t border-black/10 dark:border-white/10">
              <span class="text-[11px] astra-muted">Gemini (${e(global.AstraAiNews.GEMINI_PRIMARY_MODEL.split('-')[0])})</span>
              <button type="button" data-action="jarvis-send" class="px-3 py-1 rounded-lg text-xs font-bold text-white bg-teal-700 hover:bg-teal-600 inline-flex items-center gap-1 cursor-pointer"><span>Send</span><i data-lucide="arrow-up" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>
        </div>
      </div>` : `
      <div class="flex-1 overflow-y-auto space-y-2 pr-0.5">
        <div class="space-y-1.5">
          ${suggestions.map((s) => `<button type="button" data-ai-export-key="${e(s.key)}" class="w-full text-left p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-teal-500/50 transition cursor-pointer"><p class="text-xs font-semibold astra-accent-text">${e(s.title)}</p><p class="text-[11px] astra-muted mt-0.5">${e(s.desc)}</p></button>`).join('')}
        </div>
        <div class="pt-2 border-t border-black/10 dark:border-white/10 space-y-1.5">
          <label class="block text-[11px] font-semibold astra-muted">Quick report prompt:</label>
          <div class="flex gap-1.5">
            <input id="astra-ai-export-prompt" type="text" placeholder="leaves, attendance, resignations, warnings..." class="flex-1 px-3 py-1.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/85 dark:bg-slate-900/80 text-xs" />
            <button type="button" data-action="jarvis-prompt-export" class="px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Export</button>
          </div>
        </div>
      </div>`;

    container.innerHTML = `
      <button id="astra-ai-export-fab" type="button" data-action="toggle-jarvis" aria-label="Toggle J.A.R.V.I.S Panel" class="astra-overlay-surface fixed bottom-4 right-4 z-40 px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-2 hover:scale-[1.02] transition cursor-pointer"><i data-lucide="sparkles" class="w-4 h-4 astra-accent-text"></i><span>J.A.R.V.I.S</span></button>
      <aside id="astra-jarvis-drawer" aria-label="J.A.R.V.I.S Chat & Tabs Panel" class="${jarvisDrawerOpen ? 'flex' : 'hidden'} flex-col fixed top-16 right-0 bottom-0 z-40 w-80 sm:w-96 border-l border-black/10 dark:border-white/10 backdrop-blur-xl bg-white/95 dark:bg-slate-950/95 p-3.5 gap-3 shadow-2xl">
        <div class="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-2 shrink-0">
          <div class="flex items-center gap-2 min-w-0"><i data-lucide="message-square" class="w-4 h-4 astra-accent-text shrink-0"></i><span class="text-xs font-bold truncate">Chat</span><span class="text-[11px] astra-muted truncate">• ${e(user.loginId)}</span></div>
          <div class="flex items-center gap-1">
            <button type="button" data-action="clear-jarvis-chat" title="New Session" class="astra-btn-ghost p-1.5 rounded-lg text-xs cursor-pointer"><i data-lucide="plus" class="w-3.5 h-3.5"></i></button>
            <button type="button" data-action="close-jarvis" title="Close Panel" class="astra-btn-ghost p-1.5 rounded-lg text-xs cursor-pointer"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
          </div>
        </div>
        <div class="flex items-center gap-1 border-b border-black/10 dark:border-white/10 pb-1.5 shrink-0">
          <button type="button" data-action="jarvis-tab" data-tab="chat" class="astra-subtab ${jarvisActiveTab === 'chat' ? 'is-active' : ''}">Sessions & Chat</button>
          <button type="button" data-action="jarvis-tab" data-tab="export" class="astra-subtab ${jarvisActiveTab === 'export' ? 'is-active' : ''}">Excel Tabs</button>
        </div>
        ${bodyHtml}
      </aside>`;

    focusJarvisInputSoon();
  }

  function renderSidebar(state, activeHash) {
    const navEl = document.getElementById('astra-nav-items');
    const userBoxEl = document.getElementById('astra-sidebar-user');
    if (!navEl) return;
    const e = global.AstraState.escapeHtml;
    const user = global.AstraRouter.getCurrentUser(state);
    if (!user) return;

    const visibleRoutes = global.AstraRouter.getVisibleRoutes(state).filter((r) => r.hash !== '#/login');
    const visibleSet = new Set(visibleRoutes.map((r) => r.hash));
    const dirSubTab = global.AstraHrCore.getDirectorySubTab();

    const homeItems = [{ hash: '#/home', homeTab: 'dashboard', icon: 'layout-dashboard', label: 'Home' }];
    if (secretUnlocked) {
      homeItems.push({ hash: '#/news', icon: 'newspaper', label: 'News' }, { hash: '#/iq-games', icon: 'gamepad-2', label: 'IQ Games' });
    }

    const groups = [
      { label: 'Home & Workspace', items: homeItems },
      { label: 'Employee & Exit', items: [
        { hash: '#/directory', dirTab: 'main', icon: 'users', label: 'Directory & Profiles' },
        { hash: '#/directory', dirTab: 'org', icon: 'network', label: 'Org Chart' },
        { hash: '#/directory', dirTab: 'offboarding', icon: 'user-minus', label: 'Employee Off-boarding' },
        { hash: '#/resignations', icon: 'file-output', label: 'Resignation Portal' },
        { hash: '#/team', icon: 'users-round', label: 'My Team' },
        { hash: '#/credentials', icon: 'key-round', label: 'Credentials Hub' }
      ]},
      { label: 'Time & Leave', items: [
        { hash: '#/attendance', icon: 'clock', label: 'Attendance & Live Status' },
        { hash: '#/leaves', icon: 'calendar-off', label: 'Leave Tracker' }
      ]},
      { label: 'Operations & Admin', items: [
        { hash: '#/disciplinary', icon: 'shield-alert', label: 'Standing & Counseling' },
        { hash: '#/helpdesk', icon: 'life-buoy', label: 'HR Helpdesk' },
        { hash: '#/rollback', icon: 'history', label: '50-Step Rollback & Audit' },
        { hash: '#/settings', icon: 'sliders-horizontal', label: 'Settings' }
      ]}
    ];

    navEl.innerHTML = groups.map((grp) => {
      const items = grp.items.filter((it) => ['#/news', '#/iq-games', '#/disciplinary', '#/helpdesk', '#/team'].includes(it.hash) || visibleSet.has(it.hash));
      if (!items.length) return '';
      return `<div class="space-y-0.5"><p class="astra-nav-group-label">${e(grp.label)}</p>${items.map((it) => {
        const isCurrent = it.dirTab ? (activeHash === '#/directory' && dirSubTab === it.dirTab) : activeHash === it.hash;
        const extra = it.dirTab ? `data-dir-jump="${e(it.dirTab)}"` : '';
        return `<a href="${e(it.hash)}" data-route="${e(it.hash)}" ${extra} class="astra-nav-item" ${isCurrent ? 'aria-current="page"' : ''}><span class="inline-flex items-center gap-2 min-w-0"><i data-lucide="${e(it.icon)}" class="w-3.5 h-3.5 astra-accent-text shrink-0"></i><span class="truncate">${e(it.label)}</span></span></a>`;
      }).join('')}</div>`;
    }).join('');

    if (userBoxEl) {
      const emp = user.employee || {};
      const shownName = displayNameOf(emp.name || user.loginId);
      userBoxEl.innerHTML = `
        <div class="flex items-center gap-2.5 px-1">
          <div class="astra-avatar">${e(safeInitials(shownName))}</div>
          <div class="min-w-0"><p class="font-bold text-xs truncate">${e(shownName)}</p><p class="text-[11px] astra-muted truncate">${e(emp.department || 'Unassigned')} • Mgr: ${e(emp.reportingManager || 'None')}</p></div>
        </div>
        <div class="flex gap-1.5"><button type="button" data-route="#/settings" class="flex-1 astra-btn-ghost px-2 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer">Settings</button></div>`;
    }
  }

  function updateNotificationBadge(state) {
    const badge = document.getElementById('astra-notif-badge');
    if (!badge) return;
    const total = (state.leaves || []).filter((l) => l.status === 'Pending').length + (state.resignations || []).filter((r) => r.status === 'Pending').length + (state.tickets || []).filter((t) => t.status === 'Open').length;
    badge.textContent = total > 99 ? '99+' : String(total);
    badge.classList.toggle('hidden', total <= 0);
  }

  function renderMarketsPanelHtml(prefs, datasets) {
    const e = global.AstraState.escapeHtml;
    const allowed = global.AstraAiNews.TRADING_TABS.filter((t) => prefs.tradingTabs.includes(t.id));
    const current = allowed.find((t) => t.id === activeTradingTab) || allowed[0] || global.AstraAiNews.TRADING_TABS[0];
    const rows = (datasets && datasets[current.id]) || [];
    return `
      <div class="space-y-4">
        <div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div><h4 class="text-sm font-bold">Business & Global Markets — ${e(current.label)}</h4><p class="text-xs astra-muted">Updated ${e((datasets && datasets.updatedAt) || 'Live')} • Crypto via CoinGecko • FX via Frankfurter</p></div>
          <div class="flex flex-wrap gap-1.5">${allowed.map((t) => `<button type="button" data-action="select-trading-tab" data-trading-tab="${e(t.id)}" class="px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${current.id === t.id ? 'bg-teal-700 text-white' : 'astra-btn-ghost'}">${e(t.label)}</button>`).join('')}</div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
          ${rows.map((item) => `<div class="astra-card p-4 flex items-center justify-between gap-3">
            <div class="min-w-0"><p class="text-[10px] font-bold uppercase astra-accent-text">${e(item.note || current.label)}</p><p class="text-sm font-extrabold mt-0.5 truncate">${e(item.symbol)}</p><p class="text-[11px] astra-muted truncate">${e(item.name)}</p></div>
            <div class="text-right shrink-0"><p class="text-sm font-extrabold font-mono">${e(item.price)}</p><span class="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${item.up ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'}">${e(item.change)}</span></div>
          </div>`).join('')}
        </div>
      </div>`;
  }

  function renderNewsCustomizeDrawerHtml(prefs) {
    if (!newsCustomizeOpen) return '';
    const e = global.AstraState.escapeHtml;
    const renderCheckGroup = (label, name, list, selected, getVal, getLabel) => `
      <div class="space-y-2">
        <p class="font-bold uppercase text-[11px] astra-muted">${e(label)}</p>
        <div class="flex flex-wrap gap-2">${list.map((item) => {
          const val = getVal(item);
          return `<label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/15 dark:border-white/15 cursor-pointer"><input type="checkbox" name="${e(name)}" value="${e(val)}" ${selected.includes(val) ? 'checked' : ''} class="accent-teal-700" /><span class="font-medium">${e(getLabel(item))}</span></label>`;
        }).join('')}</div>
      </div>`;

    return `
      <div class="astra-card p-5 border-2 border-teal-600/40 space-y-4 text-xs">
        <div class="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-2.5">
          <div><h4 class="text-sm font-bold">Personalize MSN News Feed</h4><p class="text-xs astra-muted">Choose your preferred news providers, genres, and market trading tabs.</p></div>
          <button type="button" data-action="toggle-news-customize" class="astra-btn-ghost px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer">Close</button>
        </div>
        <form id="astra-news-prefs-form" class="space-y-4">
          ${renderCheckGroup('News Providers', 'provider', global.AstraAiNews.NEWS_PROVIDERS, prefs.providers, (p) => p.id, (p) => p.name)}
          ${renderCheckGroup('Genres / Categories', 'genre', global.AstraAiNews.NEWS_GENRES, prefs.genres, (g) => g, (g) => g)}
          ${renderCheckGroup('Trading Super Sub-Tabs (Business & Markets)', 'tradingTab', global.AstraAiNews.TRADING_TABS, prefs.tradingTabs, (t) => t.id, (t) => t.label)}
          <div class="flex justify-end gap-2 pt-2 border-t border-black/10 dark:border-white/10"><button type="submit" class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Save Personalization</button></div>
        </form>
      </div>`;
  }

  function renderNewsPageView() {
    const e = global.AstraState.escapeHtml;
    const prefs = global.AstraAiNews.getNewsPreferences();
    return `
      <div class="space-y-5">
        <div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-action="news-subtab" data-news-tab="top" class="px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${newsSubTab === 'top' ? 'bg-teal-700 text-white' : 'astra-btn-ghost'}">Top News</button>
            <button type="button" data-action="news-subtab" data-news-tab="markets" class="px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${newsSubTab === 'markets' ? 'bg-teal-700 text-white' : 'astra-btn-ghost'}">Business & Stock Market</button>
            <span id="astra-secret-news-meta" class="text-xs astra-muted pl-1">${prefs.providers.length} providers • ${prefs.genres.length} genres</span>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" data-action="toggle-news-customize" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"><i data-lucide="sliders-horizontal" class="w-3.5 h-3.5 astra-accent-text"></i><span>Customize</span></button>
            <button type="button" data-action="refresh-secret-news" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"><i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i><span>Refresh</span></button>
            <button type="button" data-route="#/iq-games" class="astra-pill px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">IQ Games →</button>
          </div>
        </div>
        ${renderNewsCustomizeDrawerHtml(prefs)}
        ${newsSubTab === 'markets'
          ? `<div id="astra-markets-panel">${renderMarketsPanelHtml(prefs, marketDatasetsCache)}</div>`
          : `<div class="flex flex-wrap gap-1.5">${['All', ...prefs.genres].map((g) => `<button type="button" data-action="news-genre-filter" data-genre="${e(g)}" class="px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${newsGenreFilter === g ? 'bg-teal-700 text-white' : 'astra-btn-ghost'}">${e(g)}</button>`).join('')}</div>
             <div id="astra-secret-news-cards" class="space-y-4"><div class="astra-card h-64 animate-pulse p-5 flex items-end"><p class="text-xs astra-muted">Fetching personalized news stories...</p></div></div>`}
      </div>`;
  }

  function paintNewsCards(feed) {
    const wrap = document.getElementById('astra-secret-news-cards');
    const meta = document.getElementById('astra-secret-news-meta');
    if (!wrap) return;
    const e = global.AstraState.escapeHtml;
    const raw = (feed && Array.isArray(feed.items)) ? feed.items : [];
    const items = newsGenreFilter === 'All' ? raw : raw.filter((it) => String(it.category || '').toLowerCase() === newsGenreFilter.toLowerCase());
    if (meta && feed) meta.textContent = `${feed.stage || 'News Deck'} • ${feed.fromCache ? 'Cached' : 'Live'} • ${items.length} stories (${newsGenreFilter})`;
    if (!items.length) { wrap.innerHTML = `<div class="astra-card p-6 text-xs astra-muted">No stories found for "${e(newsGenreFilter)}". Try Refresh or Customize.</div>`; return; }

    const wrapLink = (url, cls, inner) => url ? `<a href="${e(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${inner}</a>` : `<article class="${cls}">${inner}</article>`;
    const hero = items[0];
    const side = items.slice(1, 4);
    const grid = items.slice(4);

    wrap.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        ${wrapLink(hero.url, 'lg:col-span-2 group relative rounded-[20px] overflow-hidden min-h-[300px] sm:min-h-[350px] flex flex-col justify-end border border-black/10 dark:border-white/10 shadow-md', `
          <img src="${e(hero.imageUrl)}" alt="${e(hero.title)}" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-transparent"></div>
          <div class="relative z-10 p-5 sm:p-6 text-white space-y-1.5">
            <div class="flex items-center gap-2 text-[11px] font-bold"><span class="px-2.5 py-0.5 rounded-full bg-teal-500 text-white">${e(hero.category || 'Top Story')}</span><span>${e(hero.source || 'News')}</span><span>• ${e(hero.publishedAt || 'Today')}</span></div>
            <h4 class="text-lg sm:text-2xl font-extrabold leading-snug">${e(hero.title)}</h4>
            ${hero.summary ? `<p class="text-xs sm:text-sm text-slate-200 line-clamp-2 max-w-2xl">${e(hero.summary)}</p>` : ''}
          </div>`)}
        ${side.length ? `<div class="flex flex-col gap-3">${side.map((st) => wrapLink(st.url, 'astra-card group flex items-stretch gap-3 p-2.5 overflow-hidden hover:border-teal-500/50 transition', `
          <div class="w-28 h-24 rounded-xl overflow-hidden shrink-0 bg-slate-800"><img src="${e(st.imageUrl)}" alt="${e(st.title)}" loading="lazy" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" /></div>
          <div class="flex-1 min-w-0 flex flex-col justify-between py-0.5"><span class="text-[10px] font-bold uppercase astra-accent-text">${e(st.category || 'News')} • ${e(st.source || '')}</span><h5 class="text-xs font-bold leading-snug line-clamp-2">${e(st.title)}</h5><span class="text-[10px] astra-muted">${e(st.publishedAt || 'Today')}</span></div>`)).join('')}</div>` : ''}
      </div>
      ${grid.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">${grid.map((st) => wrapLink(st.url, 'astra-card group overflow-hidden flex flex-col hover:border-teal-500/50 transition', `
        <div class="relative aspect-video w-full overflow-hidden bg-slate-800"><img src="${e(st.imageUrl)}" alt="${e(st.title)}" loading="lazy" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" /><span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/75 text-white">${e(st.category || 'News')}</span></div>
        <div class="p-4 flex-1 flex flex-col justify-between space-y-2 text-xs"><div class="space-y-1"><p class="text-[11px] astra-muted flex items-center justify-between"><span class="font-semibold">${e(st.source || 'News')}</span><span>${e(st.publishedAt || 'Today')}</span></p><h5 class="text-sm font-bold leading-snug">${e(st.title)}</h5>${st.summary ? `<p class="astra-muted line-clamp-2 leading-relaxed">${e(st.summary)}</p>` : ''}</div>${st.url ? `<span class="text-[11px] font-semibold astra-accent-text">Open story ↗</span>` : ''}</div>`)).join('')}</div>` : ''}`;
  }

  async function hydrateSecretNewsPage(state, forceRefresh = false) {
    if (!global.AstraAiNews) return;
    if (newsSubTab === 'markets') {
      marketDatasetsCache = await global.AstraAiNews.fetchMarketDatasets(forceRefresh);
      const panel = document.getElementById('astra-markets-panel');
      if (panel) panel.outerHTML = `<div id="astra-markets-panel">${renderMarketsPanelHtml(global.AstraAiNews.getNewsPreferences(), marketDatasetsCache)}</div>`;
      return;
    }
    paintNewsCards(await global.AstraAiNews.fetchMsnNewsFeed(state, forceRefresh));
  }

  function renderIqGamesPageView() {
    const e = global.AstraState.escapeHtml;
    const allGames = global.AstraAiNews && typeof global.AstraAiNews.build100CognitiveGames === 'function' ? global.AstraAiNews.build100CognitiveGames(iqShuffleSeed) : [];
    const categories = ['All', 'Number Logic & Sequences', 'Word & Anagram Puzzles', 'Spatial & Pattern Grids', 'Memory & Stroop Reflex', 'Deductive & Truth Riddles'];
    const filtered = iqCategoryFilter === 'All' ? allGames : allGames.filter((g) => g.category === iqCategoryFilter);
    const totalPages = Math.max(1, Math.ceil(filtered.length / GAMES_PER_PAGE));
    iqCurrentPage = Math.max(1, Math.min(totalPages, iqCurrentPage));
    const pageGames = filtered.slice((iqCurrentPage - 1) * GAMES_PER_PAGE, iqCurrentPage * GAMES_PER_PAGE);

    const pageButtons = [];
    for (let p = 1; p <= totalPages; p += 1) {
      pageButtons.push(`<button type="button" data-action="iq-page" data-page="${p}" class="w-8 h-8 rounded-xl text-xs font-bold cursor-pointer ${p === iqCurrentPage ? 'bg-teal-700 text-white' : 'astra-btn-ghost'}">${p}</button>`);
    }

    return `
      <div class="space-y-5">
        <div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div><h3 class="text-sm font-bold">IQ Mini-Games Arcade</h3><p class="text-xs astra-muted">Page <strong>${iqCurrentPage}</strong> of <strong>${totalPages}</strong> • Showing ${pageGames.length} of ${filtered.length} games • Revealed: <strong>${revealedGameIds.size}</strong> / 100</p></div>
          <div class="flex items-center gap-2">
            <button type="button" data-action="refresh-iq-games" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"><i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i><span>Refresh</span></button>
            <button type="button" data-action="reset-iq-progress" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">Reset</button>
            <button type="button" data-route="#/news" class="astra-pill px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">← MSN News</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5">${categories.map((cat) => `<button type="button" data-action="iq-cat" data-cat="${e(cat)}" class="px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${iqCategoryFilter === cat ? 'bg-teal-700 text-white' : 'astra-btn-ghost'}">${e(cat)}</button>`).join('')}</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          ${pageGames.map((g, idx) => {
            const shown = revealedGameIds.has(g.id);
            const banner = global.AstraAiNews && typeof global.AstraAiNews.getMsnCardSvg === 'function' ? global.AstraAiNews.getMsnCardSvg(`${g.category.split(' ')[0]} #${g.id}`, idx + iqCurrentPage + iqShuffleSeed) : '';
            return `<article class="astra-card overflow-hidden flex flex-col justify-between hover:border-teal-500 transition">
              <div>
                <div class="relative h-28 w-full overflow-hidden bg-slate-800"><img src="${e(banner)}" alt="Game #${g.id} banner" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent"></div><div class="absolute bottom-2 left-3 right-3 flex items-center justify-between text-white"><span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-600">GAME #${g.id}</span><span class="text-[10px] font-semibold text-slate-200 truncate ml-2">${e(g.category)}</span></div></div>
                <div class="p-4 space-y-2"><p class="font-bold text-xs leading-snug">${e(g.prompt)}</p><p class="${shown ? '' : 'hidden'} text-[11px] font-bold text-emerald-700 dark:text-emerald-300 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">Answer: ${e(g.answer)}</p></div>
              </div>
              <div class="px-4 pb-4 pt-1 flex items-center justify-between"><button type="button" data-toggle-iq-id="${g.id}" class="px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">${shown ? 'Hide Answer' : 'Play & Reveal'}</button><span class="text-[10px] astra-muted">${shown ? 'Solved' : 'Challenge'}</span></div>
            </article>`;
          }).join('')}
        </div>
        <div class="astra-card p-3.5 flex flex-wrap items-center justify-between gap-3">
          <button type="button" data-action="iq-page" data-page="${Math.max(1, iqCurrentPage - 1)}" ${iqCurrentPage <= 1 ? 'disabled' : ''} class="astra-btn-ghost px-3.5 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer">← Previous Page</button>
          <div class="flex flex-wrap items-center gap-1 max-w-full overflow-x-auto py-0.5">${pageButtons.join('')}</div>
          <button type="button" data-action="iq-page" data-page="${Math.min(totalPages, iqCurrentPage + 1)}" ${iqCurrentPage >= totalPages ? 'disabled' : ''} class="astra-btn-ghost px-3.5 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer">Next Page →</button>
        </div>
      </div>`;
  }

  function renderMyTeamView(state) {
    const e = global.AstraState.escapeHtml;
    const user = global.AstraRouter.getCurrentUser(state);
    const emp = (user && user.employee) || {};
    const assigned = getAssignedReporteesForUser(state, user);
    const today = global.AstraHrCore.todayLocalDateStr();

    return `
      <div class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="astra-card p-5"><p class="text-[11px] font-semibold astra-muted uppercase">My Department</p><p class="text-lg font-extrabold mt-1 astra-accent-text">${e(emp.department || 'Unassigned')}</p></div>
          <div class="astra-card p-5"><p class="text-[11px] font-semibold astra-muted uppercase">My Reporting Manager</p><p class="text-lg font-extrabold mt-1">${e(emp.reportingManager || 'Unassigned')}</p></div>
        </div>
        ${isManagerOrAbove(state) ? `
          <div class="astra-card overflow-x-auto">
            <div class="p-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
              <div><h3 class="text-sm font-bold">Assigned Under You</h3><p class="text-xs astra-muted">Employees reporting directly to ${e(emp.name || (user && user.loginId) || 'you')}.</p></div>
              <span class="astra-pill px-2.5 py-1 rounded-full text-xs font-bold">${assigned.length} Assigned</span>
            </div>
            <table class="w-full text-left border-collapse">
              <thead><tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted"><th class="py-2.5 px-3">ID</th><th class="py-2.5 px-3">Name</th><th class="py-2.5 px-3">Department</th><th class="py-2.5 px-3">Designation</th><th class="py-2.5 px-3">Today's Status</th></tr></thead>
              <tbody>
                ${assigned.length ? assigned.map((m) => {
                  const att = (state.attendance || []).find((a) => a.employeeId === m.id && a.date === today);
                  return `<tr class="border-b border-black/10 dark:border-white/10 text-xs"><td class="py-2.5 px-3 font-mono font-semibold">${e(m.loginId)}</td><td class="py-2.5 px-3 font-medium">${e(m.name)}</td><td class="py-2.5 px-3">${e(m.department || 'Unassigned')}</td><td class="py-2.5 px-3">${e(m.designation || 'Staff')}</td><td class="py-2.5 px-3">${e(att ? `Present (${att.status} • ${att.clockInFormatted})` : (m.presenceState || 'Not clocked in yet'))}</td></tr>`;
                }).join('') : `<tr><td colspan="5" class="py-6 text-center text-xs astra-muted">No team members currently assigned under you.</td></tr>`}
              </tbody>
            </table>
          </div>` : ''}
      </div>`;
  }

  function renderStandingAndCounselingView(state) {
    const e = global.AstraState.escapeHtml;
    const user = global.AstraRouter.getCurrentUser(state);
    const susanOrHr = isSusanOrHr(state);
    const emps = (state.employees || []).filter((x) => x.status !== 'Offboarded');
    const items = susanOrHr ? (state.counseling || []) : (state.counseling || []).filter((c) => c.employeeId === (user && user.userId));

    return `
      <div class="space-y-6">
        ${susanOrHr ? `
          <form id="astra-counseling-form" class="astra-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div class="sm:col-span-4 pb-1 border-b border-black/10 dark:border-white/10"><h3 class="text-sm font-bold">Issue Warning or Schedule Counseling Appointment</h3><p class="text-xs astra-muted">Authorized for Susan Pereira / HR. Log corrective measures, schedule counseling tasks/appointments, issue formal warnings, and attach supporting letters.</p></div>
            <div><label class="block font-semibold mb-1">Employee</label><select name="employeeId" required class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80"><option value="">Select employee...</option>${emps.map((m) => `<option value="${e(m.id)}">${e(m.name)} (${e(m.loginId)})</option>`).join('')}</select></div>
            <div><label class="block font-semibold mb-1">Measure Type</label><select id="astra-counsel-kind" name="actionKind" required class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80"><option value="Warning">Warning</option><option value="Counseling Task / Appointment">Counseling Task / Appointment</option></select></div>
            <div><label class="block font-semibold mb-1">Warning Level</label><select id="astra-warning-type" name="warningType" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">${WARNING_TYPES.map((w) => `<option value="${e(w)}">${e(w)}</option>`).join('')}<option value="N/A (Counseling Session)">N/A (Counseling Session)</option></select></div>
            <div><label class="block font-semibold mb-1">Appointment / Issue Date</label><input type="date" name="scheduledDate" required value="${e(global.AstraHrCore.todayLocalDateStr())}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
            <div class="sm:col-span-2"><label class="block font-semibold mb-1">Subject / Incident Summary</label><input name="subject" required placeholder="e.g. Office conduct review, attendance counseling..." class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
            <div class="sm:col-span-2"><label class="block font-semibold mb-1">Attach Letter (PDF / DOCX / Image — Optional)</label><input id="astra-counsel-letter-file" type="file" name="letterFile" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt" class="w-full px-3 py-1.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" /></div>
            <div class="sm:col-span-4"><label class="block font-semibold mb-1">Corrective Notes & Action Plan</label><textarea name="notes" rows="2" required placeholder="Enter counseling agenda, corrective expectations, or warning details..." class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80"></textarea></div>
            <div class="sm:col-span-4 flex justify-end pt-1"><button type="submit" class="px-5 py-2 rounded-xl font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Save Corrective Record</button></div>
          </form>` : ''}
        <div class="astra-card overflow-x-auto">
          <div class="p-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
            <div><h3 class="text-sm font-bold">Standing, Counseling & Warning Register</h3><p class="text-xs astra-muted">Starts empty until Susan Pereira logs a counseling appointment or warning.</p></div>
            <span class="astra-pill px-2.5 py-1 rounded-full text-xs font-bold">${items.length} Records</span>
          </div>
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted"><th class="py-2.5 px-3">Date</th><th class="py-2.5 px-3">Employee</th><th class="py-2.5 px-3">Measure</th><th class="py-2.5 px-3">Warning Level</th><th class="py-2.5 px-3">Subject & Notes</th><th class="py-2.5 px-3">Letter</th><th class="py-2.5 px-3">Status</th></tr></thead>
            <tbody>
              ${items.length ? items.slice().reverse().map((c) => {
                const wLower = String(c.warningType || '').toLowerCase();
                const badgeCls = wLower.includes('final') ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300' : wLower.includes('warning') ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-teal-500/15 text-teal-700 dark:text-teal-300';
                return `<tr class="border-b border-black/10 dark:border-white/10 text-xs">
                  <td class="py-2.5 px-3 font-mono">${e(c.scheduledDate || '-')}</td>
                  <td class="py-2.5 px-3 font-medium">${e(c.employeeName)} <span class="font-mono astra-muted">(${e(c.loginId)})</span></td>
                  <td class="py-2.5 px-3 font-semibold">${e(c.actionKind)}</td>
                  <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeCls}">${e(c.warningType || '-')}</span></td>
                  <td class="py-2.5 px-3"><p class="font-semibold">${e(c.subject)}</p><p class="astra-muted text-[11px]">${e(c.notes)}</p></td>
                  <td class="py-2.5 px-3">${c.attachmentDataUrl ? `<a href="${e(c.attachmentDataUrl)}" download="${e(c.attachmentName || 'letter')}" class="font-semibold astra-accent-text hover:underline">${e(c.attachmentName || 'Download Letter')}</a>` : c.attachmentName ? `<span class="font-mono text-[11px]">${e(c.attachmentName)}</span>` : `<span class="astra-muted">None</span>`}</td>
                  <td class="py-2.5 px-3">${susanOrHr && c.status !== 'Completed' ? `<button type="button" data-complete-counsel-id="${e(c.id)}" class="px-2.5 py-1 rounded-lg text-white bg-emerald-700 hover:bg-emerald-600 cursor-pointer">Mark Done</button>` : `<span class="font-semibold">${e(c.status || 'Open')}</span>`}</td>
                </tr>`;
              }).join('') : `<tr><td colspan="7" class="py-8 text-center text-xs astra-muted">No counseling appointments or warnings logged yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderHelpdeskView(state) {
    const e = global.AstraState.escapeHtml;
    const user = global.AstraRouter.getCurrentUser(state);
    const susanOrHr = isSusanOrHr(state);
    const tickets = susanOrHr ? (state.tickets || []) : (state.tickets || []).filter((t) => t.employeeId === (user && user.userId));
    return `
      <div class="space-y-6">
        <form id="astra-helpdesk-form" class="astra-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div class="sm:col-span-4 pb-1 border-b border-black/10 dark:border-white/10"><h3 class="text-sm font-bold">Raise HR Helpdesk Ticket</h3><p class="text-xs astra-muted">Submit HR queries, attendance corrections, or document requests.</p></div>
          <div><label class="block font-semibold mb-1">Category</label><select name="category" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80"><option value="Attendance / Shift">Attendance / Shift</option><option value="Leave Balance">Leave Balance</option><option value="HR Policy / Letter">HR Policy / Letter</option><option value="General Inquiry">General Inquiry</option></select></div>
          <div class="sm:col-span-2"><label class="block font-semibold mb-1">Subject</label><input name="subject" required placeholder="Brief summary of your request..." class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div class="flex items-end"><button type="submit" class="w-full px-4 py-2 rounded-xl font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Submit Ticket</button></div>
          <div class="sm:col-span-4"><label class="block font-semibold mb-1">Details</label><input name="description" required placeholder="Provide details for Susan Pereira / HR..." class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
        </form>
        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted"><th class="py-2.5 px-3">Date</th><th class="py-2.5 px-3">Employee</th><th class="py-2.5 px-3">Category</th><th class="py-2.5 px-3">Subject & Details</th><th class="py-2.5 px-3">Status</th><th class="py-2.5 px-3">Action</th></tr></thead>
            <tbody>
              ${tickets.length ? tickets.slice().reverse().map((t) => `<tr class="border-b border-black/10 dark:border-white/10 text-xs">
                <td class="py-2.5 px-3 font-mono">${e(String(t.createdAt || '').slice(0, 10))}</td>
                <td class="py-2.5 px-3 font-medium">${e(t.employeeName)} <span class="font-mono astra-muted">(${e(t.loginId)})</span></td>
                <td class="py-2.5 px-3">${e(t.category)}</td>
                <td class="py-2.5 px-3"><p class="font-semibold">${e(t.subject)}</p><p class="astra-muted text-[11px]">${e(t.description)}</p></td>
                <td class="py-2.5 px-3 font-semibold">${e(t.status)}</td>
                <td class="py-2.5 px-3">${susanOrHr && t.status === 'Open' ? `<button type="button" data-resolve-ticket-id="${e(t.id)}" class="px-2.5 py-1 rounded-lg text-white bg-emerald-700 hover:bg-emerald-600 cursor-pointer">Resolve</button>` : `<span class="astra-muted">${e(t.resolvedBy || (t.status === 'Open' ? 'Awaiting HR' : 'Resolved'))}</span>`}</td>
              </tr>`).join('') : `<tr><td colspan="6" class="py-8 text-center text-xs astra-muted">No HR Helpdesk tickets raised yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function bindCounselingAndHelpdeskEvents() {
    const counselForm = document.getElementById('astra-counseling-form');
    if (counselForm) {
      counselForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const state = global.AstraState.getState();
        if (!isSusanOrHr(state)) return showToast('Only Susan Pereira / HR can log counseling or warnings.', 'error');
        const actor = global.AstraRouter.getCurrentUser(state);
        const fd = new FormData(counselForm);
        const emp = (state.employees || []).find((x) => x.id === String(fd.get('employeeId') || ''));
        if (!emp) return;
        const fileInput = document.getElementById('astra-counsel-letter-file');
        const file = fileInput && fileInput.files && fileInput.files[0];

        const saveRecord = (attachmentName, attachmentDataUrl) => {
          state.counseling = Array.isArray(state.counseling) ? state.counseling : [];
          const rec = {
            id: uid('cns'), employeeId: emp.id, loginId: emp.loginId, employeeName: emp.name,
            actionKind: String(fd.get('actionKind') || 'Warning'), warningType: String(fd.get('warningType') || 'Verbal'),
            scheduledDate: String(fd.get('scheduledDate') || global.AstraHrCore.todayLocalDateStr()),
            subject: String(fd.get('subject') || '').trim(), notes: String(fd.get('notes') || '').trim(),
            attachmentName: attachmentName || '', attachmentDataUrl: attachmentDataUrl || '',
            status: 'Open', issuedBy: (actor && actor.employee && actor.employee.name) || 'Susan Pereira', createdAt: new Date().toISOString()
          };
          state.counseling.push(rec);
          global.AstraState.persistState({ snapshotLabel: `${rec.actionKind}: ${emp.name} (${rec.warningType})`, auditAction: 'COUNSELING_OR_WARNING_LOGGED', auditDetail: `${rec.issuedBy} logged ${rec.actionKind} [${rec.warningType}] for ${emp.name}` });
          showToast(`Saved ${rec.actionKind} for ${emp.name}.`, 'success');
          renderCurrentRoute();
        };

        if (!file) return saveRecord('', '');
        if (file.size > 1500000) {
          showToast('Attachment exceeds 1.5 MB browser limit; saving filename reference only.', 'info');
          return saveRecord(file.name, '');
        }
        const reader = new FileReader();
        reader.onload = () => saveRecord(file.name, String(reader.result || ''));
        reader.readAsDataURL(file);
      });
    }

    document.querySelectorAll('[data-complete-counsel-id]').forEach((btn) => btn.addEventListener('click', () => {
      const state = global.AstraState.getState();
      if (!isSusanOrHr(state)) return;
      const item = (state.counseling || []).find((x) => x.id === btn.getAttribute('data-complete-counsel-id'));
      if (!item) return;
      item.status = 'Completed';
      global.AstraState.persistState({ snapshotLabel: `Completed counseling/warning for ${item.loginId}`, auditAction: 'COUNSELING_COMPLETED', auditDetail: `Marked ${item.actionKind} for ${item.employeeName} Completed` });
      showToast('Marked record as Completed.', 'success');
      renderCurrentRoute();
    }));

    const helpdeskForm = document.getElementById('astra-helpdesk-form');
    if (helpdeskForm) {
      helpdeskForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const state = global.AstraState.getState();
        const user = global.AstraRouter.getCurrentUser(state);
        if (!user) return;
        const fd = new FormData(helpdeskForm);
        state.tickets = Array.isArray(state.tickets) ? state.tickets : [];
        const t = {
          id: uid('tkt'), employeeId: user.userId, loginId: user.loginId,
          employeeName: (user.employee && user.employee.name) || user.loginId,
          category: String(fd.get('category') || 'General Inquiry'), subject: String(fd.get('subject') || '').trim(),
          description: String(fd.get('description') || '').trim(), status: 'Open', resolvedBy: null, createdAt: new Date().toISOString()
        };
        state.tickets.push(t);
        global.AstraState.persistState({ snapshotLabel: `Helpdesk ticket by ${user.loginId}`, auditAction: 'HELPDESK_TICKET_OPENED', auditDetail: `${t.employeeName} opened ticket "${t.subject}"` });
        showToast('HR Helpdesk ticket submitted.', 'success');
        renderCurrentRoute();
      });
    }

    document.querySelectorAll('[data-resolve-ticket-id]').forEach((btn) => btn.addEventListener('click', () => {
      const state = global.AstraState.getState();
      if (!isSusanOrHr(state)) return;
      const actor = global.AstraRouter.getCurrentUser(state);
      const t = (state.tickets || []).find((x) => x.id === btn.getAttribute('data-resolve-ticket-id'));
      if (!t || t.status !== 'Open') return;
      t.status = 'Resolved'; t.resolvedBy = (actor && actor.loginId) || 'HR';
      global.AstraState.persistState({ snapshotLabel: `Resolved ticket ${t.id}`, auditAction: 'HELPDESK_TICKET_RESOLVED', auditDetail: `${t.resolvedBy} resolved ticket "${t.subject}"` });
      showToast('Ticket marked Resolved.', 'success');
      renderCurrentRoute();
    }));
  }

  function renderHomeView(state) {
    const e = global.AstraState.escapeHtml;
    const user = global.AstraRouter.getCurrentUser(state);
    const emp = (user && user.employee) || {};
    const isSusan = Boolean(global.AstraRouter && global.AstraRouter.isSusan && global.AstraRouter.isSusan(state));
    const today = global.AstraHrCore.todayLocalDateStr();
    const { dateLabel, dayLabel, clockText } = formatLiveClockParts();
    const shownName = displayNameOf(emp.name || (user && user.loginId) || 'Team Member');
    const firstName = shownName.split(/\s+/)[0] || shownName;
    const emps = state.employees || [];
    const activeEmps = emps.filter((x) => x.status !== 'Offboarded');
    const openTickets = (state.tickets || []).filter((t) => t.status === 'Open').length;
    const pendingLeaves = (state.leaves || []).filter((l) => l.status === 'Pending').length;
    const pendingResigns = (state.resignations || []).filter((r) => r.status === 'Pending').length;
    const totalReview = openTickets + pendingLeaves + pendingResigns;
    const holidays = global.AstraHrCore.getUpcomingHolidays(state);

    const todayLogs = (state.attendance || []).filter((a) => a.date === today);
    const lateLogs = todayLogs.filter((a) => a.status === 'Late');
    const onTimeLogs = todayLogs.filter((a) => a.status !== 'Late');
    const notInCount = Math.max(0, activeEmps.length - todayLogs.length);
    const totalPool = Math.max(1, activeEmps.length);
    const onTimePct = Math.round((onTimeLogs.length / totalPool) * 100);
    const latePct = Math.round((lateLogs.length / totalPool) * 100);
    const pendingPct = Math.max(0, 100 - onTimePct - latePct);
    const donutStyle = `background: conic-gradient(#10b981 0% ${onTimePct}%, #f43f5e ${onTimePct}% ${onTimePct + latePct}%, #94a3b8 ${onTimePct + latePct}% 100%);`;

    const deptCounts = new Map();
    for (const m of activeEmps) {
      const rawDept = String(m.department || 'Operations').trim();
      const dKey = rawDept.toLowerCase() === 'hr' ? 'HR' : (rawDept || 'Operations');
      deptCounts.set(dKey, (deptCounts.get(dKey) || 0) + 1);
    }
    const topDepts = Array.from(deptCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const maxDept = Math.max(1, ...topDepts.map((x) => x[1]));

    const renderAvatars = (list, extraClass = '') => {
      if (!list.length) return `<span class="text-[11px] astra-muted">None logged yet</span>`;
      const visible = list.slice(0, 4);
      const extra = list.length - visible.length;
      return `<div class="flex items-center flex-wrap gap-1.5">${visible.map((a) => {
        const n = displayNameOf(a.employeeName);
        return `<span title="${e(n)} (${e(a.clockInFormatted || '')})" class="astra-avatar ${extraClass}">${e(safeInitials(n))}</span>`;
      }).join('')}${extra > 0 ? `<span class="text-xs font-semibold text-blue-600 dark:text-blue-400 pl-1">+${extra} More</span>` : ''}</div>`;
    };

    const myTodayRec = user ? (state.attendance || []).find((a) => a.employeeId === user.userId && a.date === today) : null;
    const swipeBtnHtml = !myTodayRec
      ? `<button type="button" data-action="home-clock-in" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 cursor-pointer">Mark Present</button>`
      : !myTodayRec.clockOutAt
      ? `<button type="button" data-action="home-clock-out" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 cursor-pointer">Clock Out</button>`
      : `<span class="astra-pill px-3 py-1.5 rounded-xl text-xs font-semibold">Shift Complete</span>`;
    const leaveItems = (state.leaves || []).slice(-5).reverse();

    return `
      <div class="space-y-6">
        <div class="astra-card p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 class="text-xl sm:text-2xl font-bold">${e(getGreetingByHour())}, ${e(firstName)}</h3>
            <p class="text-xs sm:text-sm astra-muted mt-1">Department: <strong>${e(emp.department || 'Unassigned')}</strong> • Reporting Manager: <strong>${e(emp.reportingManager || 'None')}</strong> • Shift: 9:00 AM – 6:30 PM</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-route="#/team" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"><i data-lucide="users-round" class="w-3.5 h-3.5 astra-accent-text"></i><span>My Team</span></button>
            <button type="button" data-route="#/resignations" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"><i data-lucide="file-output" class="w-3.5 h-3.5 astra-accent-text"></i><span>Resignation Portal</span></button>
            <button type="button" data-route="#/directory" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"><i data-lucide="users" class="w-3.5 h-3.5 astra-accent-text"></i><span>${emps.length} Staff Roster</span></button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div data-hover-stat="Active Roster: ${activeEmps.length} active staff out of ${emps.length} total records (${emps.length - activeEmps.length} offboarded)." class="astra-card p-4 hover:border-teal-500 transition cursor-pointer"><p class="text-[11px] font-semibold astra-muted uppercase">Active Staff</p><p class="text-2xl font-extrabold mt-1">${activeEmps.length} <span class="text-xs font-normal astra-muted">/ ${emps.length}</span></p><p class="text-[11px] astra-accent-text mt-1">Hover for live breakdown</p></div>
          <div data-hover-stat="Today's Presence (${today}): ${todayLogs.length} Present (${onTimeLogs.length} On Time, ${lateLogs.length} Late), ${notInCount} Awaiting 9:00 AM PC unlock/login." class="astra-card p-4 hover:border-emerald-500 transition cursor-pointer"><p class="text-[11px] font-semibold astra-muted uppercase">Present Today</p><p class="text-2xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">${todayLogs.length}</p><p class="text-[11px] astra-muted mt-1">${onTimeLogs.length} On Time • ${lateLogs.length} Late</p></div>
          <div data-hover-stat="Pending Reviews (${totalReview}): ${pendingLeaves} Leave request(s), ${pendingResigns} Resignation(s), ${openTickets} Helpdesk ticket(s)." class="astra-card p-4 hover:border-amber-500 transition cursor-pointer"><p class="text-[11px] font-semibold astra-muted uppercase">Pending Queue</p><p class="text-2xl font-extrabold mt-1 text-amber-600 dark:text-amber-400">${totalReview}</p><p class="text-[11px] astra-muted mt-1">${pendingResigns} Resign • ${pendingLeaves} Leave</p></div>
          <div data-hover-stat="Fixed Shift Window: 09:00 AM to 06:30 PM (Grace: ${e(state.org.graceMinutes ?? 15)}m). First 9:00 AM PC unlock/boot counts as Present." class="astra-card p-4 hover:border-blue-500 transition cursor-pointer"><p class="text-[11px] font-semibold astra-muted uppercase">Shift Window</p><p class="text-lg font-extrabold mt-1 text-blue-600 dark:text-blue-400">9:00 AM – 6:30 PM</p><p class="text-[11px] astra-muted mt-1">Grace: ${e(state.org.graceMinutes ?? 15)} mins</p></div>
        </div>

        <div id="astra-hover-inspector" class="astra-popup-surface px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-between gap-3">
          <span id="astra-hover-inspector-text" class="astra-accent-text">Hover over any KPI card, donut slice, or department bar to inspect live ongoing stats.</span>
          <span class="text-[11px] astra-muted shrink-0">Live Telemetry</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div class="space-y-5">
            <div class="astra-card p-5 space-y-4">
              <div class="flex items-center justify-between"><h4 class="text-sm font-bold">Review Queue</h4><button type="button" data-route="#/leaves" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button></div>
              <div><p class="text-3xl font-extrabold">${totalReview}</p><p class="text-xs astra-muted">Items awaiting action</p></div>
              <div class="grid grid-cols-3 gap-2 pt-1 text-center">
                <button type="button" data-route="#/resignations" class="p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-teal-500/40 space-y-1 cursor-pointer"><i data-lucide="file-output" class="w-4 h-4 mx-auto astra-accent-text"></i><p class="text-[11px] font-semibold">Resign (${pendingResigns})</p></button>
                <button type="button" data-route="#/leaves" class="p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-teal-500/40 space-y-1 cursor-pointer"><i data-lucide="calendar-off" class="w-4 h-4 mx-auto astra-accent-text"></i><p class="text-[11px] font-semibold">Leaves (${pendingLeaves})</p></button>
                <button type="button" data-route="#/helpdesk" class="p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-teal-500/40 space-y-1 cursor-pointer"><i data-lucide="life-buoy" class="w-4 h-4 mx-auto astra-accent-text"></i><p class="text-[11px] font-semibold">Tickets (${openTickets})</p></button>
              </div>
            </div>

            <div class="astra-card p-5 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <h4 class="text-sm font-bold">Upcoming Holidays</h4>
                <div class="flex items-center gap-2">
                  ${isSusan ? `<label class="text-xs font-semibold astra-accent-text hover:underline cursor-pointer">+ Upload File<input id="astra-susan-holiday-file" type="file" accept=".csv,.txt,.json" class="hidden" /></label>` : ''}
                  <button type="button" data-route="#/leaves" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button>
                </div>
              </div>
              <div class="space-y-3 text-xs">${holidays.map((h) => `<div class="flex items-center justify-between gap-2 pb-2 border-b border-black/10 dark:border-white/10 last:border-0 last:pb-0"><div><p class="font-bold">${e(h.label)} <span class="font-normal astra-muted">${e(h.day)}</span></p><p class="text-[11px] astra-muted">${e(h.name)}</p></div>${h.optional ? `<button type="button" data-route="#/leaves" class="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">Apply</button>` : `<span class="text-[11px] astra-muted">Holiday</span>`}</div>`).join('')}</div>
            </div>

            <div class="astra-card p-5 space-y-3">
              <div class="flex items-center justify-between"><h4 class="text-sm font-bold">Quick Access</h4><button type="button" data-route="#/settings" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button></div>
              <div class="grid grid-cols-2 gap-2 text-xs">
                <button type="button" data-route="#/attendance" class="text-left font-medium hover:text-teal-600 cursor-pointer">9 AM Presence & Swipes</button>
                <button type="button" data-route="#/resignations" class="text-left font-medium hover:text-teal-600 cursor-pointer">Resignation Portal</button>
                <button type="button" data-route="#/directory" class="text-left font-medium hover:text-teal-600 cursor-pointer">Roster & Remove Staff</button>
                <button type="button" data-route="#/disciplinary" class="text-left font-medium hover:text-teal-600 cursor-pointer">Standing & Counseling</button>
                <button type="button" data-route="#/helpdesk" class="text-left font-medium hover:text-teal-600 cursor-pointer">HR Helpdesk (${openTickets})</button>
                <button type="button" data-action="toggle-jarvis" class="text-left font-semibold astra-accent-text hover:underline cursor-pointer">J.A.R.V.I.S & Excel</button>
              </div>
            </div>
          </div>

          <div class="space-y-5">
            <div class="astra-card p-5 space-y-4">
              <div class="flex items-center justify-between"><h4 class="text-sm font-bold">Interactive Attendance Mix</h4><button type="button" data-route="#/attendance" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button></div>
              <div class="flex items-center justify-between gap-4">
                <div data-hover-stat="Attendance Mix (${today}): ${onTimeLogs.length} On Time (${onTimePct}%), ${lateLogs.length} Late (${latePct}%), ${notInCount} Yet to Check In (${pendingPct}%)." class="astra-donut cursor-pointer" style="${donutStyle}"><div class="astra-donut-hole">${todayLogs.length}/${activeEmps.length}</div></div>
                <div class="flex-1 space-y-1.5 text-xs">
                  <div data-hover-stat="On Time Today: ${onTimeLogs.length} staff checked in on or before grace window (${onTimePct}%)." class="flex items-center justify-between cursor-pointer hover:underline"><span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>On Time</span><span class="font-bold font-mono">${onTimeLogs.length} (${onTimePct}%)</span></div>
                  <div data-hover-stat="Late Arrivals Today: ${lateLogs.length} staff arrived past 9:00 AM + grace (${latePct}%)." class="flex items-center justify-between cursor-pointer hover:underline"><span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>Late</span><span class="font-bold font-mono">${lateLogs.length} (${latePct}%)</span></div>
                  <div data-hover-stat="Not Checked In Yet: ${notInCount} active staff awaiting first 9:00 AM PC unlock or portal login (${pendingPct}%)." class="flex items-center justify-between cursor-pointer hover:underline"><span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-slate-400"></span>Pending</span><span class="font-bold font-mono">${notInCount} (${pendingPct}%)</span></div>
                </div>
              </div>
              <div class="space-y-1.5 pt-2 border-t border-black/10 dark:border-white/10"><p class="text-[11px] font-semibold astra-muted">Who is in? (${todayLogs.length})</p>${renderAvatars(todayLogs)}</div>
              <div class="space-y-1.5"><p class="text-[11px] font-semibold astra-muted">Late Arrival (${lateLogs.length})</p>${renderAvatars(lateLogs, 'astra-avatar-late')}</div>
            </div>

            <div class="astra-card p-5 space-y-3">
              <div class="flex items-center justify-between"><h4 class="text-sm font-bold">Department Headcount (Hover Bars)</h4><button type="button" data-route="#/directory" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button></div>
              <div class="space-y-2.5 text-xs">${topDepts.map(([dName, count]) => {
                const pct = Math.max(8, Math.round((count / maxDept) * 100));
                const detail = dName === 'HR' ? "Department 'HR': 1 staff (Susan Pereira only)." : `Department '${e(dName)}': ${count} active staff (${Math.round((count / totalPool) * 100)}% of active workforce).`;
                return `<div data-hover-stat="${detail}" class="space-y-1 cursor-pointer group"><div class="flex items-center justify-between text-[11px]"><span class="font-semibold truncate group-hover:text-teal-600">${e(dName)}</span><span class="font-mono font-bold">${count}</span></div><div class="h-2.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden"><div class="h-full rounded-full bg-teal-600 group-hover:bg-blue-600 transition-all duration-300" style="width: ${pct}%;"></div></div></div>`;
              }).join('')}</div>
            </div>
          </div>

          <div class="space-y-5">
            <div class="astra-card p-5 space-y-3">
              <div><p class="text-sm font-bold">${e(dateLabel)}</p><p class="text-xs astra-muted">${e(dayLabel)} | Shift: 9:00 AM – 6:30 PM</p></div>
              <p id="astra-live-clock" class="text-xl font-extrabold font-mono tracking-wider">${e(clockText)}</p>
              <p class="text-[11px] astra-muted">${myTodayRec ? `First login locked at <strong>${e(myTodayRec.clockInFormatted)}</strong> (${e(myTodayRec.status)})${myTodayRec.clockOutFormatted ? ` • Out: ${e(myTodayRec.clockOutFormatted)}` : ''}` : 'Awaiting first 9:00 AM PC unlock or Present mark.'}</p>
              <div class="flex items-center justify-between pt-1"><button type="button" data-route="#/attendance" class="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">View Swipes</button>${swipeBtnHtml}</div>
            </div>
            <div class="astra-card p-5 space-y-3">
              <div class="flex items-center justify-between"><h4 class="text-sm font-bold">Team on leave</h4><button type="button" data-route="#/leaves" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button></div>
              <p class="text-[11px] font-semibold astra-muted">Recent / Active Requests (${leaveItems.length})</p>
              <div class="space-y-2.5 text-xs">${leaveItems.length ? leaveItems.map((lv) => {
                const n = displayNameOf(lv.employeeName);
                return `<div class="flex items-center justify-between gap-2 pb-2 border-b border-black/10 dark:border-white/10 last:border-0 last:pb-0"><div class="flex items-center gap-2 min-w-0"><span class="astra-avatar astra-avatar-leave">${e(safeInitials(n))}</span><div class="min-w-0"><p class="font-semibold truncate">${e(n)}</p><p class="text-[11px] astra-muted truncate">${e(lv.leaveType)} • ${e(lv.status)}</p></div></div><span class="text-[11px] astra-muted shrink-0 text-right">${e(lv.fromDate)}</span></div>`;
              }).join('') : `<p class="text-xs astra-muted py-2">Everyone is scheduled in — no leave requests logged yet.</p>`}</div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderRollbackView(state) {
    if (!global.AstraRouter.isHr(state)) return `<p class="text-sm astra-muted">HR access required for 50-step rollback and audit log.</p>`;
    const e = global.AstraState.escapeHtml;
    const meta = global.AstraState.getSnapshotsMeta();
    const audit = state.auditLog || [];
    return `
      <div class="space-y-6">
        <div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div><h3 class="text-sm font-bold">50-Step Snapshot Rollback & Audit Log</h3><p class="text-xs astra-muted">Snapshots stored: ${meta.snapshots.length} / ${meta.max} • Shortcuts: Ctrl+Z (Undo), Ctrl+Y (Redo)</p></div>
          <div class="flex gap-2">
            <button id="astra-undo-btn" type="button" ${meta.canUndo ? '' : 'disabled'} class="astra-btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer">Undo (Ctrl+Z)</button>
            <button id="astra-redo-btn" type="button" ${meta.canRedo ? '' : 'disabled'} class="astra-btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer">Redo (Ctrl+Y)</button>
          </div>
        </div>
        <div class="space-y-2 max-h-64 overflow-y-auto">${meta.snapshots.slice().reverse().map((s) => `<div class="astra-card p-3 flex items-center justify-between gap-3 text-xs"><div><p class="font-semibold">${e(s.label)} ${s.isCurrent ? '<span class="astra-accent-text">(Current)</span>' : ''}</p><p class="astra-muted">${e(s.timestamp)}</p></div><button type="button" data-restore-snap="${e(s.id)}" class="px-3 py-1 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 cursor-pointer">Restore</button></div>`).join('')}</div>
        <div class="astra-card p-4 space-y-2">
          <h3 class="text-sm font-bold">Immutable Audit Log (${audit.length})</h3>
          <div class="max-h-64 overflow-y-auto space-y-1.5 text-xs">${audit.length ? audit.slice(0, 60).map((a) => `<div class="border-b border-black/10 dark:border-white/10 pb-1.5"><span class="font-mono astra-muted">${e(a.timestamp)}</span> • <span class="font-semibold">${e(a.actor)}</span> • <span class="astra-accent-text">${e(a.action)}</span> — ${e(a.detail)}</div>`).join('') : `<p class="astra-muted">No audit entries yet.</p>`}</div>
        </div>
      </div>`;
  }

  function bindRollbackEvents() {
    [
      ['astra-undo-btn', () => global.AstraState.undoSnapshot(), 'Undid to'],
      ['astra-redo-btn', () => global.AstraState.redoSnapshot(), 'Redid to']
    ].forEach(([id, fn, verb]) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => { const res = fn(); if (res.ok) { showToast(`${verb}: ${res.snapshot.label}`, 'info'); renderCurrentRoute(); } });
    });
    document.querySelectorAll('[data-restore-snap]').forEach((btn) => btn.addEventListener('click', () => {
      const res = global.AstraState.restoreSnapshotById(btn.getAttribute('data-restore-snap'));
      if (res.ok) { showToast(`Restored snapshot: ${res.snapshot.label}`, 'success'); renderCurrentRoute(); }
    }));
  }

  function renderSubTabs(activeHash) {
    const subEl = document.getElementById('astra-subtabs');
    if (!subEl) return;
    if (['#/home', '#/news', '#/iq-games'].includes(activeHash)) {
      const tabs = [`<button type="button" data-nav-tab="#/home" data-home-tab="dashboard" class="astra-subtab ${activeHash === '#/home' ? 'is-active' : ''}">Home</button>`];
      if (secretUnlocked) {
        tabs.push(`<button type="button" data-nav-tab="#/news" class="astra-subtab ${activeHash === '#/news' ? 'is-active' : ''}">News</button>`, `<button type="button" data-nav-tab="#/iq-games" class="astra-subtab ${activeHash === '#/iq-games' ? 'is-active' : ''}">IQ Games</button>`);
      }
      subEl.innerHTML = tabs.join('');
      return;
    }
    if (activeHash === '#/directory') {
      const cur = global.AstraHrCore.getDirectorySubTab();
      subEl.innerHTML = [['main', 'Directory'], ['org', 'Org Chart'], ['offboarding', 'Off-boarding']].map(([k, lbl]) => `<button type="button" data-action="dir-subtab" data-tab="${k}" class="astra-subtab ${cur === k ? 'is-active' : ''}">${lbl}</button>`).join('');
      return;
    }
    subEl.innerHTML = '';
  }

  function renderCurrentRoute() {
    if (!global.AstraState || !global.AstraRouter || !global.AstraHrCore || !global.AstraAiNews) return;
    const state = global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(state);
    const landingShell = document.getElementById('astra-landing-shell');
    const landingContent = document.getElementById('astra-landing-content');
    const appShell = document.getElementById('astra-app-shell');

    if (!user) {
      if (landingShell) landingShell.classList.remove('hidden');
      if (appShell) appShell.classList.add('hidden');
      if (global.location.hash !== '#/login') { try { global.history.replaceState(null, '', '#/login'); } catch (_) {} }
      if (landingContent) landingContent.innerHTML = global.AstraHrCore.renderLoginView();
      renderJarvisWidget(state); renderGuideOverlay(state);
      global.AstraHrCore.bindHrCoreEvents(renderCurrentRoute, showToast);
      applyMumbaiHeaderLocation();
      refreshIcons();
      return;
    }

    if (landingShell) landingShell.classList.add('hidden');
    if (appShell) appShell.classList.remove('hidden');
    if (!guideOpen && !readFlag(GUIDE_DONE_KEY)) { guideOpen = true; guideStepIndex = 0; }

    const rawHash = global.location.hash && global.location.hash !== '#/login' ? global.location.hash : '#/home';
    let activeHash = '#/home';
    if (['#/news', '#/iq-games'].includes(rawHash)) activeHash = secretUnlocked ? rawHash : '#/home';
    else if (['#/disciplinary', '#/helpdesk', '#/team'].includes(rawHash)) activeHash = rawHash;
    else {
      const check = global.AstraRouter.canAccessRoute(rawHash, state);
      activeHash = check.allowed ? global.AstraRouter.normalizeHash(rawHash) : (check.redirectTo || '#/home');
    }
    if (global.location.hash !== activeHash) { try { global.history.replaceState(null, '', activeHash); } catch (_) {} }

    const titleEl = document.getElementById('astra-view-title');
    const subtitleEl = document.getElementById('astra-view-subtitle');
    const contentEl = document.getElementById('astra-view-content');
    const statusEl = document.getElementById('astra-header-status');

    if (statusEl) statusEl.textContent = `${(state.org && state.org.name) || 'Valad Infotech'} • MUMBAI, INDIA • ${user.loginId} (${user.hierarchyLevel})`;

    const titleMap = { '#/news': 'News', '#/iq-games': 'IQ Games', '#/team': 'My Team', '#/disciplinary': 'Standing & Counseling', '#/helpdesk': 'HR Helpdesk', '#/settings': 'Settings' };
    const routeObj = global.AstraRouter.ROUTES.find((r) => r.hash === activeHash) || { label: 'Home Dashboard' };
    if (titleEl) titleEl.textContent = titleMap[activeHash] || routeObj.label;
    if (subtitleEl) {
      const emp = user.employee || {};
      subtitleEl.textContent = `${state.org.name || 'Valad Infotech'} • Dept: ${emp.department || 'Unassigned'} • Manager: ${emp.reportingManager || 'None'}`;
    }

    renderSubTabs(activeHash);

    const viewMap = {
      '#/home': () => renderHomeView(state),
      '#/news': () => renderNewsPageView(),
      '#/iq-games': () => renderIqGamesPageView(),
      '#/attendance': () => global.AstraHrCore.renderAttendanceView(),
      '#/leaves': () => global.AstraHrCore.renderLeaveTrackerView(),
      '#/resignations': () => global.AstraHrCore.renderResignationsView(),
      '#/team': () => renderMyTeamView(state),
      '#/directory': () => global.AstraHrCore.renderDirectoryAndImportView(),
      '#/credentials': () => global.AstraHrCore.renderCredentialsView(),
      '#/disciplinary': () => renderStandingAndCounselingView(state),
      '#/helpdesk': () => renderHelpdeskView(state),
      '#/rollback': () => renderRollbackView(state),
      '#/settings': () => global.AstraAiNews.renderSettingsAndWindowsView()
    };

    if (contentEl) contentEl.innerHTML = (viewMap[activeHash] || viewMap['#/home'])();

    renderSidebar(state, activeHash);
    updateNotificationBadge(state);
    renderJarvisWidget(state);
    renderGuideOverlay(state);
    global.AstraHrCore.bindHrCoreEvents(renderCurrentRoute, showToast);
    global.AstraAiNews.bindAiNewsAndWindowsEvents(renderCurrentRoute, showToast);
    bindCounselingAndHelpdeskEvents();
    bindRollbackEvents();
    applyMumbaiHeaderLocation();

    if (activeHash === '#/home' && homeSectionTab === 'dashboard') startLiveClockLoop();
    if (activeHash === '#/news') hydrateSecretNewsPage(state, false);
    refreshIcons();
  }

  async function submitJarvisPrompt(rawQuestion) {
    const state = global.AstraState.getState();
    const cleanQ = String(rawQuestion || '').trim();
    if (!cleanQ) return;
    pushJarvisMessage('user', cleanQ);
    const lower = cleanQ.toLowerCase();

    if (secretUnlocked && isHideSecretCommand(lower)) {
      saveSecretUnlockState(false);
      homeSectionTab = 'dashboard';
      try { global.location.hash = '#/home'; } catch (_) {}
      showToast('Hiding News & IQ Games tabs...', 'info');
      return global.setTimeout(() => global.location.reload(), 250);
    }

    if (lower.includes(global.AstraAiNews.SECRET_TRIGGER)) {
      saveSecretUnlockState(true);
      try { global.location.hash = '#/news'; } catch (_) {}
      showToast('Secret unlocked! Refreshing and adding News & IQ Games tabs...', 'success');
      return global.setTimeout(() => global.location.reload(), 250);
    }

    const secret = global.AstraAiNews.handleJarvisSecretOrChoice(cleanQ, state);
    if (secret) {
      if (secret.unlockedSecret) saveSecretUnlockState(true);
      const btns = secret.unlockedSecret ? `<div class="flex flex-wrap gap-1.5 pt-1"><button type="button" data-nav-tab="#/news" class="px-2.5 py-1 rounded-lg bg-teal-700 text-white text-[11px] font-bold cursor-pointer">Open News Page</button><button type="button" data-nav-tab="#/iq-games" class="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold cursor-pointer">Open IQ Games</button></div>` : '';
      pushJarvisMessage('ai', secret.text, btns);
      renderJarvisWidget(state); refreshIcons();
      if (secret.openGames) global.location.hash = '#/iq-games';
      else if (secret.showNews) global.location.hash = '#/news';
      return;
    }

    const navIntent = global.AstraAiNews.detectNavigationIntent(cleanQ);
    if (navIntent) {
      if (global.location.hash !== navIntent.route) global.location.hash = navIntent.route;
      else renderCurrentRoute();
      pushJarvisMessage('ai', `Opening ${navIntent.label} for you.`);
      renderJarvisWidget(state); refreshIcons();
      const thread = document.getElementById('astra-jarvis-chat-thread');
      if (thread) thread.scrollTop = thread.scrollHeight;
      return;
    }

    pushJarvisMessage('ai', 'Thinking...');
    renderJarvisWidget(state); refreshIcons();
    try {
      jarvisMessages[jarvisMessages.length - 1].text = await global.AstraAiNews.askStandaloneGemini(cleanQ, state);
    } catch (err) {
      jarvisMessages[jarvisMessages.length - 1].text = `Couldn't reach Gemini right now (${err && err.message ? err.message : 'network error'}).`;
    }
    renderJarvisWidget(state); refreshIcons();
    const thread = document.getElementById('astra-jarvis-chat-thread');
    if (thread) thread.scrollTop = thread.scrollHeight;
  }

  function bindGlobalDelegatedListeners() {
    if (globalListenersBound) return;
    globalListenersBound = true;

    document.addEventListener('submit', (ev) => {
      if (ev.target && ev.target.id === 'astra-news-prefs-form') {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const saved = global.AstraAiNews.saveNewsPreferences({
          providers: fd.getAll('provider').map(String),
          genres: fd.getAll('genre').map(String),
          tradingTabs: fd.getAll('tradingTab').map(String)
        });
        if (!saved.genres.includes(newsGenreFilter) && newsGenreFilter !== 'All') newsGenreFilter = 'All';
        if (!saved.tradingTabs.includes(activeTradingTab)) activeTradingTab = saved.tradingTabs[0] || 'indian';
        newsCustomizeOpen = false;
        showToast('Saved your MSN News personalization.', 'success');
        renderCurrentRoute();
        hydrateSecretNewsPage(global.AstraState.getState(), true);
      }
    });

    document.addEventListener('mouseover', (ev) => {
      const el = ev.target.closest('[data-hover-stat]');
      const inspector = document.getElementById('astra-hover-inspector-text');
      if (el && inspector) inspector.textContent = el.getAttribute('data-hover-stat') || '';
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' && ev.target && ev.target.id === 'astra-jarvis-chat-input') {
        ev.preventDefault();
        const val = ev.target.value; ev.target.value = '';
        submitJarvisPrompt(val);
        return;
      }
      const t = ev.target;
      if (t && (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable)) return;
      if (!global.AstraRouter || !global.AstraRouter.isHr()) return;

      const key = String(ev.key).toLowerCase();
      if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && key === 'z') {
        ev.preventDefault();
        const res = global.AstraState.undoSnapshot();
        if (res.ok) { showToast(`Undid: ${res.snapshot.label}`, 'info'); renderCurrentRoute(); }
      } else if (((ev.ctrlKey || ev.metaKey) && key === 'y') || ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && key === 'z')) {
        ev.preventDefault();
        const res = global.AstraState.redoSnapshot();
        if (res.ok) { showToast(`Redid: ${res.snapshot.label}`, 'info'); renderCurrentRoute(); }
      }
    });

    document.addEventListener('click', async (ev) => {
      const quickBtn = ev.target.closest('[data-quick-prompt]');
      if (quickBtn) { ev.preventDefault(); return submitJarvisPrompt(quickBtn.getAttribute('data-quick-prompt') || ''); }

      const navTabBtn = ev.target.closest('[data-nav-tab]');
      if (navTabBtn) {
        ev.preventDefault();
        const dest = navTabBtn.getAttribute('data-nav-tab') || '#/home';
        const hTab = navTabBtn.getAttribute('data-home-tab');
        homeSectionTab = hTab || (dest === '#/home' ? 'dashboard' : homeSectionTab);
        if (global.location.hash !== dest) global.location.hash = dest; else renderCurrentRoute();
        return;
      }

      const toggleIqBtn = ev.target.closest('[data-toggle-iq-id]');
      if (toggleIqBtn) {
        const gid = Number(toggleIqBtn.getAttribute('data-toggle-iq-id'));
        if (gid) { if (revealedGameIds.has(gid)) revealedGameIds.delete(gid); else revealedGameIds.add(gid); renderCurrentRoute(); }
        return;
      }

      const exportBtn = ev.target.closest('[data-ai-export-key]');
      if (exportBtn) {
        ev.preventDefault();
        showToast(`J.A.R.V.I.S exported "${exportReportByKey(exportBtn.getAttribute('data-ai-export-key'), global.AstraState.getState())}" for Excel.`, 'success');
        return;
      }

      const actionEl = ev.target.closest('[data-action]');
      if (actionEl) {
        const action = actionEl.getAttribute('data-action');
        ev.preventDefault();

        if (action === 'open-guide') { guideStepIndex = 0; guideOpen = true; renderGuideOverlay(global.AstraState.getState()); return refreshIcons(); }
        if (action === 'skip-guide') { markGuideDismissed(); setSidebarCollapsed(true); return renderGuideOverlay(global.AstraState.getState()); }
        if (action === 'prev-guide') { guideStepIndex = Math.max(0, guideStepIndex - 1); return applyGuideStepSideEffects(GUIDE_STEPS[guideStepIndex]); }
        if (action === 'next-guide') {
          if (guideStepIndex >= GUIDE_STEPS.length - 1) { markGuideDismissed(); setSidebarCollapsed(true); renderGuideOverlay(global.AstraState.getState()); return showToast('Guide complete.', 'success'); }
          guideStepIndex += 1;
          return applyGuideStepSideEffects(GUIDE_STEPS[guideStepIndex]);
        }
        if (action === 'news-subtab') { newsSubTab = actionEl.getAttribute('data-news-tab') === 'markets' ? 'markets' : 'top'; renderCurrentRoute(); if (newsSubTab === 'markets') hydrateSecretNewsPage(global.AstraState.getState(), false); return; }
        if (action === 'toggle-news-customize') { newsCustomizeOpen = !newsCustomizeOpen; return renderCurrentRoute(); }
        if (action === 'news-genre-filter') { newsGenreFilter = actionEl.getAttribute('data-genre') || 'All'; return renderCurrentRoute(); }
        if (action === 'select-trading-tab') { activeTradingTab = actionEl.getAttribute('data-trading-tab') || 'indian'; return renderCurrentRoute(); }
        if (action === 'refresh-secret-news') { showToast('Refreshing MSN news & markets...', 'info'); await hydrateSecretNewsPage(global.AstraState.getState(), true); refreshIcons(); return showToast('News refreshed.', 'success'); }
        if (action === 'refresh-iq-games') { iqShuffleSeed += 1; iqCurrentPage = 1; renderCurrentRoute(); return showToast('IQ Games shuffled & refreshed.', 'success'); }
        if (action === 'iq-cat') { iqCategoryFilter = actionEl.getAttribute('data-cat') || 'All'; iqCurrentPage = 1; return renderCurrentRoute(); }
        if (action === 'iq-page') { iqCurrentPage = Number(actionEl.getAttribute('data-page')) || 1; return renderCurrentRoute(); }
        if (action === 'reset-iq-progress') { revealedGameIds.clear(); iqCurrentPage = 1; iqShuffleSeed = 0; return renderCurrentRoute(); }
        if (action === 'toggle-theme') { applyTheme((document.documentElement.getAttribute('data-theme') || 'light') === 'dark' ? 'light' : 'dark'); return refreshIcons(); }
        if (action === 'toggle-sidebar') {
          const sidebar = document.getElementById('astra-sidebar');
          const btn = document.getElementById('astra-menu-btn');
          if (sidebar) { const collapsed = sidebar.classList.toggle('is-collapsed'); if (btn) btn.setAttribute('aria-expanded', String(!collapsed)); }
          return;
        }
        if (action === 'sign-out') {
          global.AstraHrCore.signOutUser({ clockOutFirst: false });
          jarvisDrawerOpen = false; guideOpen = false; homeSectionTab = 'dashboard';
          setSidebarCollapsed(true);
          showToast('Signed out of VITS Astra HRMS.', 'info');
          global.AstraRouter.navigateTo('#/login', true);
          return renderCurrentRoute();
        }
        if (action === 'toggle-jarvis') { jarvisDrawerOpen = !jarvisDrawerOpen; if (jarvisDrawerOpen) jarvisActiveTab = 'chat'; renderJarvisWidget(global.AstraState.getState()); refreshIcons(); return focusJarvisInputSoon(); }
        if (action === 'close-jarvis') { jarvisDrawerOpen = false; return renderJarvisWidget(global.AstraState.getState()); }
        if (action === 'clear-jarvis-chat') { jarvisMessages = []; renderJarvisWidget(global.AstraState.getState()); refreshIcons(); return focusJarvisInputSoon(); }
        if (action === 'jarvis-tab') { jarvisActiveTab = actionEl.getAttribute('data-tab') === 'export' ? 'export' : 'chat'; jarvisDrawerOpen = true; renderJarvisWidget(global.AstraState.getState()); refreshIcons(); return focusJarvisInputSoon(); }
        if (action === 'jarvis-prompt-export') {
          const input = document.getElementById('astra-ai-export-prompt');
          const q = String((input && input.value) || '').toLowerCase();
          const state = global.AstraState.getState();
          const rules = [
            [['resign', 'notice'], 'hr_resignations'], [['warn', 'counsel', 'standing'], 'hr_counseling'],
            [['leave'], 'hr_leaves'], [['att', 'clock', 'swipe', 'present'], 'hr_attendance'],
            [['roster', 'staff', 'id'], 'hr_roster'], [['head', 'dept'], 'mgmt_dept_summary'], [['audit'], 'hr_audit']
          ];
          const hit = rules.find(([kws]) => kws.some((k) => q.includes(k)));
          const fallback = (getExportSuggestionsForUser(state)[0] && getExportSuggestionsForUser(state)[0].key) || 'self_attendance';
          return showToast(`J.A.R.V.I.S matched & exported "${exportReportByKey(hit ? hit[1] : fallback, state)}" for Excel.`, 'success');
        }
        if (action === 'jarvis-send') {
          const input = document.getElementById('astra-jarvis-chat-input');
          const rawQ = input ? input.value : '';
          if (input) input.value = '';
          await submitJarvisPrompt(rawQ);
          return focusJarvisInputSoon();
        }
        if (action === 'home-clock-in') {
          const user = global.AstraRouter.getCurrentUser();
          if (!user) return;
          const res = global.AstraHrCore.clockInEmployee(user.userId, 'home-swipe');
          showToast(res.ok ? `Marked Present at ${res.record.clockInFormatted} (${res.record.status}).` : (res.error || 'Done'), res.ok ? 'success' : 'info');
          return renderCurrentRoute();
        }
        if (action === 'home-clock-out') {
          const user = global.AstraRouter.getCurrentUser();
          if (!user) return;
          const res = global.AstraHrCore.clockOutEmployee(user.userId);
          if (res.ok) showToast(`Clocked out at ${res.record.clockOutFormatted}.`, 'success');
          return renderCurrentRoute();
        }
        if (action === 'dir-subtab') {
          global.AstraHrCore.setDirectorySubTab(actionEl.getAttribute('data-tab') || 'main');
          return renderCurrentRoute();
        }
      }

      const routeEl = ev.target.closest('[data-route]');
      if (routeEl) {
        ev.preventDefault();
        const dest = routeEl.getAttribute('data-route');
        const hTab = routeEl.getAttribute('data-home-tab');
        const dirJump = routeEl.getAttribute('data-dir-jump');
        homeSectionTab = hTab || (dest === '#/home' ? 'dashboard' : homeSectionTab);
        if (dirJump) global.AstraHrCore.setDirectorySubTab(dirJump);
        if (['#/news', '#/iq-games', '#/disciplinary', '#/helpdesk', '#/team'].includes(dest)) {
          if (global.location.hash !== dest) global.location.hash = dest; else renderCurrentRoute();
        } else {
          global.AstraRouter.navigateTo(dest);
          renderCurrentRoute();
        }
      }
    });

    global.addEventListener('hashchange', renderCurrentRoute);
  }

  async function initShell() {
    secretUnlocked = readFlag(SECRET_UNLOCK_KEY);
    setSidebarCollapsed(true);
    bindGlobalDelegatedListeners();

    try {
      const mods = [['AstraState', 'crypto-and-state.js'], ['AstraRouter', 'router-and-rbac.js'], ['AstraHrCore', 'hr-core.js'], ['AstraAiNews', 'ai-news-and-windows.js']];
      const missing = mods.filter(([k]) => !global[k]).map(([, file]) => file);
      if (missing.length) throw new Error(`Missing or failed module(s): ${missing.join(', ')}. Check Console (F12).`);

      const initialState = global.AstraState.getState();
      applyTheme((initialState.meta && initialState.meta.theme) || 'light');
      await global.AstraHrCore.ensureValadRosterBootstrapped();
      global.AstraRouterOnRoute = renderCurrentRoute;
      renderCurrentRoute();
    } catch (err) {
      const landingContent = document.getElementById('astra-landing-content');
      if (landingContent) {
        landingContent.innerHTML = `<div class="p-4 rounded-xl border border-rose-500/40 text-xs text-rose-700 space-y-1"><p class="font-bold">Startup Error</p><p>${String(err && err.message ? err.message : err)}</p></div>`;
      }
      console.error('VITS Astra HRMS init error:', err);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initShell);
  else initShell();
})(window);
