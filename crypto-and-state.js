(function (global) {
  'use strict';

  const STORAGE_KEY = 'astra_hrms_v1_state';
  const SNAPSHOT_KEY = 'astra_hrms_v1_snapshots';
  const MAX_SNAPSHOTS = 50;

  function createEmptyState() {
    return {
      meta: {
        version: '1.0.0',
        initialized: false,
        lanHostHint: '',
        theme: 'light',
        lastMonthlyExportCycle: null,
        createdAt: null,
        updatedAt: null
      },
      org: {
        name: 'Valad Infotech',
        graceMinutes: 15,
        defaultShiftStart: '09:00',
        defaultShiftEnd: '18:30',
        workweek: 'Mon - Fri',
        autoAttendanceEnabled: true,
        annualLeaveQuota: 21,
        lanSubnetNote: 'http://192.168.1.143:8080/'
      },
      accounts: [],
      employees: [],
      attendance: [],
      attendanceRequests: [],
      regularizations: [],
      disciplinary: [],
      leaves: [],
      resignations: [],
      expenses: [],
      tickets: [],
      documents: [],
      announcements: [],
      auditLog: [],
      susanOutlook: {
        connected: false,
        email: '',
        notifyOnSubmission: true,
        notifyOnApproval: true,
        lastNotifiedAt: null,
        outboxLog: []
      },
      syncConfig: {
        provider: 'none',
        endpointUrl: '',
        apiKey: '',
        lastSyncedAt: null
      },
      session: {
        userId: null,
        loginId: null,
        role: null,
        hierarchyLevel: null,
        loggedInAt: null
      }
    };
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    const amp = String.fromCharCode(38);
    const lt = String.fromCharCode(60);
    const gt = String.fromCharCode(62);
    const quot = String.fromCharCode(34);
    const apos = String.fromCharCode(39);
    return String(value)
      .split(amp).join(amp + 'amp;')
      .split(lt).join(amp + 'lt;')
      .split(gt).join(amp + 'gt;')
      .split(quot).join(amp + 'quot;')
      .split(apos).join(amp + '#39;');
  }

  function escapeCsvCell(value) {
    const raw = value === null || value === undefined ? '' : String(value);
    const quot = String.fromCharCode(34);
    const apos = String.fromCharCode(39);
    const neutralized = /^[=+\-@]/.test(raw) ? apos + raw : raw;
    return quot + neutralized.split(quot).join(quot + quot) + quot;
  }

  function generateSalt(byteLength = 16) {
    const bytes = new Uint8Array(byteLength);
    if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
      global.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < byteLength; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }

  function sha256PureJs(ascii) {
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;

    let hash = (sha256PureJs.h = sha256PureJs.h || []);
    const primeCounter = (sha256PureJs.k = sha256PureJs.k || []);
    let isPrime = primeCounter.length;

    const isComposite = {};
    for (let candidate = 2; isPrime < 64; candidate += 1) {
      if (!isComposite[candidate]) {
        for (let factor = 0; factor < 313; factor += candidate) {
          isComposite[factor] = candidate;
        }
        hash[isPrime] = (mathPow(candidate, 0.5) * maxWord) | 0;
        primeCounter[isPrime] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        isPrime += 1;
      }
    }

    ascii += String.fromCharCode(0x80);
    while ((ascii.length % 64) - 56) ascii += String.fromCharCode(0x00);
    for (let i = 0; i < ascii.length; i += 1) {
      const j = ascii.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      hash = hash.slice(0, 8);

      for (let i = 0; i < 64; i += 1) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];

        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          primeCounter[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);

        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [((temp1 + temp2) | 0)].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }

      for (let i = 0; i < 8; i += 1) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }

    for (let i = 0; i < 8; i += 1) {
      for (let j = 3; j + 1; j -= 1) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : '') + b.toString(16);
      }
    }
    return result;
  }

  async function sha256Hex(plainText) {
    const input = String(plainText);
    const hasSubtle =
      Boolean(global.isSecureContext) &&
      global.crypto &&
      global.crypto.subtle &&
      typeof global.crypto.subtle.digest === 'function' &&
      typeof TextEncoder !== 'undefined';

    if (hasSubtle) {
      try {
        const encoded = new TextEncoder().encode(input);
        const digestBuffer = await global.crypto.subtle.digest('SHA-256', encoded);
        return Array.from(new Uint8Array(digestBuffer), (b) => b.toString(16).padStart(2, '0')).join('');
      } catch (_) {
        return sha256PureJs(unescape(encodeURIComponent(input)));
      }
    }
    return sha256PureJs(unescape(encodeURIComponent(input)));
  }

  async function hashPasswordWithSalt(password, salt) {
    const cleanSalt = salt || generateSalt(16);
    const hash = await sha256Hex(`${cleanSalt}:${String(password)}`);
    return { salt: cleanSalt, hash };
  }

  async function verifyPassword(password, salt, expectedHash) {
    if (!salt || !expectedHash) return false;
    const computed = await sha256Hex(`${salt}:${String(password)}`);
    return computed === expectedHash;
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadSnapshotStack() {
    try {
      const raw = global.localStorage.getItem(SNAPSHOT_KEY);
      if (!raw) return { items: [], cursor: -1 };
      const parsed = JSON.parse(raw);
      return {
        items: Array.isArray(parsed.items) ? parsed.items.slice(-MAX_SNAPSHOTS) : [],
        cursor: typeof parsed.cursor === 'number' ? parsed.cursor : -1
      };
    } catch (_) {
      return { items: [], cursor: -1 };
    }
  }

  function saveSnapshotStack(stack) {
    try {
      const trimmedItems = stack.items.slice(-MAX_SNAPSHOTS);
      const trimmedCursor = Math.max(-1, Math.min(stack.cursor, trimmedItems.length - 1));
      global.localStorage.setItem(
        SNAPSHOT_KEY,
        JSON.stringify({ items: trimmedItems, cursor: trimmedCursor })
      );
    } catch (_) {}
  }

  let snapshotStack = loadSnapshotStack();

  function recordSnapshot(stateObj, label) {
    const snapshot = {
      id: 'snap_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      label: label || 'State update',
      timestamp: new Date().toISOString(),
      data: cloneData(stateObj)
    };
    const nextItems = snapshotStack.items.slice(0, snapshotStack.cursor + 1);
    nextItems.push(snapshot);
    while (nextItems.length > MAX_SNAPSHOTS) {
      nextItems.shift();
    }
    snapshotStack = {
      items: nextItems,
      cursor: nextItems.length - 1
    };
    saveSnapshotStack(snapshotStack);
  }

  function loadState() {
    const fallback = createEmptyState();
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        if (snapshotStack.items.length === 0) {
          recordSnapshot(fallback, 'Initial empty state');
        }
        return fallback;
      }
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, fallback, parsed, {
        meta: Object.assign({}, fallback.meta, parsed.meta || {}),
        org: Object.assign({}, fallback.org, parsed.org || {}),
        susanOutlook: Object.assign({}, fallback.susanOutlook, parsed.susanOutlook || {}),
        syncConfig: Object.assign({}, fallback.syncConfig, parsed.syncConfig || {}),
        session: Object.assign({}, fallback.session, parsed.session || {}),
        attendanceRequests: Array.isArray(parsed.attendanceRequests) ? parsed.attendanceRequests : []
      });
      if (snapshotStack.items.length === 0) {
        recordSnapshot(merged, 'Loaded persisted state');
      }
      return merged;
    } catch (_) {
      return fallback;
    }
  }

  let currentState = loadState();

  function appendAuditEntry(stateObj, action, detail, actorOverride) {
    const actor =
      actorOverride ||
      (stateObj.session && stateObj.session.loginId) ||
      'SYSTEM';
    const entry = {
      id: 'aud_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      timestamp: new Date().toISOString(),
      actor,
      role: (stateObj.session && stateObj.session.role) || 'system',
      action,
      detail
    };
    stateObj.auditLog = Array.isArray(stateObj.auditLog) ? stateObj.auditLog : [];
    stateObj.auditLog.unshift(entry);
    if (stateObj.auditLog.length > 500) {
      stateObj.auditLog.length = 500;
    }
    return entry;
  }

  function persistState(options = {}) {
    const {
      snapshotLabel = null,
      auditAction = null,
      auditDetail = null,
      skipSnapshot = false
    } = options;

    currentState.meta.updatedAt = new Date().toISOString();
    if (!currentState.meta.lanHostHint && global.location && global.location.href) {
      currentState.meta.lanHostHint = global.location.href;
    }
    if (auditAction) {
      appendAuditEntry(currentState, auditAction, auditDetail || auditAction);
    }

    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    } catch (_) {}

    if (!skipSnapshot && snapshotLabel) {
      recordSnapshot(currentState, snapshotLabel);
    }

    return currentState;
  }

  function getState() {
    return currentState;
  }

  function replaceState(nextState, label = 'State restored') {
    const base = createEmptyState();
    const cloned = cloneData(nextState || {});
    currentState = Object.assign({}, base, cloned, {
      meta: Object.assign({}, base.meta, cloned.meta || {}),
      org: Object.assign({}, base.org, cloned.org || {}),
      susanOutlook: Object.assign({}, base.susanOutlook, cloned.susanOutlook || {}),
      syncConfig: Object.assign({}, base.syncConfig, cloned.syncConfig || {}),
      session: Object.assign({}, base.session, cloned.session || {}),
      attendanceRequests: Array.isArray(cloned.attendanceRequests) ? cloned.attendanceRequests : []
    });
    persistState({ snapshotLabel: label, skipSnapshot: false });
    return currentState;
  }

  function undoSnapshot() {
    if (snapshotStack.cursor <= 0) return { ok: false, reason: 'At earliest snapshot' };
    snapshotStack.cursor -= 1;
    const snap = snapshotStack.items[snapshotStack.cursor];
    saveSnapshotStack(snapshotStack);
    const restored = cloneData(snap.data);
    restored.meta.updatedAt = new Date().toISOString();
    currentState = restored;
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    } catch (_) {}
    return { ok: true, snapshot: snap };
  }

  function redoSnapshot() {
    if (snapshotStack.cursor >= snapshotStack.items.length - 1) {
      return { ok: false, reason: 'At latest snapshot' };
    }
    snapshotStack.cursor += 1;
    const snap = snapshotStack.items[snapshotStack.cursor];
    saveSnapshotStack(snapshotStack);
    const restored = cloneData(snap.data);
    restored.meta.updatedAt = new Date().toISOString();
    currentState = restored;
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    } catch (_) {}
    return { ok: true, snapshot: snap };
  }

  function restoreSnapshotById(snapshotId) {
    const idx = snapshotStack.items.findIndex((s) => s.id === snapshotId);
    if (idx === -1) return { ok: false, reason: 'Snapshot not found' };
    snapshotStack.cursor = idx;
    const snap = snapshotStack.items[idx];
    saveSnapshotStack(snapshotStack);
    const restored = cloneData(snap.data);
    restored.meta.updatedAt = new Date().toISOString();
    currentState = restored;
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    } catch (_) {}
    return { ok: true, snapshot: snap };
  }

  function getSnapshotsMeta() {
    return {
      max: MAX_SNAPSHOTS,
      cursor: snapshotStack.cursor,
      canUndo: snapshotStack.cursor > 0,
      canRedo: snapshotStack.cursor < snapshotStack.items.length - 1,
      snapshots: snapshotStack.items.map((s, index) => ({
        id: s.id,
        index,
        label: s.label,
        timestamp: s.timestamp,
        isCurrent: index === snapshotStack.cursor
      }))
    };
  }

  function exportJsonBackup() {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        product: 'Astra HRMS',
        state: currentState
      },
      null,
      2
    );
  }

  function importJsonBackup(rawJson) {
    const parsed = JSON.parse(rawJson);
    const payload = parsed && parsed.state ? parsed.state : parsed;
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid Astra HRMS backup format');
    }
    return replaceState(payload, 'Restored from JSON backup');
  }

  async function pushCloudSync() {
    const cfg = currentState.syncConfig || {};
    if (!cfg.endpointUrl || cfg.provider === 'none') {
      return { ok: false, reason: 'No sync endpoint configured' };
    }
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) {
      headers['apikey'] = cfg.apiKey;
      headers['Authorization'] = `Bearer ${cfg.apiKey}`;
    }
    const method = cfg.provider === 'supabase' ? 'PATCH' : 'PUT';
    const response = await fetch(cfg.endpointUrl, {
      method,
      headers,
      body: JSON.stringify({ updatedAt: new Date().toISOString(), state: currentState })
    });
    if (!response.ok) {
      throw new Error(`Sync failed with HTTP ${response.status}`);
    }
    currentState.syncConfig.lastSyncedAt = new Date().toISOString();
    persistState({ auditAction: 'CLOUD_SYNC_PUSH', auditDetail: `Pushed state to ${cfg.provider}` });
    return { ok: true, syncedAt: currentState.syncConfig.lastSyncedAt };
  }

  async function pullCloudSync() {
    const cfg = currentState.syncConfig || {};
    if (!cfg.endpointUrl || cfg.provider === 'none') {
      return { ok: false, reason: 'No sync endpoint configured' };
    }
    const headers = {};
    if (cfg.apiKey) {
      headers['apikey'] = cfg.apiKey;
      headers['Authorization'] = `Bearer ${cfg.apiKey}`;
    }
    const response = await fetch(cfg.endpointUrl, { method: 'GET', headers });
    if (!response.ok) {
      throw new Error(`Pull failed with HTTP ${response.status}`);
    }
    const payload = await response.json();
    const remoteState = payload && payload.state ? payload.state : payload;
    if (!remoteState || typeof remoteState !== 'object') {
      throw new Error('Remote payload did not contain valid state');
    }
    replaceState(remoteState, `Pulled state from ${cfg.provider}`);
    return { ok: true, syncedAt: new Date().toISOString() };
  }

  global.AstraState = {
    createEmptyState,
    escapeHtml,
    escapeCsvCell,
    generateSalt,
    sha256Hex,
    hashPasswordWithSalt,
    verifyPassword,
    getState,
    persistState,
    replaceState,
    undoSnapshot,
    redoSnapshot,
    restoreSnapshotById,
    getSnapshotsMeta,
    exportJsonBackup,
    importJsonBackup,
    pushCloudSync,
    pullCloudSync,
    appendAuditEntry
  };
})(window);
