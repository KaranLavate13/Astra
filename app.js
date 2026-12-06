(function (global) {
  'use strict';

  const SECRET_UNLOCK_KEY = 'astra_hrms_secret_unlocked_v1';
  const GAMES_PER_PAGE = 8;

  let homeSectionTab = 'dashboard'; // 'dashboard' | 'bulletin'
  let secretUnlocked = false;
  let iqCategoryFilter = 'All';
  let iqCurrentPage = 1;
  let revealedGameIds = new Set();
  let jarvisDrawerOpen = false;
  let jarvisActiveTab = 'chat';
  let jarvisMessages = [];
  let liveClockTimer = null;
  let globalListenersBound = false;

  function safeFirstLast(name) {
    if (global.AstraHrCore && typeof global.AstraHrCore.formatFirstLastName === 'function') {
      return global.AstraHrCore.formatFirstLastName(name);
    }
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).join(' ') || 'Team Member';
  }

  function isHideSecretCommand(text) {
    const t = String(text || '').trim().toLowerCase();
    return (
      t === 'hide' ||
      t === 'hide it' ||
      t.includes('hide news') ||
      t.includes('hide game') ||
      t.includes('hide tab') ||
      t.includes('hide secret') ||
      t.includes('lock news') ||
      t.includes('lock game') ||
      t.includes('close news') ||
      t.includes('close game')
    );
  }

  function loadSecretUnlockState() {
    try {
      return global.localStorage.getItem(SECRET_UNLOCK_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function saveSecretUnlockState(val) {
    secretUnlocked = Boolean(val);
    try {
      if (secretUnlocked) {
        global.localStorage.setItem(SECRET_UNLOCK_KEY, '1');
      } else {
        global.localStorage.removeItem(SECRET_UNLOCK_KEY);
      }
    } catch (_) {}
  }

  function showToast(message, type = 'info') {
    const stack = document.getElementById('astra-toast-stack');
    if (!stack) return;
    const toast = document.createElement('div');
    const accent =
      type === 'error'
        ? 'border-rose-500/50 text-rose-800 dark:text-rose-200'
        : type === 'success'
        ? 'border-emerald-500/50 text-emerald-800 dark:text-emerald-200'
        : 'border-teal-500/40';
    toast.className = `astra-overlay-surface pointer-events-auto rounded-2xl px-4 py-3 text-xs font-medium border ${accent}`;
    toast.textContent = String(message || '');
    stack.appendChild(toast);
    global.setTimeout(() => {
      toast.remove();
    }, 4200);
  }

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      try {
        global.lucide.createIcons();
      } catch (_) {}
    }
  }

  function applyTheme(themeName) {
    const next = themeName === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    document.querySelectorAll('.astra-theme-label').forEach((el) => {
      el.textContent = next === 'dark' ? 'Dark' : 'Light';
    });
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
    if (hr < 12) return 'Good Morning';
    if (hr < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  function formatLiveClockParts() {
    const now = new Date();
    const dateLabel = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
    const dayLabel = now.toLocaleDateString('en-US', { weekday: 'long' });
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return { dateLabel, dayLabel, clockText: `${hh} : ${mm} : ${ss}` };
  }

  function startLiveClockLoop() {
    if (liveClockTimer) return;
    liveClockTimer = global.setInterval(() => {
      const clockEl = document.getElementById('astra-live-clock');
      if (clockEl) {
        clockEl.textContent = formatLiveClockParts().clockText;
      }
    }, 1000);
  }

  function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
    const blob = new Blob([String(content || '')], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function downloadExcelCsv(filename, headers, rows) {
    const bom = String.fromCharCode(0xfeff);
    const csvLines = [
      headers.map(global.AstraState.escapeCsvCell).join(','),
      ...rows.map((r) => r.map(global.AstraState.escapeCsvCell).join(','))
    ];
    downloadTextFile(
      filename.endsWith('.csv') ? filename : `${filename}.csv`,
      bom + csvLines.join('\r\n'),
      'text/csv;charset=utf-8;'
    );
  }

  function getExportSuggestionsForUser(state) {
    const user = global.AstraRouter.getCurrentUser(state);
    const isHr = global.AstraRouter.isHr(state);
    const level = String((user && user.hierarchyLevel) || '').toLowerCase();
    const isMgmt =
      isHr ||
      level === 'manager' ||
      level === 'upper level' ||
      global.AstraRouter.isTeamLead(state);

    const suggestions = [];

    if (isHr || isMgmt) {
      suggestions.push({
        key: 'hr_roster',
        title: 'Employee Roster & Login IDs',
        desc: 'All Valad staff with First Last names and First3.Last2 IDs.'
      });
      suggestions.push({
        key: 'hr_attendance',
        title: 'Daily & Historical Attendance Log',
        desc: '09:00 AM shift check-ins, Present / Late status, and LAN unlock sources.'
      });
      suggestions.push({
        key: 'hr_leaves',
        title: 'Leave Tracker & Approvals',
        desc: 'All leave requests, dates, reasons, approval status, and approvers.'
      });
      suggestions.push({
        key: 'hr_resignations',
        title: 'Resignations & Notice Periods',
        desc: 'On Spot, Early Release, and Whole Notice Period requests with Susan decisions.'
      });
    }

    if (isMgmt || isHr) {
      suggestions.push({
        key: 'mgmt_dept_summary',
        title: 'Department & Tier Headcount Summary',
        desc: 'Headcount rollup by department and hierarchy tier.'
      });
      suggestions.push({
        key: 'mgmt_expenses',
        title: 'Expense Claims & Reimbursements',
        desc: 'Staff expense claims, categories, amounts, and approval status.'
      });
    }

    if (isHr) {
      suggestions.push({
        key: 'hr_audit',
        title: 'Audit & Change Trail',
        desc: 'Timestamped actions, actors, and system changes.'
      });
    }

    if (!suggestions.length) {
      suggestions.push({
        key: 'self_attendance',
        title: 'My Attendance & Swipe History',
        desc: 'Your personal 09:00 AM – 06:30 PM attendance logs.'
      });
      suggestions.push({
        key: 'self_resignations',
        title: 'My Resignation & Notice Status',
        desc: 'Your submitted resignation type, requested LWD, and status.'
      });
    }

    return suggestions;
  }

  function exportReportByKey(reportKey, state) {
    const today = global.AstraHrCore.todayLocalDateStr();
    const user = global.AstraRouter.getCurrentUser(state);

    if (reportKey === 'hr_roster') {
      const emps = state.employees || [];
      downloadExcelCsv(
        `valad-employee-roster-${today}.csv`,
        ['Login ID', 'Employee Name', 'Employee Code', 'Department', 'Designation', 'Hierarchy Tier', 'Reporting Manager', 'DOJ', 'Status'],
        emps.map((m) => [
          m.loginId, safeFirstLast(m.name), m.employeeCode, m.department, m.designation,
          m.hierarchyLevel, safeFirstLast(m.reportingManager), m.doj, m.status
        ])
      );
      return 'Employee Roster & Login IDs';
    }

    if (reportKey === 'hr_attendance') {
      const logs = state.attendance || [];
      downloadExcelCsv(
        `valad-attendance-${today}.csv`,
        ['Date', 'Login ID', 'Employee Name', 'Department', 'First In', 'Clock Out', 'Status', 'Source'],
        logs.map((a) => [
          a.date, a.loginId, safeFirstLast(a.employeeName), a.department,
          a.clockInFormatted, a.clockOutFormatted || '', a.status, a.source || 'portal'
        ])
      );
      return 'Daily & Historical Attendance Log';
    }

    if (reportKey === 'hr_leaves') {
      const leaves = state.leaves || [];
      downloadExcelCsv(
        `valad-leaves-${today}.csv`,
        ['Login ID', 'Employee Name', 'Leave Type', 'From Date', 'To Date', 'Reason', 'Status', 'Decided By'],
        leaves.map((l) => [
          l.loginId, safeFirstLast(l.employeeName), l.leaveType, l.fromDate,
          l.toDate, l.reason, l.status, l.decidedBy || ''
        ])
      );
      return 'Leave Tracker & Approvals';
    }

    if (reportKey === 'hr_resignations' || reportKey === 'self_resignations') {
      const list =
        reportKey === 'self_resignations'
          ? (state.resignations || []).filter((r) => r.employeeId === (user && user.userId))
          : state.resignations || [];
      downloadExcelCsv(
        `valad-resignations-${today}.csv`,
        ['Login ID', 'Employee Name', 'Resignation Type', 'Requested LWD', 'Reason', 'Status', 'Decided By'],
        list.map((r) => [
          r.loginId, safeFirstLast(r.employeeName), r.resignationType, r.requestedLwd,
          r.reason, r.status, r.decidedBy || ''
        ])
      );
      return 'Resignations & Notice Periods';
    }

    if (reportKey === 'hr_audit') {
      const aud = state.auditLog || [];
      downloadExcelCsv(
        `valad-audit-log-${today}.csv`,
        ['Timestamp', 'Actor', 'Role', 'Action', 'Detail'],
        aud.map((x) => [x.timestamp, x.actor, x.role, x.action, x.detail])
      );
      return 'Audit & Change Trail';
    }

    if (reportKey === 'mgmt_expenses') {
      const exps = state.expenses || [];
      downloadExcelCsv(
        `valad-expenses-${today}.csv`,
        ['Login ID', 'Employee Name', 'Category', 'Amount', 'Notes', 'Status'],
        exps.map((x) => [x.loginId, safeFirstLast(x.employeeName), x.category, x.amount, x.notes, x.status])
      );
      return 'Expense Claims & Reimbursements';
    }

    if (reportKey === 'mgmt_dept_summary') {
      const map = new Map();
      for (const emp of state.employees || []) {
        const key = `${emp.department || 'Unassigned'} | ${emp.hierarchyLevel || 'Employee'}`;
        map.set(key, (map.get(key) || 0) + 1);
      }
      const rows = Array.from(map.entries()).map(([k, count]) => {
        const [d, t] = k.split(' | ');
        return [d, t, count];
      });
      downloadExcelCsv(`valad-headcount-summary-${today}.csv`, ['Department', 'Hierarchy Tier', 'Headcount'], rows);
      return 'Department & Tier Headcount Summary';
    }

    const myLogs = (state.attendance || []).filter((a) => a.employeeId === (user && user.userId));
    downloadExcelCsv(
      `my-attendance-${today}.csv`,
      ['Date', 'First In', 'Clock Out', 'Status'],
      myLogs.map((a) => [a.date, a.clockInFormatted, a.clockOutFormatted || '', a.status])
    );
    return 'My Attendance & Swipe History';
  }

  function ensureJarvisThread(user) {
    if (!jarvisMessages.length) {
      jarvisMessages.push({
        sender: 'ai',
        text: `Hey ${user ? user.loginId : 'there'} — J.A.R.V.I.S is online. Ask about headcount, 9 AM attendance, leaves, or resignations.`
      });
    }
  }

  function pushJarvisMessage(sender, text, extraHtml = '') {
    jarvisMessages.push({ sender, text: String(text || ''), extraHtml });
    if (jarvisMessages.length > 30) {
      jarvisMessages = jarvisMessages.slice(-30);
    }
  }

  function renderJarvisWidget(state) {
    const container = document.getElementById('astra-jarvis-container');
    if (!container) return;
    const user = global.AstraRouter.getCurrentUser(state);

    if (!user) {
      container.innerHTML = '';
      jarvisDrawerOpen = false;
      return;
    }

    ensureJarvisThread(user);
    const e = global.AstraState.escapeHtml;
    const suggestions = getExportSuggestionsForUser(state);

    const threadHtml = jarvisMessages
      .map((m) => {
        if (m.sender === 'user') {
          return `
            <div class="flex justify-end">
              <div class="max-w-[82%] px-3 py-2 rounded-2xl rounded-br-sm bg-teal-700 text-white text-xs leading-relaxed shadow-sm">
                ${e(m.text)}
              </div>
            </div>`;
        }
        return `
          <div class="flex items-start gap-2">
            <div class="w-6 h-6 rounded-full bg-teal-600/15 text-teal-700 dark:text-teal-300 flex items-center justify-center text-[10px] font-extrabold shrink-0 mt-0.5">AI</div>
            <div class="max-w-[85%] px-3 py-2 rounded-2xl rounded-tl-sm border border-black/10 dark:border-white/10 bg-white/80 dark:bg-slate-900/75 text-xs leading-relaxed space-y-2">
              <p>${e(m.text)}</p>
              ${m.extraHtml || ''}
            </div>
          </div>`;
      })
      .join('');

    const drawerBody =
      jarvisActiveTab === 'chat'
        ? `
        <div class="space-y-3">
          <div class="flex flex-wrap gap-1.5">
            <button type="button" data-quick-prompt="Headcount" class="px-2.5 py-1 rounded-full text-[11px] font-semibold astra-btn-ghost cursor-pointer">Headcount</button>
            <button type="button" data-quick-prompt="9 AM Attendance" class="px-2.5 py-1 rounded-full text-[11px] font-semibold astra-btn-ghost cursor-pointer">Attendance</button>
            <button type="button" data-quick-prompt="Resignations" class="px-2.5 py-1 rounded-full text-[11px] font-semibold astra-btn-ghost cursor-pointer">Resignations</button>
            ${secretUnlocked ? `<button type="button" data-quick-prompt="hide it" class="px-2.5 py-1 rounded-full text-[11px] font-semibold astra-btn-ghost text-rose-600 dark:text-rose-400 cursor-pointer">Hide Tabs</button>` : ''}
          </div>

          <div id="astra-jarvis-chat-thread" class="space-y-2.5 p-2.5 rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] max-h-60 overflow-y-auto">
            ${threadHtml}
          </div>

          <div class="flex items-center gap-1.5">
            <input id="astra-jarvis-chat-input" type="text" placeholder="Message J.A.R.V.I.S..." class="flex-1 px-3.5 py-2 rounded-full border border-black/15 dark:border-white/15 bg-white/90 dark:bg-slate-900/85 text-xs" />
            <button type="button" data-action="jarvis-ask-tier1" class="px-3.5 py-2 rounded-full text-xs font-bold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Send</button>
          </div>

          <div class="flex items-center justify-between text-[11px] astra-muted">
            <span>Zero-key local copilot</span>
            <button type="button" data-action="jarvis-ask-tier2" class="font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
              WebLLM (${e(global.AstraAiNews.WEBLLM_MODEL_ID.split('-')[0])})
            </button>
          </div>
        </div>`
        : `
        <div class="space-y-2">
          <div class="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
            ${suggestions
              .map(
                (s) => `
              <button type="button" data-ai-export-key="${e(s.key)}" class="w-full text-left p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-teal-500/50 transition cursor-pointer">
                <p class="text-xs font-semibold astra-accent-text">${e(s.title)}</p>
                <p class="text-[11px] astra-muted mt-0.5">${e(s.desc)}</p>
              </button>`
              )
              .join('')}
          </div>
          <div class="pt-2 border-t border-black/10 dark:border-white/10 space-y-1.5">
            <label class="block text-[11px] font-semibold astra-muted">Or tell J.A.R.V.I.S what Excel report you need:</label>
            <div class="flex gap-1.5">
              <input id="astra-ai-export-prompt" type="text" placeholder="e.g. leaves, attendance, resignations, roster..." class="flex-1 px-3 py-1.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/85 dark:bg-slate-900/80 text-xs" />
              <button type="button" data-action="jarvis-prompt-export" class="px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Export</button>
            </div>
          </div>
        </div>`;

    container.innerHTML = `
      <button
        id="astra-ai-export-fab"
        type="button"
        data-action="toggle-jarvis"
        aria-label="Open J.A.R.V.I.S Assistant"
        class="astra-overlay-surface fixed bottom-4 left-4 z-40 px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-2 hover:scale-[1.02] transition cursor-pointer"
      >
        <i data-lucide="sparkles" class="w-4 h-4 astra-accent-text"></i>
        <span>J.A.R.V.I.S</span>
      </button>

      <div
        id="astra-jarvis-drawer"
        class="astra-overlay-surface ${jarvisDrawerOpen ? '' : 'hidden'} fixed bottom-16 left-4 z-40 w-80 sm:w-96 max-h-[80vh] overflow-y-auto rounded-[22px] p-4 space-y-3"
      >
        <div class="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-2">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <div>
              <p class="text-xs font-bold">J.A.R.V.I.S</p>
              <p class="text-[11px] astra-muted">${e(user.loginId)} • ${e(user.hierarchyLevel)}</p>
            </div>
          </div>
          <button type="button" data-action="close-jarvis" class="astra-btn-ghost px-2 py-1 rounded-lg text-xs cursor-pointer">Close</button>
        </div>

        <div class="flex gap-1 border-b border-black/10 dark:border-white/10">
          <button type="button" data-action="jarvis-tab" data-tab="chat" class="astra-subtab ${jarvisActiveTab === 'chat' ? 'is-active' : ''}">Chat</button>
          <button type="button" data-action="jarvis-tab" data-tab="export" class="astra-subtab ${jarvisActiveTab === 'export' ? 'is-active' : ''}">Excel Reports</button>
        </div>

        ${drawerBody}
      </div>
    `;
  }

  function renderSidebar(state, activeHash) {
    const railEl = document.getElementById('astra-icon-rail');
    const navEl = document.getElementById('astra-nav-items');
    const userBoxEl = document.getElementById('astra-sidebar-user');
    if (!railEl || !navEl) return;

    const e = global.AstraState.escapeHtml;
    const user = global.AstraRouter.getCurrentUser(state);
    if (!user) return;

    const visibleRoutes = global.AstraRouter.getVisibleRoutes(state).filter((r) => r.hash !== '#/login');
    const visibleSet = new Set(visibleRoutes.map((r) => r.hash));
    const dirSubTab = global.AstraHrCore.getDirectorySubTab();

    const railItems = [
      { hash: '#/home', icon: 'layout-dashboard', title: 'Home' },
      ...(secretUnlocked
        ? [
            { hash: '#/news', icon: 'newspaper', title: 'News' },
            { hash: '#/iq-games', icon: 'gamepad-2', title: 'IQ Games' }
          ]
        : []),
      { hash: '#/directory', icon: 'users', title: 'Employee & Roster' },
      { hash: '#/attendance', icon: 'clock', title: 'Attendance & Live Status' },
      { hash: '#/leaves', icon: 'calendar-off', title: 'Leave Tracker' },
      { hash: '#/resignations', icon: 'file-output', title: 'Resignation Portal' },
      { hash: '#/team', icon: 'users-round', title: 'My Team' },
      { hash: '#/expenses', icon: 'receipt', title: 'Expense Claims' },
      { hash: '#/helpdesk', icon: 'life-buoy', title: 'Helpdesk' },
      { hash: '#/documents', icon: 'folder-lock', title: 'Policy Vault' },
      { hash: '#/rollback', icon: 'history', title: '50-Step Rollback' },
      { hash: '#/settings', icon: 'settings', title: 'Settings' }
    ].filter((it) => it.hash === '#/news' || it.hash === '#/iq-games' || visibleSet.has(it.hash));

    railEl.innerHTML = railItems
      .map(
        (it) => `
      <button
        type="button"
        data-route="${e(it.hash)}"
        title="${e(it.title)}"
        class="astra-rail-btn ${activeHash === it.hash ? 'is-active' : ''}"
      >
        <i data-lucide="${e(it.icon)}" class="w-4 h-4"></i>
      </button>`
      )
      .join('');

    const homeGroupItems = [
      { hash: '#/home', homeTab: 'dashboard', icon: 'layout-dashboard', label: 'Home' }
    ];
    if (secretUnlocked) {
      homeGroupItems.push({ hash: '#/news', icon: 'newspaper', label: 'News' });
      homeGroupItems.push({ hash: '#/iq-games', icon: 'gamepad-2', label: 'IQ Games' });
    }
    homeGroupItems.push({ hash: '#/home', homeTab: 'bulletin', icon: 'megaphone', label: 'Valad Bulletin' });

    const groups = [
      {
        label: 'Home & Bulletin',
        items: homeGroupItems
      },
      {
        label: 'Employee & Exit',
        items: [
          { hash: '#/directory', dirTab: 'main', icon: 'users', label: 'Directory & Profiles' },
          { hash: '#/directory', dirTab: 'org', icon: 'network', label: 'Org Chart' },
          { hash: '#/directory', dirTab: 'offboarding', icon: 'user-minus', label: 'Employee Off-boarding' },
          { hash: '#/resignations', icon: 'file-output', label: 'Resignation Portal' },
          { hash: '#/team', icon: 'users-round', label: 'My Team' },
          { hash: '#/credentials', icon: 'key-round', label: 'Credentials Hub' }
        ]
      },
      {
        label: 'Time & Leave',
        items: [
          { hash: '#/attendance', icon: 'clock', label: 'Attendance & Live Status' },
          { hash: '#/leaves', icon: 'calendar-off', label: 'Leave Tracker' }
        ]
      },
      {
        label: 'Operations & Admin',
        items: [
          { hash: '#/expenses', icon: 'receipt', label: 'Expense Claims' },
          { hash: '#/performance', icon: 'target', label: 'Goals & Reviews' },
          { hash: '#/disciplinary', icon: 'shield-alert', label: 'Standing & Counseling' },
          { hash: '#/helpdesk', icon: 'life-buoy', label: 'HR Helpdesk' },
          { hash: '#/documents', icon: 'folder-lock', label: 'Policy Vault' },
          { hash: '#/rollback', icon: 'history', label: '50-Step Rollback & Audit' },
          { hash: '#/settings', icon: 'sliders-horizontal', label: 'HRMS & LAN Settings' }
        ]
      }
    ];

    navEl.innerHTML = groups
      .map((grp) => {
        const filtered = grp.items.filter((it) => it.hash === '#/news' || it.hash === '#/iq-games' || visibleSet.has(it.hash));
        if (!filtered.length) return '';
        const links = filtered
          .map((it) => {
            let isCurrent = activeHash === it.hash;
            if (it.hash === '#/home' && it.homeTab) {
              isCurrent = activeHash === '#/home' && homeSectionTab === it.homeTab;
            } else if (it.dirTab) {
              isCurrent = activeHash === '#/directory' && dirSubTab === it.dirTab;
            }
            const extraAttr = it.homeTab
              ? `data-home-tab="${e(it.homeTab)}"`
              : it.dirTab
              ? `data-dir-jump="${e(it.dirTab)}"`
              : '';
            return `
              <a
                href="${e(it.hash)}"
                data-route="${e(it.hash)}"
                ${extraAttr}
                class="astra-nav-item"
                ${isCurrent ? 'aria-current="page"' : ''}
              >
                <span class="inline-flex items-center gap-2 min-w-0">
                  <i data-lucide="${e(it.icon)}" class="w-3.5 h-3.5 astra-accent-text shrink-0"></i>
                  <span class="truncate">${e(it.label)}</span>
                </span>
              </a>
            `;
          })
          .join('');
        return `<div class="space-y-0.5"><p class="astra-nav-group-label">${e(grp.label)}</p>${links}</div>`;
      })
      .join('');

    if (userBoxEl) {
      const displayName = safeFirstLast((user.employee && user.employee.name) || user.loginId);
      userBoxEl.innerHTML = `
        <div class="flex items-center gap-2.5 px-1">
          <div class="astra-avatar">${e(global.AstraHrCore.getInitials(displayName))}</div>
          <div class="min-w-0">
            <p class="font-bold text-xs truncate">${e(displayName)}</p>
            <p class="text-[11px] astra-muted truncate">${e(user.loginId)} • ${e(user.hierarchyLevel)}</p>
          </div>
        </div>
        <div class="flex gap-1.5">
          <button type="button" data-route="#/settings" class="flex-1 astra-btn-ghost px-2 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer">
            Change Password
          </button>
        </div>
      `;
    }
  }

  function updateNotificationBadge(state) {
    const badge = document.getElementById('astra-notif-badge');
    if (!badge) return;
    const pendingLeaves = (state.leaves || []).filter((l) => l.status === 'Pending').length;
    const pendingExpenses = (state.expenses || []).filter((x) => x.status === 'Pending').length;
    const pendingResigns = (state.resignations || []).filter((r) => r.status === 'Pending').length;
    const openTickets = (state.tickets || []).filter((t) => t.status === 'Open').length;
    const total = pendingLeaves + pendingExpenses + pendingResigns + openTickets;
    if (total > 0) {
      badge.textContent = String(total > 99 ? '99+' : total);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function renderNewsPageView() {
    return `
      <div class="space-y-5">
        <div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-bold">MSN Visual News Feed</h3>
            <p id="astra-secret-news-meta" class="text-xs astra-muted">Loading visual news cards...</p>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" data-action="refresh-secret-news" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">
              Refresh Feed
            </button>
            <button type="button" data-route="#/iq-games" class="astra-pill px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">
              IQ Games →
            </button>
          </div>
        </div>
        <div id="astra-secret-news-cards" class="space-y-4">
          <div class="astra-card h-64 animate-pulse p-5 flex items-end">
            <p class="text-xs astra-muted">Fetching visual news stories...</p>
          </div>
        </div>
      </div>
    `;
  }

  function paintNewsCards(feed) {
    const wrap = document.getElementById('astra-secret-news-cards');
    const meta = document.getElementById('astra-secret-news-meta');
    if (!wrap) return;
    const e = global.AstraState.escapeHtml;
    const items = (feed && Array.isArray(feed.items)) ? feed.items : [];
    if (meta && feed) {
      meta.textContent = `${feed.stage || 'News Deck'} • ${feed.fromCache ? 'Cached (15m)' : 'Live'} • ${items.length} stories`;
    }
    if (!items.length) {
      wrap.innerHTML = `<div class="astra-card p-6 text-xs astra-muted">No news cards available right now.</div>`;
      return;
    }

    const hero = items[0];
    const side = items.slice(1, 4);
    const grid = items.slice(4);

    const openTag = (url, cls) =>
      url
        ? `<a href="${e(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">`
        : `<article class="${cls}">`;
    const closeTag = (url) => (url ? '</a>' : '</article>');

    const heroHtml = `
      ${openTag(hero.url, 'lg:col-span-2 group relative rounded-[20px] overflow-hidden min-h-[300px] sm:min-h-[350px] flex flex-col justify-end border border-black/10 dark:border-white/10 shadow-md')}
        <img src="${e(hero.imageUrl)}" alt="${e(hero.title)}" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-transparent"></div>
        <div class="relative z-10 p-5 sm:p-6 text-white space-y-1.5">
          <div class="flex items-center gap-2 text-[11px] font-bold">
            <span class="px-2.5 py-0.5 rounded-full bg-teal-500 text-white">${e(hero.category || 'Top Story')}</span>
            <span class="text-slate-200">${e(hero.source || 'News')}</span>
            <span class="text-slate-300">• ${e(hero.publishedAt || 'Today')}</span>
          </div>
          <h4 class="text-lg sm:text-2xl font-extrabold leading-snug">${e(hero.title)}</h4>
          ${hero.summary ? `<p class="text-xs sm:text-sm text-slate-200 line-clamp-2 max-w-2xl">${e(hero.summary)}</p>` : ''}
        </div>
      ${closeTag(hero.url)}
    `;

    const sideHtml = side.length
      ? `<div class="flex flex-col gap-3">
          ${side
            .map(
              (st) => `
            ${openTag(st.url, 'astra-card group flex items-stretch gap-3 p-2.5 overflow-hidden hover:border-teal-500/50 transition')}
              <div class="w-28 h-24 rounded-xl overflow-hidden shrink-0 bg-slate-800">
                <img src="${e(st.imageUrl)}" alt="${e(st.title)}" loading="lazy" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              </div>
              <div class="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <span class="text-[10px] font-bold uppercase astra-accent-text">${e(st.category || 'News')} • ${e(st.source || '')}</span>
                <h5 class="text-xs font-bold leading-snug line-clamp-2">${e(st.title)}</h5>
                <span class="text-[10px] astra-muted">${e(st.publishedAt || 'Today')}</span>
              </div>
            ${closeTag(st.url)}
          `
            )
            .join('')}
        </div>`
      : '';

    const gridHtml = grid.length
      ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${grid
            .map(
              (st) => `
            ${openTag(st.url, 'astra-card group overflow-hidden flex flex-col hover:border-teal-500/50 transition')}
              <div class="relative aspect-video w-full overflow-hidden bg-slate-800">
                <img src="${e(st.imageUrl)}" alt="${e(st.title)}" loading="lazy" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/75 text-white">${e(st.category || 'News')}</span>
              </div>
              <div class="p-4 flex-1 flex flex-col justify-between space-y-2 text-xs">
                <div class="space-y-1">
                  <p class="text-[11px] astra-muted flex items-center justify-between">
                    <span class="font-semibold">${e(st.source || 'News')}</span>
                    <span>${e(st.publishedAt || 'Today')}</span>
                  </p>
                  <h5 class="text-sm font-bold leading-snug">${e(st.title)}</h5>
                  ${st.summary ? `<p class="astra-muted line-clamp-2 leading-relaxed">${e(st.summary)}</p>` : ''}
                </div>
                ${st.url ? `<span class="text-[11px] font-semibold astra-accent-text">Open story ↗</span>` : ''}
              </div>
            ${closeTag(st.url)}
          `
            )
            .join('')}
        </div>`
      : '';

    wrap.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        ${heroHtml}
        ${sideHtml}
      </div>
      ${gridHtml}
    `;
  }

  async function hydrateSecretNewsPage(state, forceRefresh = false) {
    if (!global.AstraAiNews || typeof global.AstraAiNews.fetchMsnNewsFeed !== 'function') return;
    const feed = await global.AstraAiNews.fetchMsnNewsFeed(state, forceRefresh);
    paintNewsCards(feed);
  }

  // PAGINATED IQ GAMES PAGE WITH VISUAL BANNER CARDS
  function renderIqGamesPageView() {
    const e = global.AstraState.escapeHtml;
    const allGames =
      global.AstraAiNews && typeof global.AstraAiNews.build100CognitiveGames === 'function'
        ? global.AstraAiNews.build100CognitiveGames()
        : [];

    const categories = [
      'All',
      'Number Logic & Sequences',
      'Word & Anagram Puzzles',
      'Spatial & Pattern Grids',
      'Memory & Stroop Reflex',
      'Deductive & Truth Riddles'
    ];

    const filtered =
      iqCategoryFilter === 'All'
        ? allGames
        : allGames.filter((g) => g.category === iqCategoryFilter);

    const totalPages = Math.max(1, Math.ceil(filtered.length / GAMES_PER_PAGE));
    if (iqCurrentPage > totalPages) iqCurrentPage = totalPages;
    if (iqCurrentPage < 1) iqCurrentPage = 1;

    const startIdx = (iqCurrentPage - 1) * GAMES_PER_PAGE;
    const pageGames = filtered.slice(startIdx, startIdx + GAMES_PER_PAGE);

    const pageButtons = [];
    for (let p = 1; p <= totalPages; p += 1) {
      pageButtons.push(
        `<button type="button" data-action="iq-page" data-page="${p}" class="w-8 h-8 rounded-xl text-xs font-bold cursor-pointer ${
          p === iqCurrentPage ? 'bg-teal-700 text-white' : 'astra-btn-ghost'
        }">${p}</button>`
      );
    }

    return `
      <div class="space-y-5">
        <div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-bold">IQ Mini-Games Arcade</h3>
            <p class="text-xs astra-muted">Page <strong>${iqCurrentPage}</strong> of <strong>${totalPages}</strong> • Showing ${pageGames.length} of ${filtered.length} games • Revealed: <strong>${revealedGameIds.size}</strong> / 100</p>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" data-action="reset-iq-progress" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">
              Reset
            </button>
            <button type="button" data-route="#/news" class="astra-pill px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">
              ← MSN News
            </button>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          ${categories
            .map(
              (cat) => `
            <button
              type="button"
              data-action="iq-cat"
              data-cat="${e(cat)}"
              class="px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                iqCategoryFilter === cat ? 'bg-teal-700 text-white' : 'astra-btn-ghost'
              }"
            >
              ${e(cat)}
            </button>`
            )
            .join('')}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          ${pageGames
            .map((g, idx) => {
              const shown = revealedGameIds.has(g.id);
              const bannerImg =
                global.AstraAiNews && typeof global.AstraAiNews.getMsnCardSvg === 'function'
                  ? global.AstraAiNews.getMsnCardSvg(`${g.category.split(' ')[0]} #${g.id}`, idx + iqCurrentPage)
                  : '';
              return `
                <article class="astra-card overflow-hidden flex flex-col justify-between hover:border-teal-500 transition">
                  <div>
                    <div class="relative h-28 w-full overflow-hidden bg-slate-800">
                      <img src="${e(bannerImg)}" alt="Game #${g.id} banner" class="w-full h-full object-cover" />
                      <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent"></div>
                      <div class="absolute bottom-2 left-3 right-3 flex items-center justify-between text-white">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-600">GAME #${g.id}</span>
                        <span class="text-[10px] font-semibold text-slate-200 truncate ml-2">${e(g.category)}</span>
                      </div>
                    </div>
                    <div class="p-4 space-y-2">
                      <p class="font-bold text-xs leading-snug">${e(g.prompt)}</p>
                      <p class="${shown ? '' : 'hidden'} text-[11px] font-bold text-emerald-700 dark:text-emerald-300 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                        Answer: ${e(g.answer)}
                      </p>
                    </div>
                  </div>
                  <div class="px-4 pb-4 pt-1 flex items-center justify-between">
                    <button type="button" data-toggle-iq-id="${g.id}" class="px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
                      ${shown ? 'Hide Answer' : 'Play & Reveal'}
                    </button>
                    <span class="text-[10px] astra-muted">${shown ? 'Solved' : 'Challenge'}</span>
                  </div>
                </article>`;
            })
            .join('')}
        </div>

        <!-- PAGINATION CONTROLS -->
        <div class="astra-card p-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            data-action="iq-page"
            data-page="${Math.max(1, iqCurrentPage - 1)}"
            ${iqCurrentPage <= 1 ? 'disabled' : ''}
            class="astra-btn-ghost px-3.5 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            ← Previous Page
          </button>

          <div class="flex flex-wrap items-center gap-1 max-w-full overflow-x-auto py-0.5">
            ${pageButtons.join('')}
          </div>

          <button
            type="button"
            data-action="iq-page"
            data-page="${Math.min(totalPages, iqCurrentPage + 1)}"
            ${iqCurrentPage >= totalPages ? 'disabled' : ''}
            class="astra-btn-ghost px-3.5 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Next Page →
          </button>
        </div>
      </div>
    `;
  }

  function renderHomeView(state) {
    const e = global.AstraState.escapeHtml;
    const user = global.AstraRouter.getCurrentUser(state);
    const today = global.AstraHrCore.todayLocalDateStr();
    const { dateLabel, dayLabel, clockText } = formatLiveClockParts();
    const displayName = safeFirstLast((user && user.employee && user.employee.name) || (user && user.loginId) || 'Team Member');
    const firstName = displayName.split(/\s+/)[0] || displayName;

    const emps = state.employees || [];
    const activeEmps = emps.filter((x) => x.status !== 'Offboarded');
    const pendingClaims = (state.expenses || []).filter((x) => x.status === 'Pending').length;
    const openTickets = (state.tickets || []).filter((t) => t.status === 'Open').length;
    const pendingLeaves = (state.leaves || []).filter((l) => l.status === 'Pending').length;
    const pendingResigns = (state.resignations || []).filter((r) => r.status === 'Pending').length;
    const totalReview = pendingClaims + openTickets + pendingLeaves + pendingResigns;

    const holidays = global.AstraHrCore.getUpcomingHolidays();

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
      const dName = m.department || 'Operations';
      deptCounts.set(dName, (deptCounts.get(dName) || 0) + 1);
    }
    const topDepts = Array.from(deptCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxDept = Math.max(1, ...topDepts.map((x) => x[1]));

    const renderAvatars = (list, extraClass = '') => {
      if (!list.length) return `<span class="text-[11px] astra-muted">None logged yet</span>`;
      const visible = list.slice(0, 4);
      const extra = list.length - visible.length;
      return `
        <div class="flex items-center flex-wrap gap-1.5">
          ${visible
            .map((a) => {
              const cleanAttName = safeFirstLast(a.employeeName);
              return `<span title="${e(cleanAttName)} (${e(a.clockInFormatted || '')})" class="astra-avatar ${extraClass}">${e(global.AstraHrCore.getInitials(cleanAttName))}</span>`;
            })
            .join('')}
          ${extra > 0 ? `<span class="text-xs font-semibold text-blue-600 dark:text-blue-400 pl-1">+${extra} More</span>` : ''}
        </div>
      `;
    };

    const myTodayRec = user
      ? (state.attendance || []).find((a) => a.employeeId === user.userId && a.date === today)
      : null;

    let swipeBtnHtml = '';
    if (!myTodayRec) {
      swipeBtnHtml = `<button type="button" data-action="home-clock-in" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 cursor-pointer">Mark Present</button>`;
    } else if (!myTodayRec.clockOutAt) {
      swipeBtnHtml = `<button type="button" data-action="home-clock-out" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 cursor-pointer">Clock Out</button>`;
    } else {
      swipeBtnHtml = `<span class="astra-pill px-3 py-1.5 rounded-xl text-xs font-semibold">Shift Complete</span>`;
    }

    const leaveItems = (state.leaves || []).slice(-5).reverse();

    if (homeSectionTab === 'bulletin') {
      return `
        <div class="space-y-6">
          ${global.AstraAiNews.renderValadBulletinsSectionHtml(state)}
        </div>
      `;
    }

    return `
      <div class="space-y-6">
        <div class="astra-card p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 class="text-xl sm:text-2xl font-bold">${e(getGreetingByHour())}, ${e(firstName)}</h3>
            <p class="text-xs sm:text-sm astra-muted mt-1">VITS Astra HRMS • Shift: 9:00 AM – 6:30 PM • Hover over KPIs and charts to inspect live stats.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-route="#/resignations" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <i data-lucide="file-output" class="w-3.5 h-3.5 astra-accent-text"></i>
              <span>Resignation Portal</span>
            </button>
            <button type="button" data-route="#/directory" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <i data-lucide="users" class="w-3.5 h-3.5 astra-accent-text"></i>
              <span>${emps.length} Staff Roster</span>
            </button>
            <button type="button" data-route="#/settings" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <i data-lucide="key" class="w-3.5 h-3.5 astra-accent-text"></i>
              <span>Change Password</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            data-hover-stat="Active Roster: ${activeEmps.length} active staff out of ${emps.length} total records (${emps.length - activeEmps.length} offboarded)."
            class="astra-card p-4 hover:border-teal-500 transition cursor-pointer"
          >
            <p class="text-[11px] font-semibold astra-muted uppercase">Active Staff</p>
            <p class="text-2xl font-extrabold mt-1">${activeEmps.length} <span class="text-xs font-normal astra-muted">/ ${emps.length}</span></p>
            <p class="text-[11px] astra-accent-text mt-1">Hover for live breakdown</p>
          </div>

          <div
            data-hover-stat="Today's Presence (${today}): ${todayLogs.length} Present (${onTimeLogs.length} On Time, ${lateLogs.length} Late), ${notInCount} Awaiting 9:00 AM PC unlock/login."
            class="astra-card p-4 hover:border-emerald-500 transition cursor-pointer"
          >
            <p class="text-[11px] font-semibold astra-muted uppercase">Present Today</p>
            <p class="text-2xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">${todayLogs.length}</p>
            <p class="text-[11px] astra-muted mt-1">${onTimeLogs.length} On Time • ${lateLogs.length} Late</p>
          </div>

          <div
            data-hover-stat="Pending Reviews (${totalReview}): ${pendingLeaves} Leave request(s), ${pendingResigns} Resignation(s), ${pendingClaims} Expense claim(s), ${openTickets} Helpdesk ticket(s)."
            class="astra-card p-4 hover:border-amber-500 transition cursor-pointer"
          >
            <p class="text-[11px] font-semibold astra-muted uppercase">Pending Queue</p>
            <p class="text-2xl font-extrabold mt-1 text-amber-600 dark:text-amber-400">${totalReview}</p>
            <p class="text-[11px] astra-muted mt-1">${pendingResigns} Resign • ${pendingLeaves} Leave</p>
          </div>

          <div
            data-hover-stat="Fixed Shift Window: 09:00 AM to 06:30 PM (Grace: ${e(state.org.graceMinutes ?? 15)}m). First 9:00 AM PC unlock/boot counts as Present."
            class="astra-card p-4 hover:border-blue-500 transition cursor-pointer"
          >
            <p class="text-[11px] font-semibold astra-muted uppercase">Shift Window</p>
            <p class="text-lg font-extrabold mt-1 text-blue-600 dark:text-blue-400">9:00 AM – 6:30 PM</p>
            <p class="text-[11px] astra-muted mt-1">Grace: ${e(state.org.graceMinutes ?? 15)} mins</p>
          </div>
        </div>

        <div id="astra-hover-inspector" class="astra-popup-surface px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-between gap-3">
          <span id="astra-hover-inspector-text" class="astra-accent-text">Hover over any KPI card, donut slice, or department bar to inspect live ongoing stats.</span>
          <span class="text-[11px] astra-muted shrink-0">Live Telemetry</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div class="space-y-5">
            <div class="astra-card p-5 space-y-4">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-bold">Review Queue</h4>
                <button type="button" data-route="#/leaves" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button>
              </div>
              <div>
                <p class="text-3xl font-extrabold">${totalReview}</p>
                <p class="text-xs astra-muted">Items awaiting action</p>
              </div>
              <div class="grid grid-cols-3 gap-2 pt-1 text-center">
                <button type="button" data-route="#/resignations" class="p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-teal-500/40 space-y-1 cursor-pointer">
                  <i data-lucide="file-output" class="w-4 h-4 mx-auto astra-accent-text"></i>
                  <p class="text-[11px] font-semibold">Resign (${pendingResigns})</p>
                </button>
                <button type="button" data-route="#/leaves" class="p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-teal-500/40 space-y-1 cursor-pointer">
                  <i data-lucide="calendar-off" class="w-4 h-4 mx-auto astra-accent-text"></i>
                  <p class="text-[11px] font-semibold">Leaves (${pendingLeaves})</p>
                </button>
                <button type="button" data-route="#/expenses" class="p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-teal-500/40 space-y-1 cursor-pointer">
                  <i data-lucide="receipt" class="w-4 h-4 mx-auto astra-accent-text"></i>
                  <p class="text-[11px] font-semibold">Claims (${pendingClaims})</p>
                </button>
              </div>
            </div>

            <div class="astra-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-bold">Upcoming Holidays</h4>
                <button type="button" data-route="#/leaves" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button>
              </div>
              <div class="space-y-3 text-xs">
                ${holidays
                  .map(
                    (h) => `
                  <div class="flex items-center justify-between gap-2 pb-2 border-b border-black/10 dark:border-white/10 last:border-0 last:pb-0">
                    <div>
                      <p class="font-bold">${e(h.label)} <span class="font-normal astra-muted">${e(h.day)}</span></p>
                      <p class="text-[11px] astra-muted">${e(h.name)}</p>
                    </div>
                    ${
                      h.optional
                        ? `<button type="button" data-route="#/leaves" class="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">Apply</button>`
                        : `<span class="text-[11px] astra-muted">Holiday</span>`
                    }
                  </div>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="astra-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-bold">Quick Access</h4>
                <button type="button" data-route="#/settings" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button>
              </div>
              <div class="grid grid-cols-2 gap-2 text-xs">
                <button type="button" data-route="#/attendance" class="text-left font-medium hover:text-teal-600 cursor-pointer">9 AM Presence &amp; Swipes</button>
                <button type="button" data-route="#/resignations" class="text-left font-medium hover:text-teal-600 cursor-pointer">Resignation Portal</button>
                <button type="button" data-route="#/directory" class="text-left font-medium hover:text-teal-600 cursor-pointer">Roster &amp; Remove Staff</button>
                <button type="button" data-route="#/documents" class="text-left font-medium hover:text-teal-600 cursor-pointer">Policy Vault</button>
                <button type="button" data-route="#/helpdesk" class="text-left font-medium hover:text-teal-600 cursor-pointer">HR Helpdesk (${openTickets})</button>
                <button type="button" data-action="toggle-jarvis" class="text-left font-semibold astra-accent-text hover:underline cursor-pointer">J.A.R.V.I.S &amp; Excel</button>
              </div>
            </div>
          </div>

          <div class="space-y-5">
            <div class="astra-card p-5 space-y-4">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-bold">Interactive Attendance Mix</h4>
                <button type="button" data-route="#/attendance" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button>
              </div>

              <div class="flex items-center justify-between gap-4">
                <div
                  data-hover-stat="Attendance Mix (${today}): ${onTimeLogs.length} On Time (${onTimePct}%), ${lateLogs.length} Late (${latePct}%), ${notInCount} Yet to Check In (${pendingPct}%)."
                  class="astra-donut cursor-pointer"
                  style="${donutStyle}"
                >
                  <div class="astra-donut-hole">${todayLogs.length}/${activeEmps.length}</div>
                </div>
                <div class="flex-1 space-y-1.5 text-xs">
                  <div data-hover-stat="On Time Today: ${onTimeLogs.length} staff checked in on or before grace window (${onTimePct}%)." class="flex items-center justify-between cursor-pointer hover:underline">
                    <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>On Time</span>
                    <span class="font-bold font-mono">${onTimeLogs.length} (${onTimePct}%)</span>
                  </div>
                  <div data-hover-stat="Late Arrivals Today: ${lateLogs.length} staff arrived past 9:00 AM + grace (${latePct}%)." class="flex items-center justify-between cursor-pointer hover:underline">
                    <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>Late</span>
                    <span class="font-bold font-mono">${lateLogs.length} (${latePct}%)</span>
                  </div>
                  <div data-hover-stat="Not Checked In Yet: ${notInCount} active staff awaiting first 9:00 AM PC unlock or portal login (${pendingPct}%)." class="flex items-center justify-between cursor-pointer hover:underline">
                    <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-slate-400"></span>Pending</span>
                    <span class="font-bold font-mono">${notInCount} (${pendingPct}%)</span>
                  </div>
                </div>
              </div>

              <div class="space-y-1.5 pt-2 border-t border-black/10 dark:border-white/10">
                <p class="text-[11px] font-semibold astra-muted">Who is in? (${todayLogs.length})</p>
                ${renderAvatars(todayLogs)}
              </div>
              <div class="space-y-1.5">
                <p class="text-[11px] font-semibold astra-muted">Late Arrival (${lateLogs.length})</p>
                ${renderAvatars(lateLogs, 'astra-avatar-late')}
              </div>
            </div>

            <div class="astra-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-bold">Department Headcount (Hover Bars)</h4>
                <button type="button" data-route="#/directory" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button>
              </div>
              <div class="space-y-2.5 text-xs">
                ${topDepts
                  .map(([dName, count]) => {
                    const pct = Math.max(8, Math.round((count / maxDept) * 100));
                    return `
                      <div
                        data-hover-stat="Department '${e(dName)}': ${count} active staff (${Math.round((count / totalPool) * 100)}% of active workforce)."
                        class="space-y-1 cursor-pointer group"
                      >
                        <div class="flex items-center justify-between text-[11px]">
                          <span class="font-semibold truncate group-hover:text-teal-600">${e(dName)}</span>
                          <span class="font-mono font-bold">${count}</span>
                        </div>
                        <div class="h-2.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                          <div class="h-full rounded-full bg-teal-600 group-hover:bg-blue-600 transition-all duration-300" style="width: ${pct}%;"></div>
                        </div>
                      </div>`;
                  })
                  .join('')}
              </div>
            </div>
          </div>

          <div class="space-y-5">
            <div class="astra-card p-5 space-y-3">
              <div>
                <p class="text-sm font-bold">${e(dateLabel)}</p>
                <p class="text-xs astra-muted">${e(dayLabel)} | Shift: 9:00 AM – 6:30 PM</p>
              </div>
              <p id="astra-live-clock" class="text-xl font-extrabold font-mono tracking-wider">${e(clockText)}</p>
              <p class="text-[11px] astra-muted">
                ${
                  myTodayRec
                    ? `First login locked at <strong>${e(myTodayRec.clockInFormatted)}</strong> (${e(myTodayRec.status)})${myTodayRec.clockOutFormatted ? ` • Out: ${e(myTodayRec.clockOutFormatted)}` : ''}`
                    : 'Awaiting first 9:00 AM PC unlock or Present mark.'
                }
              </p>
              <div class="flex items-center justify-between pt-1">
                <button type="button" data-route="#/attendance" class="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">View Swipes</button>
                ${swipeBtnHtml}
              </div>
            </div>

            <div class="astra-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-bold">Team on leave</h4>
                <button type="button" data-route="#/leaves" class="text-xs astra-muted hover:text-teal-600 cursor-pointer">↗</button>
              </div>
              <p class="text-[11px] font-semibold astra-muted">Recent / Active Requests (${leaveItems.length})</p>
              <div class="space-y-2.5 text-xs">
                ${
                  leaveItems.length
                    ? leaveItems
                        .map((lv) => {
                          const cleanLvName = safeFirstLast(lv.employeeName);
                          return `
                        <div class="flex items-center justify-between gap-2 pb-2 border-b border-black/10 dark:border-white/10 last:border-0 last:pb-0">
                          <div class="flex items-center gap-2 min-w-0">
                            <span class="astra-avatar astra-avatar-leave">${e(global.AstraHrCore.getInitials(cleanLvName))}</span>
                            <div class="min-w-0">
                              <p class="font-semibold truncate">${e(cleanLvName)}</p>
                              <p class="text-[11px] astra-muted truncate">${e(lv.leaveType)} • ${e(lv.status)}</p>
                            </div>
                          </div>
                          <span class="text-[11px] astra-muted shrink-0 text-right">${e(lv.fromDate)}</span>
                        </div>`;
                        })
                        .join('')
                    : `<p class="text-xs astra-muted py-2">Everyone is scheduled in — no leave requests logged yet.</p>`
                }
              </div>
            </div>
          </div>
        </div>

        <div id="astra-home-bulletin-anchor">
          ${global.AstraAiNews.renderValadBulletinsSectionHtml(state)}
        </div>
      </div>
    `;
  }

  function renderRollbackView(state) {
    if (!global.AstraRouter.isHr(state)) {
      return `<p class="text-sm astra-muted">HR access required for 50-step rollback and audit log.</p>`;
    }
    const e = global.AstraState.escapeHtml;
    const meta = global.AstraState.getSnapshotsMeta();
    const audit = state.auditLog || [];

    return `
      <div class="space-y-6">
        <div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-bold">50-Step Snapshot Rollback &amp; Audit Log</h3>
            <p class="text-xs astra-muted">Snapshots stored: ${meta.snapshots.length} / ${meta.max} • Shortcuts: Ctrl+Z (Undo), Ctrl+Y (Redo)</p>
          </div>
          <div class="flex gap-2">
            <button id="astra-undo-btn" type="button" ${meta.canUndo ? '' : 'disabled'} class="astra-btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer">Undo (Ctrl+Z)</button>
            <button id="astra-redo-btn" type="button" ${meta.canRedo ? '' : 'disabled'} class="astra-btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer">Redo (Ctrl+Y)</button>
          </div>
        </div>

        <div class="space-y-2 max-h-64 overflow-y-auto">
          ${meta.snapshots
            .slice()
            .reverse()
            .map(
              (s) => `
            <div class="astra-card p-3 flex items-center justify-between gap-3 text-xs">
              <div>
                <p class="font-semibold">${e(s.label)} ${s.isCurrent ? '<span class="astra-accent-text">(Current)</span>' : ''}</p>
                <p class="astra-muted">${e(s.timestamp)}</p>
              </div>
              <button type="button" data-restore-snap="${e(s.id)}" class="px-3 py-1 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 cursor-pointer">Restore</button>
            </div>`
            )
            .join('')}
        </div>

        <div class="astra-card p-4 space-y-2">
          <h3 class="text-sm font-bold">Immutable Audit Log (${audit.length})</h3>
          <div class="max-h-64 overflow-y-auto space-y-1.5 text-xs">
            ${
              audit.length
                ? audit
                    .slice(0, 60)
                    .map(
                      (a) => `
                    <div class="border-b border-black/10 dark:border-white/10 pb-1.5">
                      <span class="font-mono astra-muted">${e(a.timestamp)}</span> •
                      <span class="font-semibold">${e(a.actor)}</span> •
                      <span class="astra-accent-text">${e(a.action)}</span> — ${e(a.detail)}
                    </div>`
                    )
                    .join('')
                : `<p class="astra-muted">No audit entries yet.</p>`
            }
          </div>
        </div>
      </div>
    `;
  }

  function bindRollbackEvents() {
    const undoBtn = document.getElementById('astra-undo-btn');
    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        const res = global.AstraState.undoSnapshot();
        if (res.ok) {
          showToast(`Undid to: ${res.snapshot.label}`, 'info');
          renderCurrentRoute();
        }
      });
    }
    const redoBtn = document.getElementById('astra-redo-btn');
    if (redoBtn) {
      redoBtn.addEventListener('click', () => {
        const res = global.AstraState.redoSnapshot();
        if (res.ok) {
          showToast(`Redid to: ${res.snapshot.label}`, 'info');
          renderCurrentRoute();
        }
      });
    }
    document.querySelectorAll('[data-restore-snap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-restore-snap');
        const res = global.AstraState.restoreSnapshotById(id);
        if (res.ok) {
          showToast(`Restored snapshot: ${res.snapshot.label}`, 'success');
          renderCurrentRoute();
        }
      });
    });
  }

  function renderSubTabs(activeHash) {
    const subEl = document.getElementById('astra-subtabs');
    if (!subEl) return;

    const isHomeSpace = activeHash === '#/home' || activeHash === '#/news' || activeHash === '#/iq-games';
    if (isHomeSpace) {
      const tabs = [
        `<button type="button" data-nav-tab="#/home" data-home-tab="dashboard" class="astra-subtab ${activeHash === '#/home' && homeSectionTab === 'dashboard' ? 'is-active' : ''}">Home</button>`
      ];
      if (secretUnlocked) {
        tabs.push(
          `<button type="button" data-nav-tab="#/news" class="astra-subtab ${activeHash === '#/news' ? 'is-active' : ''}">News</button>`
        );
        tabs.push(
          `<button type="button" data-nav-tab="#/iq-games" class="astra-subtab ${activeHash === '#/iq-games' ? 'is-active' : ''}">IQ Games</button>`
        );
      }
      tabs.push(
        `<button type="button" data-nav-tab="#/home" data-home-tab="bulletin" class="astra-subtab ${activeHash === '#/home' && homeSectionTab === 'bulletin' ? 'is-active' : ''}">Valad Bulletin</button>`
      );
      subEl.innerHTML = tabs.join('');
      return;
    }

    if (activeHash === '#/directory') {
      const cur = global.AstraHrCore.getDirectorySubTab();
      subEl.innerHTML = `
        <button type="button" data-action="dir-subtab" data-tab="main" class="astra-subtab ${cur === 'main' ? 'is-active' : ''}">Directory</button>
        <button type="button" data-action="dir-subtab" data-tab="org" class="astra-subtab ${cur === 'org' ? 'is-active' : ''}">Org Chart</button>
        <button type="button" data-action="dir-subtab" data-tab="offboarding" class="astra-subtab ${cur === 'offboarding' ? 'is-active' : ''}">Off-boarding</button>
      `;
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
      if (global.location.hash !== '#/login') {
        try {
          global.history.replaceState(null, '', '#/login');
        } catch (_) {}
      }
      if (landingContent) {
        landingContent.innerHTML = global.AstraHrCore.renderLoginView();
      }
      renderJarvisWidget(state);
      global.AstraHrCore.bindHrCoreEvents(renderCurrentRoute, showToast);
      refreshIcons();
      return;
    }

    if (landingShell) landingShell.classList.add('hidden');
    if (appShell) appShell.classList.remove('hidden');

    const rawHash =
      global.location.hash && global.location.hash !== '#/login'
        ? global.location.hash
        : '#/home';

    let activeHash = '#/home';
    if (rawHash === '#/news' || rawHash === '#/iq-games') {
      activeHash = secretUnlocked ? rawHash : '#/home';
    } else {
      const check = global.AstraRouter.canAccessRoute(rawHash, state);
      activeHash = check.allowed
        ? global.AstraRouter.normalizeHash(rawHash)
        : check.redirectTo || '#/home';
    }

    if (global.location.hash !== activeHash) {
      try {
        global.history.replaceState(null, '', activeHash);
      } catch (_) {}
    }

    const titleEl = document.getElementById('astra-view-title');
    const subtitleEl = document.getElementById('astra-view-subtitle');
    const contentEl = document.getElementById('astra-view-content');
    const statusEl = document.getElementById('astra-header-status');

    if (statusEl) {
      const orgTitle = state.org && state.org.name ? state.org.name : 'Valad Infotech';
      statusEl.textContent = `${orgTitle} • ${user.loginId} (${user.hierarchyLevel})`;
    }

    const pageTitleMap = {
      '#/news': 'News',
      '#/iq-games': 'IQ Games'
    };
    const routeObj = global.AstraRouter.ROUTES.find((r) => r.hash === activeHash) || { label: 'Home Dashboard' };
    if (titleEl) {
      titleEl.textContent =
        pageTitleMap[activeHash] ||
        (activeHash === '#/home' && homeSectionTab === 'bulletin'
          ? 'Valad Bulletin'
          : routeObj.label);
    }
    if (subtitleEl) {
      subtitleEl.textContent = `${state.org.name || 'Valad Infotech'} • Shift 9:00 AM – 6:30 PM • ${user.loginId} (${user.hierarchyLevel})`;
    }

    renderSubTabs(activeHash);

    let html = '';
    if (activeHash === '#/home') {
      html = renderHomeView(state);
    } else if (activeHash === '#/news') {
      html = renderNewsPageView();
    } else if (activeHash === '#/iq-games') {
      html = renderIqGamesPageView();
    } else if (activeHash === '#/attendance') {
      html = global.AstraHrCore.renderAttendanceView();
    } else if (activeHash === '#/leaves') {
      html = global.AstraHrCore.renderLeaveTrackerView();
    } else if (activeHash === '#/resignations') {
      html = global.AstraHrCore.renderResignationsView();
    } else if (activeHash === '#/team') {
      html = global.AstraHrCore.renderTeamView();
    } else if (activeHash === '#/directory') {
      html = global.AstraHrCore.renderDirectoryAndImportView();
    } else if (activeHash === '#/credentials') {
      html = global.AstraHrCore.renderCredentialsView();
    } else if (activeHash === '#/disciplinary') {
      html = `<div class="astra-card p-5 text-xs astra-muted">Employee standing &amp; counseling logs are managed via HR &amp; Roster records.</div>`;
    } else if (activeHash === '#/performance') {
      html = `<div class="astra-card p-5 text-xs astra-muted">Department goals &amp; reviews are tracked across Valad Infotech teams.</div>`;
    } else if (activeHash === '#/expenses') {
      const exps = state.expenses || [];
      html = `<div class="astra-card p-5 text-xs astra-muted">Expense Claims logged: ${exps.length}. Use J.A.R.V.I.S Export for CSV registers.</div>`;
    } else if (activeHash === '#/helpdesk') {
      const tix = state.tickets || [];
      html = `<div class="astra-card p-5 text-xs astra-muted">HR Helpdesk tickets logged: ${tix.length}. Contact HR / Susan Pereira for policy &amp; resignation support.</div>`;
    } else if (activeHash === '#/documents') {
      html = `<div class="astra-card p-5 space-y-2 text-xs"><h3 class="text-sm font-bold">Valad Infotech Policy Vault</h3><p class="astra-muted">• Shift Timing: 9:00 AM – 6:30 PM (First 9:00 AM PC unlock/boot marks Present)</p><p class="astra-muted">• Resignation Notice Period: 2 months during probation; 3 months after probation completion.</p><p class="astra-muted">• Resignation Approvals &amp; Extensions: Exclusively managed by Susan Pereira (Sus.Pe).</p></div>`;
    } else if (activeHash === '#/rollback') {
      html = renderRollbackView(state);
    } else if (activeHash === '#/settings') {
      html = global.AstraAiNews.renderSettingsAndWindowsView();
    }

    if (contentEl) {
      contentEl.innerHTML = html;
    }

    renderSidebar(state, activeHash);
    updateNotificationBadge(state);
    renderJarvisWidget(state);

    global.AstraHrCore.bindHrCoreEvents(renderCurrentRoute, showToast);
    global.AstraAiNews.bindAiNewsAndWindowsEvents(renderCurrentRoute, showToast);
    bindRollbackEvents();

    if (activeHash === '#/home' && homeSectionTab === 'dashboard') {
      startLiveClockLoop();
    }

    if (activeHash === '#/news') {
      hydrateSecretNewsPage(state, false);
    }

    refreshIcons();
  }

  function submitJarvisPrompt(rawQuestion) {
    const state = global.AstraState.getState();
    const cleanQ = String(rawQuestion || '').trim();
    if (!cleanQ) return;

    pushJarvisMessage('user', cleanQ);
    const lower = cleanQ.toLowerCase();

    // Hide News & Games tabs when prompted
    if (secretUnlocked && isHideSecretCommand(lower)) {
      saveSecretUnlockState(false);
      homeSectionTab = 'dashboard';
      pushJarvisMessage('ai', 'Got it — I have hidden the News and IQ Games tabs.');
      if (global.location.hash === '#/news' || global.location.hash === '#/iq-games') {
        try {
          global.location.hash = '#/home';
        } catch (_) {}
      }
      renderCurrentRoute();
      refreshIcons();
      showToast('Hidden News & IQ Games tabs.', 'info');
      return;
    }

    if (lower.includes(global.AstraAiNews.SECRET_TRIGGER)) {
      saveSecretUnlockState(true);
      try {
        global.location.hash = '#/news';
      } catch (_) {}
      showToast('Secret unlocked! Refreshing and adding News & IQ Games tabs...', 'success');
      global.setTimeout(() => {
        global.location.reload();
      }, 250);
      return;
    }

    const secret = global.AstraAiNews.handleJarvisSecretOrChoice(cleanQ, state);
    if (secret) {
      if (secret.unlockedSecret) saveSecretUnlockState(true);
      const extraBtns = secret.unlockedSecret
        ? `<div class="flex flex-wrap gap-1.5 pt-1">
            <button type="button" data-nav-tab="#/news" class="px-2.5 py-1 rounded-lg bg-teal-700 text-white text-[11px] font-bold cursor-pointer">Open News Page</button>
            <button type="button" data-nav-tab="#/iq-games" class="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold cursor-pointer">Open IQ Games</button>
           </div>`
        : '';
      pushJarvisMessage('ai', secret.text, extraBtns);
      renderJarvisWidget(state);
      refreshIcons();
      if (secret.openGames) {
        global.location.hash = '#/iq-games';
      } else if (secret.showNews) {
        global.location.hash = '#/news';
      }
      return;
    }

    const ans = global.AstraAiNews.buildTier1LocalAnswer(cleanQ, state);
    pushJarvisMessage('ai', ans);
    renderJarvisWidget(state);
    refreshIcons();
    const thread = document.getElementById('astra-jarvis-chat-thread');
    if (thread) thread.scrollTop = thread.scrollHeight;
  }

  function bindGlobalDelegatedListeners() {
    if (globalListenersBound) return;
    globalListenersBound = true;

    document.addEventListener('mouseover', (ev) => {
      const statEl = ev.target.closest('[data-hover-stat]');
      if (!statEl) return;
      const msg = statEl.getAttribute('data-hover-stat');
      const inspectorText = document.getElementById('astra-hover-inspector-text');
      if (inspectorText && msg) {
        inspectorText.textContent = msg;
      }
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' && ev.target && ev.target.id === 'astra-jarvis-chat-input') {
        ev.preventDefault();
        const val = ev.target.value;
        ev.target.value = '';
        submitJarvisPrompt(val);
        return;
      }

      const target = ev.target;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;

      if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && String(ev.key).toLowerCase() === 'z') {
        if (global.AstraRouter && global.AstraRouter.isHr()) {
          ev.preventDefault();
          const res = global.AstraState.undoSnapshot();
          if (res.ok) {
            showToast(`Undid: ${res.snapshot.label}`, 'info');
            renderCurrentRoute();
          }
        }
      } else if (
        ((ev.ctrlKey || ev.metaKey) && String(ev.key).toLowerCase() === 'y') ||
        ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && String(ev.key).toLowerCase() === 'z')
      ) {
        if (global.AstraRouter && global.AstraRouter.isHr()) {
          ev.preventDefault();
          const res = global.AstraState.redoSnapshot();
          if (res.ok) {
            showToast(`Redid: ${res.snapshot.label}`, 'info');
            renderCurrentRoute();
          }
        }
      }
    });

    document.addEventListener('click', async (ev) => {
      const quickBtn = ev.target.closest('[data-quick-prompt]');
      if (quickBtn) {
        ev.preventDefault();
        submitJarvisPrompt(quickBtn.getAttribute('data-quick-prompt') || '');
        return;
      }

      const navTabBtn = ev.target.closest('[data-nav-tab]');
      if (navTabBtn) {
        ev.preventDefault();
        const dest = navTabBtn.getAttribute('data-nav-tab') || '#/home';
        const hTab = navTabBtn.getAttribute('data-home-tab');
        if (hTab) homeSectionTab = hTab;
        else if (dest === '#/home') homeSectionTab = 'dashboard';
        if (global.location.hash !== dest) {
          global.location.hash = dest;
        } else {
          renderCurrentRoute();
        }
        return;
      }

      const toggleIqBtn = ev.target.closest('[data-toggle-iq-id]');
      if (toggleIqBtn) {
        const gid = Number(toggleIqBtn.getAttribute('data-toggle-iq-id'));
        if (gid) {
          if (revealedGameIds.has(gid)) revealedGameIds.delete(gid);
          else revealedGameIds.add(gid);
          renderCurrentRoute();
        }
        return;
      }

      const exportBtn = ev.target.closest('[data-ai-export-key]');
      if (exportBtn) {
        ev.preventDefault();
        const key = exportBtn.getAttribute('data-ai-export-key');
        const label = exportReportByKey(key, global.AstraState.getState());
        showToast(`J.A.R.V.I.S exported "${label}" for Excel.`, 'success');
        return;
      }

      const actionEl = ev.target.closest('[data-action]');
      if (actionEl) {
        const action = actionEl.getAttribute('data-action');

        if (action === 'iq-cat') {
          ev.preventDefault();
          iqCategoryFilter = actionEl.getAttribute('data-cat') || 'All';
          iqCurrentPage = 1;
          renderCurrentRoute();
          return;
        }

        if (action === 'iq-page') {
          ev.preventDefault();
          iqCurrentPage = Number(actionEl.getAttribute('data-page')) || 1;
          renderCurrentRoute();
          return;
        }

        if (action === 'reset-iq-progress') {
          ev.preventDefault();
          revealedGameIds.clear();
          iqCurrentPage = 1;
          renderCurrentRoute();
          return;
        }

        if (action === 'refresh-secret-news') {
          ev.preventDefault();
          hydrateSecretNewsPage(global.AstraState.getState(), true);
          return;
        }

        if (action === 'toggle-theme') {
          ev.preventDefault();
          const cur = document.documentElement.getAttribute('data-theme') || 'light';
          applyTheme(cur === 'dark' ? 'light' : 'dark');
          refreshIcons();
          return;
        }

        if (action === 'toggle-sidebar') {
          ev.preventDefault();
          const sidebar = document.getElementById('astra-sidebar');
          const btn = document.getElementById('astra-menu-btn');
          if (sidebar) {
            const collapsed = sidebar.classList.toggle('is-collapsed');
            if (btn) btn.setAttribute('aria-expanded', String(!collapsed));
          }
          return;
        }

        if (action === 'sign-out') {
          ev.preventDefault();
          global.AstraHrCore.signOutUser({ clockOutFirst: false });
          jarvisDrawerOpen = false;
          homeSectionTab = 'dashboard';
          showToast('Signed out of VITS Astra HRMS.', 'info');
          global.AstraRouter.navigateTo('#/login', true);
          renderCurrentRoute();
          return;
        }

        if (action === 'toggle-jarvis') {
          ev.preventDefault();
          jarvisDrawerOpen = !jarvisDrawerOpen;
          renderJarvisWidget(global.AstraState.getState());
          refreshIcons();
          return;
        }

        if (action === 'close-jarvis') {
          ev.preventDefault();
          jarvisDrawerOpen = false;
          renderJarvisWidget(global.AstraState.getState());
          return;
        }

        if (action === 'jarvis-tab') {
          ev.preventDefault();
          jarvisActiveTab = actionEl.getAttribute('data-tab') === 'export' ? 'export' : 'chat';
          jarvisDrawerOpen = true;
          renderJarvisWidget(global.AstraState.getState());
          refreshIcons();
          return;
        }

        if (action === 'jarvis-prompt-export') {
          ev.preventDefault();
          const input = document.getElementById('astra-ai-export-prompt');
          const q = String((input && input.value) || '').toLowerCase();
          const state = global.AstraState.getState();
          const suggestions = getExportSuggestionsForUser(state);
          let matched = suggestions[0] ? suggestions[0].key : 'self_attendance';
          if (q.includes('resign') || q.includes('notice')) matched = 'hr_resignations';
          else if (q.includes('exp') || q.includes('claim')) matched = 'mgmt_expenses';
          else if (q.includes('leave')) matched = 'hr_leaves';
          else if (q.includes('att') || q.includes('clock') || q.includes('swipe') || q.includes('present')) matched = 'hr_attendance';
          else if (q.includes('roster') || q.includes('staff') || q.includes('id')) matched = 'hr_roster';
          else if (q.includes('head') || q.includes('dept')) matched = 'mgmt_dept_summary';
          else if (q.includes('audit')) matched = 'hr_audit';

          const label = exportReportByKey(matched, state);
          showToast(`J.A.R.V.I.S matched & exported "${label}" for Excel.`, 'success');
          return;
        }

        if (action === 'jarvis-ask-tier1') {
          ev.preventDefault();
          const input = document.getElementById('astra-jarvis-chat-input');
          const rawQ = input ? input.value : '';
          if (input) input.value = '';
          submitJarvisPrompt(rawQ);
          return;
        }

        if (action === 'jarvis-ask-tier2') {
          ev.preventDefault();
          const input = document.getElementById('astra-jarvis-chat-input');
          const prompt = String((input && input.value) || '').trim() || 'Summarize Valad Infotech HR priorities.';
          pushJarvisMessage('user', prompt);
          pushJarvisMessage('ai', 'Checking WebGPU & loading WebLLM on demand...');
          renderJarvisWidget(global.AstraState.getState());
          try {
            const reply = await global.AstraAiNews.runTier2WebLlm(prompt, (msg) => {
              jarvisMessages[jarvisMessages.length - 1].text = msg;
              renderJarvisWidget(global.AstraState.getState());
            });
            jarvisMessages[jarvisMessages.length - 1].text = reply;
          } catch (err) {
            const fallback = global.AstraAiNews.buildTier1LocalAnswer(prompt, global.AstraState.getState());
            jarvisMessages[jarvisMessages.length - 1].text = `Tier 2 unavailable (${err.message || 'WebGPU/context limit'}). ${fallback}`;
          }
          renderJarvisWidget(global.AstraState.getState());
          refreshIcons();
          return;
        }

        if (action === 'download-presence-script') {
          ev.preventDefault();
          const scriptContent = global.AstraAiNews.buildUltraLightPresenceScript();
          downloadTextFile('VITS_Presence.ps1', scriptContent, 'text/plain;charset=utf-8');
          showToast('Downloaded ultra-light VITS_Presence.ps1 for your shared LAN folder.', 'success');
          return;
        }

        if (action === 'home-clock-in') {
          ev.preventDefault();
          const user = global.AstraRouter.getCurrentUser();
          if (!user) return;
          const res = global.AstraHrCore.clockInEmployee(user.userId, 'home-swipe');
          if (res.ok) showToast(`Marked Present at ${res.record.clockInFormatted} (${res.record.status}).`, 'success');
          else if (res.error) showToast(res.error, 'info');
          renderCurrentRoute();
          return;
        }

        if (action === 'home-clock-out') {
          ev.preventDefault();
          const user = global.AstraRouter.getCurrentUser();
          if (!user) return;
          const res = global.AstraHrCore.clockOutEmployee(user.userId);
          if (res.ok) showToast(`Clocked out at ${res.record.clockOutFormatted}.`, 'success');
          renderCurrentRoute();
          return;
        }

        if (action === 'dir-subtab') {
          ev.preventDefault();
          global.AstraHrCore.setDirectorySubTab(actionEl.getAttribute('data-tab') || 'main');
          renderCurrentRoute();
          return;
        }
      }

      const routeEl = ev.target.closest('[data-route]');
      if (routeEl) {
        ev.preventDefault();
        const dest = routeEl.getAttribute('data-route');
        const homeTab = routeEl.getAttribute('data-home-tab');
        const dirJump = routeEl.getAttribute('data-dir-jump');
        if (homeTab) homeSectionTab = homeTab;
        else if (dest === '#/home') homeSectionTab = 'dashboard';
        if (dirJump) global.AstraHrCore.setDirectorySubTab(dirJump);
        if (dest === '#/news' || dest === '#/iq-games') {
          if (global.location.hash !== dest) {
            global.location.hash = dest;
          } else {
            renderCurrentRoute();
          }
        } else {
          global.AstraRouter.navigateTo(dest);
          renderCurrentRoute();
        }
      }
    });

    global.addEventListener('hashchange', renderCurrentRoute);
  }

  async function initShell() {
    secretUnlocked = loadSecretUnlockState();
    bindGlobalDelegatedListeners();

    try {
      const missing = [];
      if (!global.AstraState) missing.push('crypto-and-state.js');
      if (!global.AstraRouter) missing.push('router-and-rbac.js');
      if (!global.AstraHrCore) missing.push('hr-core.js');
      if (!global.AstraAiNews) missing.push('ai-news-and-windows.js');

      if (missing.length) {
        throw new Error(`Missing or failed module(s): ${missing.join(', ')}. Check Console (F12).`);
      }

      const initialState = global.AstraState.getState();
      applyTheme((initialState.meta && initialState.meta.theme) || 'light');

      await global.AstraHrCore.ensureValadRosterBootstrapped();
      global.AstraRouterOnRoute = renderCurrentRoute;
      renderCurrentRoute();
    } catch (err) {
      const landingContent = document.getElementById('astra-landing-content');
      if (landingContent) {
        landingContent.innerHTML = `
          <div class="p-4 rounded-xl border border-rose-500/40 text-xs text-rose-700 space-y-1">
            <p class="font-bold">Startup Error</p>
            <p>${String(err && err.message ? err.message : err)}</p>
          </div>
        `;
      }
      console.error('VITS Astra HRMS init error:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})(window);
