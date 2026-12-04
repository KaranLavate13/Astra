(function (global) {
  'use strict';

  const ROUTES = [
    { hash: '#/login', label: 'Sign In', icon: 'log-in', access: 'public' },
    { hash: '#/home', label: 'Home Dashboard', icon: 'layout-dashboard', access: 'auth' },
    { hash: '#/attendance', label: 'Attendance & Live Status', icon: 'clock', access: 'auth' },
    { hash: '#/leaves', label: 'Leave Tracker', icon: 'calendar-off', access: 'auth' },
    { hash: '#/resignations', label: 'Resignation Portal', icon: 'file-output', access: 'auth' },
    { hash: '#/team', label: 'My Team', icon: 'users-round', access: 'team' },
    { hash: '#/directory', label: 'Roster & Org Chart', icon: 'network', access: 'auth' },
    { hash: '#/credentials', label: 'Credentials Hub', icon: 'key-round', access: 'hr' },
    { hash: '#/disciplinary', label: 'Standing & Counseling', icon: 'shield-alert', access: 'auth' },
    { hash: '#/performance', label: 'Goals & Reviews', icon: 'target', access: 'auth' },
    { hash: '#/expenses', label: 'Expense Claims', icon: 'receipt', access: 'auth' },
    { hash: '#/helpdesk', label: 'HR Helpdesk', icon: 'life-buoy', access: 'auth' },
    { hash: '#/documents', label: 'Policy Vault', icon: 'folder-lock', access: 'auth' },
    { hash: '#/rollback', label: '50-Step Rollback & Audit', icon: 'history', access: 'hr' },
    { hash: '#/settings', label: 'HRMS & LAN Settings', icon: 'sliders-horizontal', access: 'auth' }
  ];

  function getCurrentUser(state) {
    const s = state || (global.AstraState && global.AstraState.getState());
    if (!s || !s.session || !s.session.userId) return null;
    const emp = (s.employees || []).find((e) => e.id === s.session.userId) || null;
    const acc = (s.accounts || []).find((a) => a.id === s.session.userId) || null;
    return {
      userId: s.session.userId,
      loginId: s.session.loginId,
      role: s.session.role || (acc && acc.role) || 'employee',
      hierarchyLevel: s.session.hierarchyLevel || (emp && emp.hierarchyLevel) || 'Employee',
      employee: emp,
      account: acc
    };
  }

  function isHr(state) {
    const user = getCurrentUser(state);
    return Boolean(user && String(user.role).toLowerCase() === 'hr');
  }

  // Strictly Susan Pereira ONLY (Outlook integration & Resignation approvals)
  function isSusan(state) {
    const user = getCurrentUser(state);
    if (!user) return false;
    const login = String(user.loginId || '').trim().toLowerCase();
    const code = String((user.employee && user.employee.employeeCode) || '').trim().toLowerCase();
    const name = String((user.employee && user.employee.name) || '').trim().toLowerCase();
    return login === 'sus.pe' || code === 'vi079' || name === 'susan pereira';
  }

  function hasDirectReports(state, userId) {
    const s = state || (global.AstraState && global.AstraState.getState());
    if (!s || !userId) return false;
    const me = (s.employees || []).find((e) => e.id === userId);
    if (!me) return false;
    const myKeys = [me.id, me.loginId, me.employeeCode, me.name]
      .filter(Boolean)
      .map((v) => String(v).trim().toLowerCase());
    return (s.employees || []).some((other) => {
      if (other.id === me.id) return false;
      const mgr = String(other.reportingManager || '').trim().toLowerCase();
      return mgr && myKeys.includes(mgr);
    });
  }

  function isTeamLead(state) {
    const user = getCurrentUser(state);
    if (!user) return false;
    if (isHr(state)) return true;
    const level = String(user.hierarchyLevel || '').trim().toLowerCase();
    if (level === 'manager' || level === 'upper level' || level === 'upper_level') {
      return true;
    }
    return hasDirectReports(state, user.userId);
  }

  function getScopedTeamEmployees(state) {
    const s = state || (global.AstraState && global.AstraState.getState());
    const user = getCurrentUser(s);
    if (!s || !user) return [];
    const all = s.employees || [];
    if (isHr(s)) return all.slice();

    const myKeys = [
      user.userId,
      user.loginId,
      user.employee && user.employee.employeeCode,
      user.employee && user.employee.name
    ]
      .filter(Boolean)
      .map((v) => String(v).trim().toLowerCase());

    const level = String(user.hierarchyLevel || '').trim().toLowerCase();
    if (level === 'upper level' || level === 'upper_level') {
      const myDept = String((user.employee && user.employee.department) || '')
        .trim()
        .toLowerCase();
      return all.filter((e) => {
        if (e.id === user.userId) return false;
        const mgr = String(e.reportingManager || '').trim().toLowerCase();
        const sameDept = myDept && String(e.department || '').trim().toLowerCase() === myDept;
        return (mgr && myKeys.includes(mgr)) || sameDept;
      });
    }

    return all.filter((e) => {
      if (e.id === user.userId) return false;
      const mgr = String(e.reportingManager || '').trim().toLowerCase();
      return mgr && myKeys.includes(mgr);
    });
  }

  function canApproveLeave(state) {
    const s = state || (global.AstraState && global.AstraState.getState());
    return isHr(s) || isTeamLead(s);
  }

  function normalizeHash(rawHash) {
    const clean = String(rawHash || '').trim();
    if (!clean || clean === '#' || clean === '#/') return '#/home';
    return clean.startsWith('#/') ? clean : '#/' + clean.replace(/^#+/, '');
  }

  function canAccessRoute(hash, state) {
    const s = state || (global.AstraState && global.AstraState.getState());
    const target = normalizeHash(hash);
    const initialized = Boolean(s && s.meta && s.meta.initialized);
    const user = getCurrentUser(s);

    if (target === '#/login') {
      return { allowed: true, redirectTo: null };
    }

    if (!initialized || !user) {
      return { allowed: false, redirectTo: '#/login' };
    }

    const routeDef = ROUTES.find((r) => r.hash === target);
    if (!routeDef) {
      return { allowed: false, redirectTo: '#/home' };
    }

    if (routeDef.access === 'hr' && !isHr(s)) {
      return { allowed: false, redirectTo: '#/home', reason: 'HR privileges required' };
    }

    if (routeDef.access === 'team' && !isTeamLead(s)) {
      return { allowed: false, redirectTo: '#/home', reason: 'Manager or Upper Level scope required' };
    }

    return { allowed: true, redirectTo: null };
  }

  function getVisibleRoutes(state) {
    const s = state || (global.AstraState && global.AstraState.getState());
    return ROUTES.filter((r) => canAccessRoute(r.hash, s).allowed);
  }

  function navigateTo(hash, replace = false) {
    const normalized = normalizeHash(hash);
    const s = global.AstraState && global.AstraState.getState();
    const check = canAccessRoute(normalized, s);
    const finalHash = check.allowed ? normalized : (check.redirectTo || '#/home');

    if (global.location.hash !== finalHash) {
      if (replace && global.history && typeof global.history.replaceState === 'function') {
        global.history.replaceState(null, '', finalHash);
        global.dispatchEvent(new HashChangeEvent('hashchange'));
      } else {
        global.location.hash = finalHash;
      }
    } else if (typeof global.AstraRouterOnRoute === 'function') {
      global.AstraRouterOnRoute(finalHash);
    }

    return {
      requested: normalized,
      resolved: finalHash,
      redirected: !check.allowed,
      reason: check.reason || null
    };
  }

  global.AstraRouter = {
    ROUTES,
    getCurrentUser,
    isHr,
    isSusan,
    hasDirectReports,
    isTeamLead,
    getScopedTeamEmployees,
    canApproveLeave,
    normalizeHash,
    canAccessRoute,
    getVisibleRoutes,
    navigateTo
  };
})(window);
