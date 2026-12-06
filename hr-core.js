(function (global) {
  'use strict';

  const VALAD_ROSTER_PRESET = [
    { name: 'Rahul Pandit', code: 'VI001', dept: 'Management', desig: 'Executive Director', doj: '2017-04-01', level: 'Upper Level', manager: '' },
    { name: 'Subhash More', code: 'VI005', dept: 'Accounts', desig: 'GM - Accounts and Admin', doj: '2017-04-01', level: 'Upper Level', manager: 'Rahul Pandit' },
    { name: 'Bhagchand Tarate', code: 'VI007', dept: 'Operations - MESPAS', desig: 'GM - Operations', doj: '2017-04-01', level: 'Upper Level', manager: 'Rahul Pandit' },
    { name: 'Pramila Poojary', code: 'VI008', dept: 'Operations - MESPAS', desig: 'Sr. Process Associate', doj: '2017-04-01', level: 'Employee', manager: 'Bhagchand Tarate' },
    { name: 'Namrata Chaugale', code: 'VI012', dept: 'Operations', desig: 'Process Associate', doj: '2017-04-01', level: 'Employee', manager: 'Syed Javeed' },
    { name: 'Shweta Dige', code: 'VI013', dept: 'Operations', desig: 'Jr. Manager - Data Management', doj: '2017-04-01', level: 'Manager', manager: 'Syed Javeed' },
    { name: 'Darpan Bobhate', code: 'VI018', dept: 'IT - Hardware', desig: 'Manager - IT', doj: '2017-04-01', level: 'Manager', manager: 'Subhash More' },
    { name: 'Kamlakar Mestry', code: 'VI021', dept: 'Admin', desig: 'Office Boy', doj: '2017-04-01', level: 'Employee', manager: 'Susan Pereira' },
    { name: 'Snehal Yeram', code: 'VI042', dept: 'Operations', desig: 'Sr. Process Associate', doj: '2017-04-01', level: 'Employee', manager: 'Syed Javeed' },
    { name: 'Susan Pereira', code: 'VI079', dept: 'HR / Admin', desig: 'Office Manager', doj: '2017-06-01', level: 'Manager', manager: 'Subhash More', role: 'hr' },
    { name: 'Meenali Gadkar', code: 'VI116', dept: 'Operations', desig: 'Process Associate', doj: '2018-08-13', level: 'Employee', manager: 'Syed Javeed' },
    { name: 'Kiran Paitane', code: 'VI204', dept: 'Operations - MESPAS', desig: 'Sr. Executive - Data Entry', doj: '2021-03-08', level: 'Employee', manager: 'Bhagchand Tarate' },
    { name: 'Bharati Nikalje', code: 'VI250', dept: 'Operations - MESPAS', desig: 'Sr. Executive - Data Entry', doj: '2022-01-27', level: 'Employee', manager: 'Bhagchand Tarate' },
    { name: 'Ketan Pawar', code: 'VI252', dept: 'Accounts & Admin', desig: 'Sr. Executive - Accounts', doj: '2022-02-01', level: 'Employee', manager: 'Subhash More' },
    { name: 'Pooja Sail', code: 'VI259', dept: 'Operations', desig: 'Sr. Process Associate', doj: '2022-02-21', level: 'Employee', manager: 'Syed Javeed' },
    { name: 'Syed Javeed', code: 'VI263', dept: 'Operations', desig: 'GM - Sales & Operations', doj: '2022-04-05', level: 'Upper Level', manager: 'Rahul Pandit' },
    { name: 'Bhumi Rane', code: 'VI276', dept: 'Operations', desig: 'Process Associate', doj: '2022-08-01', level: 'Employee', manager: 'Syed Javeed' },
    { name: 'Sachin Palande', code: 'VI288', dept: 'Operations', desig: 'Process Associate', doj: '2022-09-18', level: 'Employee', manager: 'Syed Javeed' },
    { name: 'Aarohi Patade', code: 'VI286', dept: 'Operations', desig: 'Sr. Process Associate', doj: '2022-09-12', level: 'Employee', manager: 'Syed Javeed' },
    { name: 'Poonam Kedari', code: 'VI294', dept: 'Accounts & Admin', desig: 'Executive - Accounts & Admin', doj: '2022-11-01', level: 'Employee', manager: 'Subhash More' },
    { name: 'Vimal Salvi', code: 'VI293', dept: 'Operations', desig: 'Process Associate', doj: '2022-11-17', level: 'Employee', manager: 'Syed Javeed' },
    { name: 'Akshay Krishnan', code: 'VI318', dept: 'Business Development', desig: 'Assistant General Manager - BD', doj: '2023-03-06', level: 'Manager', manager: 'Rahul Pandit' },
    { name: 'Krunal Bhosle', code: 'VI324', dept: 'Operations', desig: 'Assistant General Manager', doj: '2023-05-08', level: 'Manager', manager: 'Syed Javeed' },
    { name: 'Laxman Mane', code: 'VI328', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2023-08-02', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Tushar Shiposkar', code: 'VI337', dept: 'Operations - MESPAS', desig: 'Executive - Data Entry', doj: '2023-10-03', level: 'Employee', manager: 'Bhagchand Tarate' },
    { name: 'Anil Bedi', code: 'VI357', dept: 'Admin', desig: 'Office Boy', doj: '2024-04-03', level: 'Employee', manager: 'Susan Pereira' },
    { name: 'Somnath Hande', code: 'VI367', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-05-27', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Gaurav Mane', code: 'VI368', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-05-28', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Mohd. Khan', code: 'VI376', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-07-01', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Lokesh Vaidya', code: 'VI377', dept: 'Operations', desig: 'Assistant Project Manager', doj: '2024-07-08', level: 'Manager', manager: 'Krunal Bhosle' },
    { name: 'Pratik Thakur', code: 'VI392', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-08-19', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Nayan Kadam', code: 'VI400', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-09-02', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Shailesh Ghanekar', code: 'VI408', dept: 'Admin', desig: 'Driver', doj: '2024-10-01', level: 'Employee', manager: 'Susan Pereira' },
    { name: 'Gavin Peterson', code: 'VI410', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-10-07', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Nithin Dsouza', code: 'VI420', dept: 'Operations', desig: 'Deputy General Manager', doj: '2025-01-02', level: 'Manager', manager: 'Syed Javeed' },
    { name: 'Aniket Singh', code: 'VI421', dept: 'Business Development', desig: 'Sr. Executive - BD', doj: '2025-01-13', level: 'Employee', manager: 'Akshay Krishnan' },
    { name: 'Sarvesh Gaikwad', code: 'VI429', dept: 'Operations', desig: 'Project Engineer', doj: '2025-03-03', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Atik Ansari', code: 'VI433', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2025-03-10', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Sapan Biswal', code: 'VI444', dept: 'Business Development', desig: 'Asst. Manager - BD', doj: '2025-07-01', level: 'Manager', manager: 'Akshay Krishnan' },
    { name: 'Ankit Sharma', code: 'VI450', dept: 'IT - Hardware', desig: 'Executive - IT', doj: '2025-08-04', level: 'Employee', manager: 'Darpan Bobhate' },
    { name: 'Manish Bhandare', code: 'VI451', dept: 'Operations', desig: 'Project Engineer', doj: '2025-08-04', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Rohan Sakat', code: 'VI453', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2025-08-11', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Gauri Bhosle', code: 'VI454', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2025-08-13', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Bipin Savant', code: 'VI456', dept: 'Operations', desig: 'Asst. Vice President - Ops.', doj: '2025-09-01', level: 'Upper Level', manager: 'Rahul Pandit' },
    { name: 'Priyanka Chavan', code: 'VI459', dept: 'Operations', desig: 'Sr. Executive - Data Entry', doj: '2025-09-01', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Manisha Patil', code: 'VI462', dept: 'Operations', desig: 'Process Associate', doj: '2025-09-15', level: 'Employee', manager: 'Syed Javeed' },
    { name: 'Shubham Khandelwal', code: 'VI464', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2025-10-07', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Gayatri Nayak', code: 'VI467', dept: 'Operations', desig: 'Front Office Cum Data Entry Executive', doj: '2025-11-03', level: 'Employee', manager: 'Susan Pereira' },
    { name: 'Vishal Prajapati', code: 'VI469', dept: 'Operations', desig: 'Project Engineer', doj: '2025-12-02', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Samyak Sonavane', code: 'VI474', dept: 'Business Development', desig: 'Jr. Executive - BD', doj: '2026-04-01', level: 'Employee', manager: 'Akshay Krishnan' },
    { name: 'Deven More', code: 'VI475', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-04-06', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Snehal Sawant', code: 'VI476', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-04-06', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Gulbar Mohd', code: 'VI479', dept: 'Operations', desig: 'Project Engineer', doj: '2026-06-01', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Suraj Pujari', code: 'VI482', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-06-15', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Sarvesh Rasam', code: 'VI483', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-06-17', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Jayesh Fulpagare', code: 'VI486', dept: 'Operations', desig: 'Project Engineer', doj: '2026-08-19', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Anuj Shirdhankar', code: 'VI489', dept: 'Operations', desig: 'Project Engineer', doj: '2026-09-08', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Chandrika Sharma', code: 'VI490', dept: 'Business Development', desig: 'Executive - BD', doj: '2026-10-05', level: 'Employee', manager: 'Akshay Krishnan' },
    { name: 'Viraj Shigawan', code: 'VI491', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-05', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Deepti Gharat', code: 'VI492', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-05', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Pratidnya Tambe', code: 'VI493', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-05', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Bhumi Mishra', code: 'VI494', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-07', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Megha Chopdekar', code: 'VI495', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-07', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Prashant Zunzarrao', code: 'VI496', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-07', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Pranav Jambhale', code: '', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-11-04', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Vishwas Chavan', code: '', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-11-11', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Sachin Sonde', code: '', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-11-11', level: 'Employee', manager: 'Shweta Dige' },
    { name: 'Don Raju', code: '', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2026-11-12', level: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Karan Lavate', code: '', dept: 'Operations', desig: 'Data Analyst', doj: '2026-11-23', level: 'Employee', manager: 'Syed Javeed' }
  ];

  const HOLIDAYS_CALENDAR = [
    { date: '2026-12-25', label: '25 Dec', day: 'Friday', name: 'Christmas Day', optional: false },
    { date: '2027-01-01', label: '01 Jan', day: 'Friday', name: 'New Year Day', optional: true },
    { date: '2027-01-26', label: '26 Jan', day: 'Tuesday', name: 'Republic Day', optional: false },
    { date: '2027-03-22', label: '22 Mar', day: 'Monday', name: 'Holi (Dhulivandan)', optional: false },
    { date: '2027-04-07', label: '07 Apr', day: 'Wednesday', name: 'Gudhi Padwa', optional: true },
    { date: '2027-05-01', label: '01 May', day: 'Saturday', name: 'Maharashtra Day', optional: false },
    { date: '2027-08-15', label: '15 Aug', day: 'Sunday', name: 'Independence Day', optional: false },
    { date: '2027-10-02', label: '02 Oct', day: 'Saturday', name: 'Gandhi Jayanti', optional: false }
  ];

  const RESIGNATION_TYPES = [
    'On Spot',
    'Early Release from Notice Period',
    'Serving the Whole Notice Period'
  ];

  const SALUTATIONS = new Set([
    'mr', 'mrs', 'ms', 'miss', 'dr', 'prof', 'cdr', 'capt', 'col', 'maj',
    'lt', 'gen', 'sir', 'madam', 'shri', 'smt', 'kumari', 'mx', 'rev'
  ]);

  let editingEmployeeId = null;
  let directorySearchQuery = '';
  let directorySubTab = 'main';

  function capFirst(str) {
    const s = String(str || '').toLowerCase();
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  }

  // Removes salutations/titles/parentheticals and keeps strictly first + last name (first two words)
  function formatFirstLastName(rawName) {
    const cleaned = String(rawName || '')
      .replace(/\([^)]*\)/g, ' ')
      .split(/\s+-\s+/)[0]
      .replace(/,/g, ' ')
      .trim();

    if (!cleaned) return 'Team Member';

    const tokens = cleaned.split(/\s+/).filter(Boolean);
    const filtered = tokens.filter((tok, idx) => {
      const bare = tok.replace(/\./g, '').toLowerCase();
      if (idx === 0 && SALUTATIONS.has(bare)) return false;
      return true;
    });

    const source = filtered.length ? filtered : tokens;
    const first = source[0] || '';
    const second = source[1] || '';
    return second ? `${first} ${second}` : first;
  }

  function getInitials(fullName) {
    const clean = formatFirstLastName(fullName);
    const parts = clean
      .split(/\s+/)
      .map((p) => p.replace(/[^A-Za-z]/g, ''))
      .filter(Boolean);
    if (!parts.length) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getUpcomingHolidays() {
    const today = todayLocalDateStr();
    const upcoming = HOLIDAYS_CALENDAR.filter((h) => h.date >= today);
    return (upcoming.length ? upcoming : HOLIDAYS_CALENDAR).slice(0, 4);
  }

  function setDirectorySubTab(tab) {
    const allowed = ['main', 'org', 'offboarding', 'import'];
    directorySubTab = allowed.includes(tab) ? tab : 'main';
  }

  function getDirectorySubTab() {
    return directorySubTab;
  }

  function generateLoginIdFromName(fullName, existingIds) {
    const cleanName = formatFirstLastName(fullName);
    const parts = cleanName
      .split(/\s+/)
      .map((t) => t.replace(/[^A-Za-z]/g, ''))
      .filter(Boolean);

    const firstToken = parts[0] || 'Usr';
    const lastToken = parts.length > 1 ? parts[parts.length - 1] : firstToken;

    const f3 = capFirst(firstToken.slice(0, 3));
    const l2 = capFirst(lastToken.slice(0, 2));
    const baseId = `${f3}.${l2}`;

    if (!existingIds || !existingIds.has(baseId)) {
      return baseId;
    }
    let counter = 2;
    while (existingIds.has(`${baseId}${counter}`)) {
      counter += 1;
    }
    return `${baseId}${counter}`;
  }

  function todayLocalDateStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatTimeAmPm(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  function parseShiftMinutes(hhmm) {
    const match = String(hhmm || '09:00').match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return 9 * 60;
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  }

  function evaluateArrivalStatus(shiftStartStr, graceMinutes, nowDate) {
    const d = nowDate || new Date();
    const nowMins = d.getHours() * 60 + d.getMinutes();
    const allowedMins = parseShiftMinutes(shiftStartStr || '09:00') + (parseInt(graceMinutes, 10) || 0);
    return nowMins > allowedMins ? 'Late' : 'On Time';
  }

  function canEditUserProfiles(state) {
    const s = state || global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(s);
    if (!user) return false;
    if (global.AstraRouter.isHr(s)) return true;
    const lvl = String(user.hierarchyLevel || '').trim().toLowerCase();
    return lvl === 'manager' || lvl === 'upper level' || lvl === 'upper_level';
  }

  function canRemoveEmployees(state) {
    const s = state || global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(s);
    if (!user) return false;
    if (global.AstraRouter.isHr(s) || (global.AstraRouter.isSusan && global.AstraRouter.isSusan(s))) {
      return true;
    }
    const lvl = String(user.hierarchyLevel || '').trim().toLowerCase();
    return lvl === 'manager' || lvl === 'upper level' || lvl === 'upper_level';
  }

  async function createEmployeeWithAccount(state, entry, plainPassword, existingIds, forceChange) {
    const cleanFullName = formatFirstLastName(entry.name);
    const loginId = entry.loginId || generateLoginIdFromName(cleanFullName, existingIds);
    if (existingIds) existingIds.add(loginId);

    const empId = entry.id || 'emp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    const pwd = plainPassword || 'valad123';
    const hashed = await global.AstraState.hashPasswordWithSalt(pwd);

    const employee = {
      id: empId,
      loginId,
      name: cleanFullName,
      employeeCode: String(entry.employeeCode || entry.code || '').trim(),
      email: String(entry.email || '').trim(),
      phone: String(entry.phone || '').trim(),
      department: String(entry.department || entry.dept || 'Operations').trim() || 'Operations',
      designation: String(entry.designation || entry.desig || 'Staff').trim() || 'Staff',
      hierarchyLevel: String(entry.hierarchyLevel || entry.level || 'Employee').trim() || 'Employee',
      reportingManager: formatFirstLastName(entry.reportingManager || entry.manager || '') === 'Team Member'
        ? ''
        : formatFirstLastName(entry.reportingManager || entry.manager || ''),
      shiftStart: String(entry.shiftStart || (state.org && state.org.defaultShiftStart) || '09:00'),
      shiftEnd: String(entry.shiftEnd || (state.org && state.org.defaultShiftEnd) || '18:30'),
      doj: String(entry.doj || todayLocalDateStr()).slice(0, 10),
      baseSalary: Number(entry.baseSalary) || 0,
      status: entry.status || 'Active',
      presenceState: entry.presenceState || 'Offline',
      lastSeenAt: entry.lastSeenAt || null,
      offboardingStage: entry.offboardingStage || null,
      exitType: entry.exitType || '',
      lwd: entry.lwd || '',
      onboardingChecklist: entry.onboardingChecklist || [
        { item: 'LAN browser access & login credentials issued', done: true },
        { item: 'Department & reporting manager assigned', done: Boolean(entry.reportingManager || entry.manager) },
        { item: '9:00 AM - 6:30 PM shift & LAN presence verified', done: false }
      ],
      offboardingChecklist: entry.offboardingChecklist || [
        { item: 'System/LAN access revoked', done: false },
        { item: 'Company assets & documents returned', done: false },
        { item: 'Final attendance & leave clearance completed', done: false }
      ]
    };

    const assignedRole =
      entry.role ||
      (String(employee.department).toLowerCase().includes('hr') ? 'hr' : 'employee');

    const account = {
      id: empId,
      loginId,
      role: assignedRole,
      hierarchyLevel: employee.hierarchyLevel,
      salt: hashed.salt,
      passwordHash: hashed.hash,
      forcePasswordChange: Boolean(forceChange),
      locked: false,
      offboarded: false,
      createdAt: new Date().toISOString(),
      lastLoginAt: null
    };

    state.employees.push(employee);
    state.accounts.push(account);
    return { employee, account };
  }

  function sanitizeExistingRosterNames(state) {
    let changed = false;
    for (const emp of state.employees || []) {
      const cleaned = formatFirstLastName(emp.name);
      if (cleaned && emp.name !== cleaned) {
        emp.name = cleaned;
        changed = true;
      }
      if (emp.reportingManager) {
        const cleanMgr = formatFirstLastName(emp.reportingManager);
        if (cleanMgr && emp.reportingManager !== cleanMgr) {
          emp.reportingManager = cleanMgr;
          changed = true;
        }
      }
    }
    return changed;
  }

  async function ensureValadRosterBootstrapped() {
    const state = global.AstraState.getState();
    state.org.name = state.org.name || 'Valad Infotech';
    state.org.defaultShiftStart = '09:00';
    state.org.defaultShiftEnd = '18:30';
    state.org.graceMinutes = Number.isFinite(Number(state.org.graceMinutes)) ? Number(state.org.graceMinutes) : 15;
    state.org.workweek = state.org.workweek || 'Mon - Sat';
    state.org.autoAttendanceEnabled = state.org.autoAttendanceEnabled !== false;
    state.org.annualLeaveQuota = Number(state.org.annualLeaveQuota) || 21;
    state.resignations = Array.isArray(state.resignations) ? state.resignations : [];
    state.susanOutlook = Object.assign(
      {
        connected: false,
        email: '',
        notifyOnSubmission: true,
        notifyOnApproval: true,
        lastNotifiedAt: null,
        outboxLog: []
      },
      state.susanOutlook || {}
    );

    if (state.meta.initialized && (state.employees || []).length > 0 && (state.accounts || []).length > 0) {
      if (sanitizeExistingRosterNames(state)) {
        global.AstraState.persistState({ skipSnapshot: true });
      }
      return false;
    }

    const existingIds = new Set((state.accounts || []).map((a) => a.loginId));
    const existingNames = new Set((state.employees || []).map((e) => formatFirstLastName(e.name).toLowerCase()));

    for (const row of VALAD_ROSTER_PRESET) {
      const cleanName = formatFirstLastName(row.name);
      if (existingNames.has(cleanName.toLowerCase())) continue;
      await createEmployeeWithAccount(state, Object.assign({}, row, { name: cleanName }), 'valad123', existingIds, false);
    }

    state.meta.initialized = true;
    state.meta.createdAt = state.meta.createdAt || new Date().toISOString();

    global.AstraState.persistState({
      snapshotLabel: 'Bootstrapped 70 Valad Infotech employees (First Last)',
      auditAction: 'VALAD_ROSTER_SEEDED',
      auditDetail: 'Preloaded 70 Valad Infotech employees with First Last names and First3.Last2 IDs'
    });
    return true;
  }

  async function importValadPresetRoster(options = {}) {
    const state = global.AstraState.getState();
    sanitizeExistingRosterNames(state);
    const existingIds = new Set((state.accounts || []).map((a) => a.loginId));
    const existingNames = new Set((state.employees || []).map((e) => formatFirstLastName(e.name).toLowerCase()));
    let added = 0;

    for (const row of VALAD_ROSTER_PRESET) {
      const cleanName = formatFirstLastName(row.name);
      if (existingNames.has(cleanName.toLowerCase())) continue;
      await createEmployeeWithAccount(state, Object.assign({}, row, { name: cleanName }), 'valad123', existingIds, false);
      added += 1;
    }

    global.AstraState.persistState({
      snapshotLabel: `Synced ${added} Valad employees`,
      auditAction: 'ROSTER_PRESET_IMPORT',
      auditDetail: `Synced ${added} Valad employees with First Last names`
    });

    if (options.render) options.render();
    return added;
  }

  function removeEmployeeFromSystem(employeeId) {
    const state = global.AstraState.getState();
    if (!canRemoveEmployees(state)) {
      return { ok: false, error: 'Not authorized to remove employees from the system.' };
    }
    if (state.session && state.session.userId === employeeId) {
      return { ok: false, error: 'You cannot remove your own currently signed-in account.' };
    }

    const empIdx = (state.employees || []).findIndex((x) => x.id === employeeId);
    if (empIdx === -1) {
      return { ok: false, error: 'Employee not found.' };
    }

    const removedEmp = state.employees[empIdx];
    state.employees.splice(empIdx, 1);
    state.accounts = (state.accounts || []).filter((a) => a.id !== employeeId);

    if (editingEmployeeId === employeeId) {
      editingEmployeeId = null;
    }

    global.AstraState.persistState({
      snapshotLabel: `Removed employee: ${removedEmp.name} (${removedEmp.loginId})`,
      auditAction: 'EMPLOYEE_REMOVED',
      auditDetail: `Removed ${removedEmp.name} [${removedEmp.loginId}] from VITS Astra HRMS`
    });

    return { ok: true, removed: removedEmp };
  }

  function queueSusanOutlookNotification(state, subject, bodyText) {
    const outlook = state.susanOutlook || {};
    if (!outlook.connected || !outlook.email) return null;
    const msg = {
      id: 'mail_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      to: outlook.email,
      recipientName: 'Susan Pereira',
      subject,
      body: bodyText,
      sentAt: new Date().toISOString()
    };
    outlook.outboxLog = Array.isArray(outlook.outboxLog) ? outlook.outboxLog : [];
    outlook.outboxLog.unshift(msg);
    if (outlook.outboxLog.length > 100) outlook.outboxLog.length = 100;
    outlook.lastNotifiedAt = msg.sentAt;
    state.susanOutlook = outlook;
    return msg;
  }

  async function changeUserPassword(userId, currentPassword, newPassword) {
    const state = global.AstraState.getState();
    const acc = (state.accounts || []).find((a) => a.id === userId);
    if (!acc) return { ok: false, error: 'Account not found.' };
    if (!newPassword || String(newPassword).length < 4) {
      return { ok: false, error: 'New password must be at least 4 characters.' };
    }

    const okCurrent = await global.AstraState.verifyPassword(currentPassword, acc.salt, acc.passwordHash);
    if (!okCurrent) {
      return { ok: false, error: 'Current password is incorrect.' };
    }

    const hashed = await global.AstraState.hashPasswordWithSalt(newPassword);
    acc.salt = hashed.salt;
    acc.passwordHash = hashed.hash;
    acc.forcePasswordChange = false;

    global.AstraState.persistState({
      snapshotLabel: `Password changed for ${acc.loginId}`,
      auditAction: 'PASSWORD_CHANGED',
      auditDetail: `${acc.loginId} updated their password`
    });
    return { ok: true };
  }

  function clockInEmployee(employeeId, source = 'manual-swipe', overrideNow = null) {
    const state = global.AstraState.getState();
    const emp = (state.employees || []).find((x) => x.id === employeeId);
    if (!emp) return { ok: false, error: 'Employee record not found.' };

    const now = overrideNow instanceof Date ? overrideNow : new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const targetDate = `${y}-${m}-${d}`;

    const existing = (state.attendance || []).find(
      (a) => a.employeeId === employeeId && a.date === targetDate
    );
    if (existing) {
      emp.presenceState = 'Present';
      emp.lastSeenAt = now.toISOString();
      return {
        ok: false,
        alreadyMarked: true,
        record: existing,
        error: `First login already locked at ${existing.clockInFormatted} (${existing.status}).`
      };
    }

    const shiftStart = emp.shiftStart || '09:00';
    const grace = (state.org && state.org.graceMinutes) ?? 15;
    const status = evaluateArrivalStatus(shiftStart, grace, now);
    const formatted = formatTimeAmPm(now);

    const rec = {
      id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      employeeId: emp.id,
      loginId: emp.loginId,
      employeeName: formatFirstLastName(emp.name),
      department: emp.department || 'Operations',
      date: targetDate,
      clockInAt: now.toISOString(),
      clockInFormatted: formatted,
      clockOutAt: null,
      clockOutFormatted: null,
      status,
      lockedClockIn: true,
      source
    };

    emp.presenceState = 'Present';
    emp.lastSeenAt = now.toISOString();
    state.attendance.push(rec);

    global.AstraState.persistState({
      snapshotLabel: `Present: ${rec.loginId} (${formatted})`,
      auditAction: 'ATTENDANCE_CLOCK_IN',
      auditDetail: `${rec.employeeName} (${rec.loginId}) marked Present at ${formatted} [${status}] via ${source}`
    });
    return { ok: true, record: rec };
  }

  function applyLanPresenceBatch(recordsList, actorLoginId = 'LAN-PRESENCE') {
    const state = global.AstraState.getState();
    const emps = state.employees || [];
    let markedCount = 0;
    let updatedActivityCount = 0;

    for (const item of recordsList || []) {
      const key = String(item.loginId || item.employeeCode || item.name || '').trim().toLowerCase();
      if (!key) continue;
      const emp = emps.find(
        (x) =>
          String(x.loginId || '').toLowerCase() === key ||
          String(x.employeeCode || '').toLowerCase() === key ||
          formatFirstLastName(x.name).toLowerCase() === formatFirstLastName(key).toLowerCase()
      );
      if (!emp) continue;

      const activityStatus = String(item.activity || item.state || 'Present').trim();
      emp.presenceState = activityStatus;
      emp.lastSeenAt = item.timestamp || new Date().toISOString();
      updatedActivityCount += 1;

      const tsDate = item.timestamp ? new Date(item.timestamp) : new Date();
      const validDate = Number.isFinite(tsDate.getTime()) ? tsDate : new Date();
      const res = clockInEmployee(emp.id, item.source || 'lan-9am-unlock', validDate);
      if (res.ok) markedCount += 1;
    }

    if (updatedActivityCount > 0) {
      global.AstraState.persistState({
        snapshotLabel: `LAN Presence sync (${markedCount} new present)`,
        auditAction: 'LAN_PRESENCE_SYNC',
        auditDetail: `Processed ${updatedActivityCount} PC presence pings (${markedCount} new attendance marks) by ${actorLoginId}`
      });
    }

    return { markedCount, updatedActivityCount };
  }

  async function performZeroClickAutoAttendance(state, user) {
    if (!user) return { marked: false, alreadyMarked: false, toastMessage: null };
    if (state.org && state.org.autoAttendanceEnabled === false) {
      return { marked: false, alreadyMarked: false, toastMessage: null };
    }

    const today = todayLocalDateStr();
    const now = new Date();
    const existing = (state.attendance || []).find(
      (a) => a.employeeId === user.userId && a.date === today
    );

    if (user.employee) {
      user.employee.presenceState = 'Present';
      user.employee.lastSeenAt = now.toISOString();
    }

    if (existing) {
      return {
        marked: false,
        alreadyMarked: true,
        record: existing,
        toastMessage: `VITS Astra HRMS: First clock-in locked at ${existing.clockInFormatted || formatTimeAmPm(existing.clockInAt)}`
      };
    }

    const emp = user.employee || {};
    const shiftStart = emp.shiftStart || '09:00';
    const grace = (state.org && state.org.graceMinutes) ?? 15;
    const status = evaluateArrivalStatus(shiftStart, grace, now);
    const formatted = formatTimeAmPm(now);

    const rec = {
      id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      employeeId: user.userId,
      loginId: user.loginId,
      employeeName: formatFirstLastName(emp.name || user.loginId),
      department: emp.department || 'Operations',
      date: today,
      clockInAt: now.toISOString(),
      clockInFormatted: formatted,
      clockOutAt: null,
      clockOutFormatted: null,
      status,
      lockedClockIn: true,
      source: 'auto-login'
    };

    state.attendance.push(rec);
    global.AstraState.appendAuditEntry(
      state,
      'AUTO_ATTENDANCE',
      `Auto clock-in for ${rec.employeeName} (${rec.loginId}) on ${today} at ${formatted} [${status}]`,
      user.loginId
    );

    return {
      marked: true,
      alreadyMarked: false,
      record: rec,
      toastMessage: `VITS Astra HRMS: Attendance marked automatically at ${formatted} (${status})`
    };
  }

  async function loginUser(loginId, password) {
    const state = global.AstraState.getState();
    const cleanId = String(loginId || '').trim();
    const acc = (state.accounts || []).find(
      (a) => String(a.loginId || '').toLowerCase() === cleanId.toLowerCase()
    );

    if (!acc) {
      return { ok: false, error: 'Invalid Login ID or password.' };
    }
    if (acc.locked) {
      return { ok: false, error: 'Account is locked. Contact HR.' };
    }
    if (acc.offboarded) {
      return { ok: false, error: 'Account is offboarded / inactive.' };
    }

    const valid = await global.AstraState.verifyPassword(password, acc.salt, acc.passwordHash);
    if (!valid) {
      return { ok: false, error: 'Invalid Login ID or password.' };
    }

    const emp = (state.employees || []).find((e) => e.id === acc.id) || null;
    acc.lastLoginAt = new Date().toISOString();
    state.session = {
      userId: acc.id,
      loginId: acc.loginId,
      role: acc.role,
      hierarchyLevel: (emp && emp.hierarchyLevel) || acc.hierarchyLevel || 'Employee',
      loggedInAt: new Date().toISOString()
    };

    const currentUser = global.AstraRouter.getCurrentUser(state);
    const attResult = await performZeroClickAutoAttendance(state, currentUser);

    global.AstraState.persistState({
      snapshotLabel: `Login: ${acc.loginId}`,
      auditAction: 'USER_LOGIN',
      auditDetail: `${acc.loginId} (${acc.role}) signed in`
    });

    return {
      ok: true,
      user: currentUser,
      forcePasswordChange: Boolean(acc.forcePasswordChange),
      attendanceToast: attResult.toastMessage
    };
  }

  function clockOutEmployee(employeeId, customNote) {
    const state = global.AstraState.getState();
    const today = todayLocalDateStr();
    const rec = (state.attendance || []).find(
      (a) => a.employeeId === employeeId && a.date === today
    );
    if (!rec) return { ok: false, error: 'No clock-in found for today.' };
    const now = new Date();
    rec.clockOutAt = now.toISOString();
    rec.clockOutFormatted = formatTimeAmPm(now);
    if (customNote) rec.note = customNote;

    const emp = (state.employees || []).find((x) => x.id === employeeId);
    if (emp) {
      emp.presenceState = 'Clocked Out';
      emp.lastSeenAt = now.toISOString();
    }

    global.AstraState.persistState({
      snapshotLabel: `Clock out: ${rec.loginId}`,
      auditAction: 'ATTENDANCE_CLOCK_OUT',
      auditDetail: `${rec.employeeName} clocked out at ${rec.clockOutFormatted} on ${today}`
    });
    return { ok: true, record: rec };
  }

  function signOutUser(options = {}) {
    const state = global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(state);
    if (user && options.clockOutFirst) {
      const today = todayLocalDateStr();
      const rec = (state.attendance || []).find(
        (a) => a.employeeId === user.userId && a.date === today
      );
      if (rec && !rec.clockOutAt) {
        const now = new Date();
        rec.clockOutAt = now.toISOString();
        rec.clockOutFormatted = formatTimeAmPm(now);
      }
    }
    if (user && user.employee && user.employee.presenceState === 'Present') {
      user.employee.presenceState = 'Signed Out (Portal)';
    }
    if (user) {
      global.AstraState.appendAuditEntry(
        state,
        'USER_LOGOUT',
        `${user.loginId} signed out`,
        user.loginId
      );
    }
    state.session = {
      userId: null,
      loginId: null,
      role: null,
      hierarchyLevel: null,
      loggedInAt: null
    };
    global.AstraState.persistState({
      snapshotLabel: 'Signed out',
      skipSnapshot: true
    });
  }

  function parseDelimitedRoster(rawText) {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return { headers: [], rows: [] };

    const delimiter = lines[0].includes('\t') ? '\t' : ',';
    const splitRow = (line) => {
      const out = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === delimiter && !inQuotes) {
          out.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      out.push(cur.trim());
      return out;
    };

    const firstCells = splitRow(lines[0]);
    const headerKeywords = ['name', 'employee', 'dept', 'department', 'designation', 'role', 'manager', 'shift', 'salary', 'code'];
    const looksLikeHeader = firstCells.some((c) =>
      headerKeywords.some((k) => c.toLowerCase().includes(k))
    );

    const headers = looksLikeHeader
      ? firstCells.map((h, idx) => h || `Column ${idx + 1}`)
      : firstCells.map((_, idx) => `Column ${idx + 1}`);

    const dataLines = looksLikeHeader ? lines.slice(1) : lines;
    const rows = dataLines.map((line) => {
      const cells = splitRow(line);
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cells[idx] !== undefined ? cells[idx] : '';
      });
      return obj;
    });

    return { headers, rows };
  }

  function renderLoginView() {
    const state = global.AstraState.getState();
    const e = global.AstraState.escapeHtml;
    const emps = state.employees || [];

    return `
      <div class="space-y-4">
        <form id="astra-login-form" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold mb-1">Login ID</label>
            <input name="loginId" required autocomplete="username" placeholder="e.g. Kar.La, Sus.Pe, Rah.Pa, Sye.Ja" class="w-full px-3.5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/85 dark:bg-slate-900/80 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Password</label>
            <input type="password" name="password" required autocomplete="current-password" placeholder="Enter your password" class="w-full px-3.5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/85 dark:bg-slate-900/80 text-sm" />
          </div>
          <button type="submit" class="w-full px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-teal-700 hover:bg-teal-600 transition cursor-pointer">
            Sign In to VITS Astra HRMS
          </button>
        </form>

        <div class="flex items-center justify-between text-xs pt-1">
          <button type="button" id="astra-toggle-id-lookup" class="font-semibold astra-accent-text hover:underline cursor-pointer">
            Find my Login ID (${emps.length} Valad Staff)
          </button>
          <span class="astra-muted">Shift: 9:00 AM – 6:30 PM</span>
        </div>

        <div id="astra-login-id-lookup" class="hidden pt-3 border-t border-black/10 dark:border-white/10 space-y-2">
          <input id="astra-login-id-search" type="text" placeholder="Search your name to auto-fill Login ID..." class="w-full px-3 py-1.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/85 dark:bg-slate-900/80 text-xs" />
          <div id="astra-login-id-results" class="max-h-44 overflow-y-auto space-y-1 text-xs">
            ${emps
              .map((m) => {
                const cleanName = formatFirstLastName(m.name);
                return `
              <div data-lookup-row="${e(cleanName.toLowerCase())}" class="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10">
                <span class="truncate pr-2">${e(cleanName)} <span class="astra-muted">(${e(m.department)})</span></span>
                <button type="button" data-pick-login-id="${e(m.loginId)}" class="font-mono font-bold astra-accent-text hover:underline shrink-0 cursor-pointer">${e(m.loginId)}</button>
              </div>`;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderOffboardingPipelineHtml(state, canEdit) {
    const e = global.AstraState.escapeHtml;
    const emps = state.employees || [];
    const canRemove = canRemoveEmployees(state);
    const exiting = emps.filter((x) => x.offboardingStage || x.status === 'Offboarded');
    const preList = exiting.filter((x) => (x.offboardingStage || 'Pre Clearance') === 'Pre Clearance');
    const clrList = exiting.filter((x) => x.offboardingStage === 'Clearance');
    const postList = exiting.filter((x) => x.offboardingStage === 'Post Clearance');
    const revokedCount = (state.accounts || []).filter((a) => a.offboarded || a.locked).length;
    const openTasks = exiting.reduce((sum, emp) => {
      const pending = (emp.offboardingChecklist || []).filter((c) => !c.done).length;
      return sum + pending;
    }, 0);

    const renderStageColumn = (title, items, nextStageLabel, nextStageVal) => `
      <div class="astra-card p-4 space-y-3">
        <div class="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-2">
          <div class="flex items-center gap-2">
            <h4 class="text-xs font-bold">${e(title)}</h4>
            <span class="astra-pill px-2 py-0.5 rounded-full text-[11px] font-bold">${items.length}</span>
          </div>
        </div>
        <div class="space-y-2.5">
          ${
            items.length
              ? items
                  .map((emp) => {
                    const cleanName = formatFirstLastName(emp.name);
                    return `
                <div class="p-3 rounded-xl border border-black/10 dark:border-white/10 space-y-2 text-xs">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <p class="font-bold">${e(cleanName)}</p>
                      <p class="font-mono text-[11px] astra-muted">#${e(emp.employeeCode || emp.loginId)}</p>
                    </div>
                    <span class="text-right text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                      ${e(emp.lwd || 'TBD')}<br /><span class="font-normal astra-muted">LWD</span>
                    </span>
                  </div>
                  <div class="text-[11px] astra-muted">
                    Type of Exit: <span class="font-semibold">${e(emp.exitType || 'Voluntary')}</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 pt-1">
                    ${
                      canEdit
                        ? `<button type="button" data-edit-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 cursor-pointer">View Details</button>`
                        : ''
                    }
                    ${
                      canEdit && nextStageVal
                        ? `<button type="button" data-offboard-move-id="${e(emp.id)}" data-offboard-next="${e(nextStageVal)}" class="px-2.5 py-1 rounded-lg text-white bg-blue-600 hover:bg-blue-500 font-semibold cursor-pointer">${e(nextStageLabel)}</button>`
                        : ''
                    }
                    ${
                      canRemove
                        ? `<button type="button" data-remove-emp-id="${e(emp.id)}" data-remove-emp-name="${e(cleanName)}" class="px-2.5 py-1 rounded-lg text-white bg-rose-700 hover:bg-rose-600 font-semibold cursor-pointer">Remove from System</button>`
                        : ''
                    }
                  </div>
                </div>`;
                  })
                  .join('')
              : `<p class="text-xs astra-muted py-4 text-center">No employees in ${e(title)}.</p>`
          }
        </div>
      </div>
    `;

    return `
      <div class="space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="astra-card p-4">
            <p class="text-xs astra-muted">Total Exits Tracked</p>
            <p class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">${exiting.length}</p>
          </div>
          <div class="astra-card p-4">
            <p class="text-xs astra-muted">Total Open Clearance Tasks</p>
            <p class="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">${openTasks}</p>
          </div>
          <div class="astra-card p-4">
            <p class="text-xs astra-muted">Accounts Revoked / Locked</p>
            <p class="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">${revokedCount}</p>
          </div>
        </div>

        ${
          canEdit
            ? `<form id="astra-initiate-exit-form" class="astra-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-xs">
                <div>
                  <label class="block font-semibold mb-1">Employee</label>
                  <select name="employeeId" required class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">
                    <option value="">Select employee...</option>
                    ${emps
                      .filter((x) => !x.offboardingStage)
                      .map((m) => `<option value="${e(m.id)}">${e(formatFirstLastName(m.name))} (${e(m.loginId)})</option>`)
                      .join('')}
                  </select>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Type of Exit</label>
                  <select name="exitType" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">
                    <option value="Voluntary">Voluntary</option>
                    <option value="Involuntary">Involuntary</option>
                    <option value="Contract End">Contract End</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Last Working Day (LWD)</label>
                  <input type="date" name="lwd" required value="${e(todayLocalDateStr())}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
                </div>
                <div>
                  <button type="submit" class="w-full px-4 py-2 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-500 cursor-pointer">
                    + Add to Pre-Clearance
                  </button>
                </div>
              </form>`
            : ''
        }

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          ${renderStageColumn('Pre Clearance', preList, 'Initiate Clearance', 'Clearance')}
          ${renderStageColumn('Clearance', clrList, 'Move to Post-Clearance', 'Post Clearance')}
          ${renderStageColumn('Post Clearance', postList, 'Finalize & Revoke Access', 'Finalized')}
        </div>
      </div>
    `;
  }

  function renderDirectoryAndImportView() {
    const state = global.AstraState.getState();
    const isHr = global.AstraRouter.isHr(state);
    const canEdit = canEditUserProfiles(state);
    const canRemove = canRemoveEmployees(state);
    const e = global.AstraState.escapeHtml;
    const emps = state.employees || [];
    const targetEmp = editingEmployeeId ? emps.find((x) => x.id === editingEmployeeId) : null;
    const targetAcc = targetEmp ? (state.accounts || []).find((a) => a.id === targetEmp.id) : null;

    const editModalHtml =
      canEdit && targetEmp
        ? `
        <div class="astra-card p-5 border-2 border-teal-600/40 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold">Edit User Profile — ${e(formatFirstLastName(targetEmp.name))} (${e(targetEmp.loginId)})</h3>
              <p class="text-[11px] astra-muted">Authorized for HR, Managers, and Upper Management.</p>
            </div>
            <div class="flex items-center gap-2">
              ${
                canRemove
                  ? `<button type="button" data-remove-emp-id="${e(targetEmp.id)}" data-remove-emp-name="${e(formatFirstLastName(targetEmp.name))}" class="px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-rose-700 hover:bg-rose-600 cursor-pointer">
                      Remove Employee from System
                    </button>`
                  : ''
              }
              <button type="button" id="astra-cancel-edit-emp" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs cursor-pointer">Close</button>
            </div>
          </div>

          <form id="astra-edit-emp-form" class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input type="hidden" name="id" value="${e(targetEmp.id)}" />
            <div>
              <label class="block font-semibold mb-1">Full Name (First Last)</label>
              <input name="name" required value="${e(formatFirstLastName(targetEmp.name))}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Login ID</label>
              <input name="loginId" required value="${e(targetEmp.loginId)}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 font-mono" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Employee Code</label>
              <input name="employeeCode" value="${e(targetEmp.employeeCode || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Department</label>
              <input name="department" value="${e(targetEmp.department || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Designation</label>
              <input name="designation" value="${e(targetEmp.designation || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Hierarchy Tier</label>
              <select name="hierarchyLevel" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">
                <option value="Employee" ${targetEmp.hierarchyLevel === 'Employee' ? 'selected' : ''}>Employee</option>
                <option value="Manager" ${targetEmp.hierarchyLevel === 'Manager' ? 'selected' : ''}>Manager</option>
                <option value="Upper Level" ${targetEmp.hierarchyLevel === 'Upper Level' ? 'selected' : ''}>Upper Level</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Portal Role</label>
              <select name="role" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">
                <option value="employee" ${(targetAcc && targetAcc.role) === 'employee' ? 'selected' : ''}>Employee / Manager</option>
                <option value="hr" ${(targetAcc && targetAcc.role) === 'hr' ? 'selected' : ''}>HR Admin</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Reporting Manager</label>
              <input name="reportingManager" value="${e(formatFirstLastName(targetEmp.reportingManager || ''))}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Status</label>
              <select name="status" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">
                <option value="Active" ${targetEmp.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="WFH" ${targetEmp.status === 'WFH' ? 'selected' : ''}>WFH</option>
                <option value="On Leave" ${targetEmp.status === 'On Leave' ? 'selected' : ''}>On Leave</option>
                <option value="Offboarded" ${targetEmp.status === 'Offboarded' ? 'selected' : ''}>Offboarded</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Shift Start</label>
              <input type="time" name="shiftStart" value="${e(targetEmp.shiftStart || '09:00')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Shift End</label>
              <input type="time" name="shiftEnd" value="${e(targetEmp.shiftEnd || '18:30')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Date of Joining</label>
              <input type="date" name="doj" value="${e(targetEmp.doj || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Email</label>
              <input type="email" name="email" value="${e(targetEmp.email || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold mb-1">Set New Password (Optional)</label>
              <input type="password" name="newPassword" placeholder="Leave blank to keep current" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
            </div>
            <div class="sm:col-span-3 flex justify-end gap-2 pt-2">
              <button type="submit" class="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
                Save User Changes
              </button>
            </div>
          </form>
        </div>`
        : '';

    const subTabBar = `
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-2">
        <div class="flex flex-wrap gap-1">
          <button type="button" data-dir-tab="main" class="astra-subtab ${directorySubTab === 'main' ? 'is-active' : ''}">Directory (${emps.length})</button>
          <button type="button" data-dir-tab="org" class="astra-subtab ${directorySubTab === 'org' ? 'is-active' : ''}">Org Chart</button>
          <button type="button" data-dir-tab="offboarding" class="astra-subtab ${directorySubTab === 'offboarding' ? 'is-active' : ''}">Employee Off-boarding</button>
          ${isHr ? `<button type="button" data-dir-tab="import" class="astra-subtab ${directorySubTab === 'import' ? 'is-active' : ''}">Bulk Import</button>` : ''}
        </div>
        ${
          directorySubTab === 'main'
            ? `<input id="astra-dir-search" type="text" value="${e(directorySearchQuery)}" placeholder="Search Employee by name, ID, dept..." class="px-3 py-1.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs w-64" />`
            : ''
        }
      </div>
    `;

    let bodyHtml = '';

    if (directorySubTab === 'offboarding') {
      bodyHtml = renderOffboardingPipelineHtml(state, canEdit);
    } else if (directorySubTab === 'org') {
      const hierarchyGroups = {
        'Upper Level': emps.filter((x) => x.hierarchyLevel === 'Upper Level'),
        Manager: emps.filter((x) => x.hierarchyLevel === 'Manager'),
        Employee: emps.filter((x) => !['Upper Level', 'Manager'].includes(x.hierarchyLevel))
      };
      bodyHtml = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${Object.entries(hierarchyGroups)
            .map(
              ([tier, list]) => `
            <div class="astra-card p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold">${e(tier)}</h3>
                <span class="astra-pill px-2 py-0.5 rounded-full text-xs font-bold">${list.length}</span>
              </div>
              <div class="space-y-1.5 max-h-96 overflow-y-auto text-xs">
                ${
                  list.length
                    ? list
                        .map(
                          (m) => `
                      <div class="p-2 rounded-xl border border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
                        <div class="min-w-0">
                          <p class="font-medium truncate">${e(formatFirstLastName(m.name))}</p>
                          <p class="text-[11px] astra-muted truncate">${e(m.designation)}</p>
                        </div>
                        <span class="font-mono text-[11px] astra-accent-text shrink-0">${e(m.loginId)}</span>
                      </div>`
                        )
                        .join('')
                    : `<p class="astra-muted">None in tier</p>`
                }
              </div>
            </div>`
            )
            .join('')}
        </div>
      `;
    } else if (directorySubTab === 'import' && isHr) {
      bodyHtml = `
        <div class="astra-card p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold">Bulk Roster Importer (CSV or Excel Copy-Paste)</h3>
              <p class="text-xs astra-muted">Auto-formats names as First Last (no salutations) and generates First3.Last2 IDs.</p>
            </div>
            <button id="astra-load-valad-70" type="button" class="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
              Sync Missing Valad Master Staff
            </button>
          </div>
          <input id="astra-roster-csv-file" type="file" accept=".csv,.txt" class="text-xs" />
          <textarea id="astra-roster-paste-input" rows="5" placeholder="Paste CSV or Excel rows here (Name, Department, Designation, Hierarchy Level, Reporting Manager, Shift Start, Shift End, DOJ)..." class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs font-mono"></textarea>
          <div class="flex justify-end">
            <button id="astra-import-pasted-roster" type="button" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 cursor-pointer">
              Parse &amp; Import Roster Rows
            </button>
          </div>
        </div>
      `;
    } else {
      const q = directorySearchQuery.trim().toLowerCase();
      const filtered = q
        ? emps.filter((emp) =>
            [formatFirstLastName(emp.name), emp.loginId, emp.employeeCode, emp.department, emp.designation, formatFirstLastName(emp.reportingManager)]
              .join(' ')
              .toLowerCase()
              .includes(q)
          )
        : emps;

      const rowsHtml = filtered.length
        ? filtered
            .map((emp) => {
              const cleanName = formatFirstLastName(emp.name);
              const cleanMgr = emp.reportingManager ? formatFirstLastName(emp.reportingManager) : '-';
              return `
            <tr class="border-b border-black/10 dark:border-white/10">
              <td class="py-2.5 px-3 font-mono text-xs font-semibold">${e(emp.loginId)}</td>
              <td class="py-2.5 px-3 font-medium text-xs">${e(cleanName)}</td>
              <td class="py-2.5 px-3 text-xs">${e(emp.employeeCode || '-')}</td>
              <td class="py-2.5 px-3 text-xs">${e(emp.department)}</td>
              <td class="py-2.5 px-3 text-xs">${e(emp.designation)}</td>
              <td class="py-2.5 px-3 text-xs">${e(emp.hierarchyLevel)}</td>
              <td class="py-2.5 px-3 text-xs">${e(cleanMgr)}</td>
              <td class="py-2.5 px-3 text-xs">${e(emp.status)}</td>
              ${
                canEdit || canRemove
                  ? `<td class="py-2.5 px-3 text-xs">
                      <div class="flex flex-wrap items-center gap-1.5">
                        ${
                          canEdit
                            ? `<button type="button" data-edit-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-teal-600/40 text-teal-800 dark:text-teal-300 hover:bg-teal-600/10 font-semibold cursor-pointer">
                                Edit Profile
                              </button>`
                            : ''
                        }
                        ${
                          canRemove
                            ? `<button type="button" data-remove-emp-id="${e(emp.id)}" data-remove-emp-name="${e(cleanName)}" class="px-2.5 py-1 rounded-lg border border-rose-500/40 text-rose-700 dark:text-rose-300 hover:bg-rose-600/10 font-semibold cursor-pointer">
                                Remove Employee from System
                              </button>`
                            : ''
                        }
                      </div>
                    </td>`
                  : ''
              }
            </tr>`;
            })
            .join('')
        : `<tr><td colspan="${canEdit || canRemove ? 9 : 8}" class="py-6 text-center text-xs astra-muted">No matching employees found.</td></tr>`;

      bodyHtml = `
        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted">
                <th class="py-2.5 px-3">Login ID</th>
                <th class="py-2.5 px-3">Name</th>
                <th class="py-2.5 px-3">Code</th>
                <th class="py-2.5 px-3">Department</th>
                <th class="py-2.5 px-3">Designation</th>
                <th class="py-2.5 px-3">Tier</th>
                <th class="py-2.5 px-3">Manager</th>
                <th class="py-2.5 px-3">Status</th>
                ${canEdit || canRemove ? '<th class="py-2.5 px-3">Actions</th>' : ''}
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
    }

    return `
      <div class="space-y-5">
        ${subTabBar}
        ${editModalHtml}
        ${bodyHtml}
      </div>
    `;
  }

  function renderCredentialsView() {
    const state = global.AstraState.getState();
    if (!global.AstraRouter.isHr(state)) {
      return `<p class="text-sm astra-muted">HR access is required for Credential Provisioning.</p>`;
    }
    const e = global.AstraState.escapeHtml;
    const emps = state.employees || [];
    const canRemove = canRemoveEmployees(state);

    return `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold">Credential Provisioning Hub</h3>
            <p class="text-xs astra-muted">All ${emps.length} Valad staff use First3.Last2 Login IDs stored with per-user salted SHA-256 hashes.</p>
          </div>
          <button id="astra-print-handouts" type="button" class="astra-btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer">
            Print Credential Handouts
          </button>
        </div>

        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted">
                <th class="py-2.5 px-3">Login ID</th>
                <th class="py-2.5 px-3">Employee Name</th>
                <th class="py-2.5 px-3">Role / Tier</th>
                <th class="py-2.5 px-3">Account State</th>
                <th class="py-2.5 px-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${
                emps.length
                  ? emps
                      .map((emp) => {
                        const acc = (state.accounts || []).find((a) => a.id === emp.id) || {};
                        const cleanName = formatFirstLastName(emp.name);
                        const stateLabel = acc.offboarded
                          ? 'Offboarded'
                          : acc.locked
                          ? 'Locked'
                          : 'Active';
                        return `
                        <tr class="border-b border-black/10 dark:border-white/10 text-xs">
                          <td class="py-2 px-3 font-mono font-semibold">${e(emp.loginId)}</td>
                          <td class="py-2 px-3">${e(cleanName)}</td>
                          <td class="py-2 px-3">${e(acc.role || 'employee')} / ${e(emp.hierarchyLevel)}</td>
                          <td class="py-2 px-3">${e(stateLabel)}</td>
                          <td class="py-2 px-3 flex flex-wrap gap-1.5">
                            <button data-cred-action="reset" data-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 cursor-pointer">Reset Pwd</button>
                            <button data-cred-action="lock" data-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 cursor-pointer">${acc.locked ? 'Unlock' : 'Lock'}</button>
                            <button data-cred-action="offboard" data-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 cursor-pointer">${acc.offboarded ? 'Re-activate' : 'Offboard'}</button>
                            ${
                              canRemove
                                ? `<button data-remove-emp-id="${e(emp.id)}" data-remove-emp-name="${e(cleanName)}" class="px-2.5 py-1 rounded-lg border border-rose-600/50 text-rose-700 dark:text-rose-300 font-semibold cursor-pointer">Remove Employee from System</button>`
                                : ''
                            }
                          </td>
                        </tr>`;
                      })
                      .join('')
                  : `<tr><td colspan="5" class="py-6 text-center text-xs astra-muted">No accounts available.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAttendanceView() {
    const state = global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(state);
    const isHr = global.AstraRouter.isHr(state);
    const e = global.AstraState.escapeHtml;
    const today = todayLocalDateStr();
    const emps = state.employees || [];

    const visibleLogs = isHr
      ? state.attendance || []
      : (state.attendance || []).filter((a) => a.employeeId === (user && user.userId));

    const myTodayRec = user
      ? (state.attendance || []).find((a) => a.employeeId === user.userId && a.date === today)
      : null;

    const livePresenceRows = (isHr ? emps : emps.filter((x) => x.id === (user && user.userId))).slice(0, 25);

    return `
      <div class="space-y-5">
        <div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-bold">Attendance &amp; Swipe Register (${e(today)})</h3>
            <p class="text-xs astra-muted">Fixed Shift: 9:00 AM – 6:30 PM (09:00 – 18:30) • Grace: ${e(state.org.graceMinutes ?? 15)} mins • First 9:00 AM PC unlock/boot or first login marks Present.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            ${
              user && !myTodayRec
                ? `<button id="astra-clock-in-btn" type="button" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 cursor-pointer">Mark Present Now</button>`
                : ''
            }
            ${
              user && myTodayRec && !myTodayRec.clockOutAt
                ? `<button id="astra-clock-out-btn" type="button" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 cursor-pointer">Clock Out Now</button>`
                : ''
            }
          </div>
        </div>

        <div class="astra-card p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-bold">Live LAN Activity &amp; Presence Status</h4>
              <p class="text-xs astra-muted">Tracks whether staff PCs are Present, Active, Locked/Away, or Offline on the shared LAN.</p>
            </div>
            ${
              isHr
                ? `<div class="flex flex-wrap items-center gap-2">
                    <button type="button" data-action="download-presence-script" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">Download LAN Presence Script (.ps1)</button>
                    <label class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">
                      Import LAN Presence JSON/CSV
                      <input id="astra-presence-file-input" type="file" accept=".json,.csv,.txt" class="hidden" />
                    </label>
                  </div>`
                : ''
            }
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            ${livePresenceRows
              .map((emp) => {
                const todayRec = (state.attendance || []).find((a) => a.employeeId === emp.id && a.date === today);
                const stateText = todayRec ? `Present (${todayRec.clockInFormatted})` : (emp.presenceState || 'Not Present Yet');
                const isPresent = Boolean(todayRec) || String(emp.presenceState || '').toLowerCase() === 'present';
                return `
                  <div class="p-2.5 rounded-xl border border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <p class="font-bold truncate">${e(formatFirstLastName(emp.name))}</p>
                      <p class="text-[11px] astra-muted truncate">${e(emp.loginId)} • ${e(emp.department)}</p>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      isPresent
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                    }">${e(stateText)}</span>
                  </div>`;
              })
              .join('')}
          </div>
        </div>

        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted">
                <th class="py-2.5 px-3">Date</th>
                <th class="py-2.5 px-3">ID</th>
                <th class="py-2.5 px-3">Name</th>
                <th class="py-2.5 px-3">First In</th>
                <th class="py-2.5 px-3">Clock Out</th>
                <th class="py-2.5 px-3">Status</th>
                <th class="py-2.5 px-3">Source</th>
              </tr>
            </thead>
            <tbody>
              ${
                visibleLogs.length
                  ? visibleLogs
                      .slice()
                      .reverse()
                      .map(
                        (r) => `
                      <tr class="border-b border-black/10 dark:border-white/10 text-xs">
                        <td class="py-2.5 px-3">${e(r.date)}</td>
                        <td class="py-2.5 px-3 font-mono">${e(r.loginId)}</td>
                        <td class="py-2.5 px-3 font-medium">${e(formatFirstLastName(r.employeeName))}</td>
                        <td class="py-2.5 px-3">${e(r.clockInFormatted || '-')}</td>
                        <td class="py-2.5 px-3">${e(r.clockOutFormatted || 'On Shift')}</td>
                        <td class="py-2.5 px-3 font-semibold ${r.status === 'Late' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}">${e(r.status)}</td>
                        <td class="py-2.5 px-3 astra-muted">${e(r.source || 'portal')}</td>
                      </tr>`
                      )
                      .join('')
                  : `<tr><td colspan="7" class="py-6 text-center text-xs astra-muted">No attendance records logged yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderLeaveTrackerView() {
    const state = global.AstraState.getState();
    const canApprove = global.AstraRouter.canApproveLeave(state);
    const e = global.AstraState.escapeHtml;
    const leaves = state.leaves || [];

    const scopedTeamIds = new Set(
      (global.AstraRouter.getScopedTeamEmployees(state) || []).map((m) => m.id)
    );

    return `
      <div class="space-y-6">
        <form id="astra-leave-submit-form" class="astra-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label class="block text-xs font-semibold mb-1">Leave Type</label>
            <select name="leaveType" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs">
              <option value="Casual Leave">Casual Leave</option>
              <option value="Sick Leave">Sick Leave</option>
              <option value="Earned Leave">Earned Leave</option>
              <option value="Work From Home / Special">Work From Home / Special</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">From Date</label>
            <input type="date" name="fromDate" required value="${e(todayLocalDateStr())}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">To Date</label>
            <input type="date" name="toDate" required value="${e(todayLocalDateStr())}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Reason</label>
            <input name="reason" required placeholder="Brief reason" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" />
          </div>
          <div class="sm:col-span-4 flex items-center justify-between gap-2 pt-1">
            <span class="text-[11px] astra-muted">Both HR and Managers can approve or reject leave requests.</span>
            <button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
              Submit Leave Request
            </button>
          </div>
        </form>

        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted">
                <th class="py-2.5 px-3">Employee</th>
                <th class="py-2.5 px-3">Type</th>
                <th class="py-2.5 px-3">Dates</th>
                <th class="py-2.5 px-3">Reason</th>
                <th class="py-2.5 px-3">Status</th>
                <th class="py-2.5 px-3">Approver</th>
                <th class="py-2.5 px-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${
                leaves.length
                  ? leaves
                      .slice()
                      .reverse()
                      .map((lv) => {
                        const isHrUser = global.AstraRouter.isHr(state);
                        const isMgrForThis =
                          !isHrUser &&
                          global.AstraRouter.isTeamLead(state) &&
                          scopedTeamIds.has(lv.employeeId);
                        const allowedToAct = canApprove && (isHrUser || isMgrForThis) && lv.status === 'Pending';

                        return `
                        <tr class="border-b border-black/10 dark:border-white/10 text-xs">
                          <td class="py-2.5 px-3 font-medium">${e(formatFirstLastName(lv.employeeName))} <span class="font-mono astra-muted">(${e(lv.loginId)})</span></td>
                          <td class="py-2.5 px-3">${e(lv.leaveType)}</td>
                          <td class="py-2.5 px-3">${e(lv.fromDate)} → ${e(lv.toDate)}</td>
                          <td class="py-2.5 px-3">${e(lv.reason)}</td>
                          <td class="py-2.5 px-3 font-semibold">${e(lv.status)}</td>
                          <td class="py-2.5 px-3">${e(lv.decidedBy || '-')}</td>
                          <td class="py-2.5 px-3">
                            ${
                              allowedToAct
                                ? `<div class="flex gap-1.5">
                                    <button data-leave-id="${e(lv.id)}" data-leave-decision="Approved" class="px-2.5 py-1 rounded-lg text-white bg-emerald-700 hover:bg-emerald-600 cursor-pointer">Approve</button>
                                    <button data-leave-id="${e(lv.id)}" data-leave-decision="Rejected" class="px-2.5 py-1 rounded-lg text-white bg-rose-700 hover:bg-rose-600 cursor-pointer">Reject</button>
                                  </div>`
                                : `<span class="astra-muted">${lv.status === 'Pending' ? 'Awaiting HR/Mgr' : 'Closed'}</span>`
                            }
                          </td>
                        </tr>`;
                      })
                      .join('')
                  : `<tr><td colspan="7" class="py-6 text-center text-xs astra-muted">No leave requests logged yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderResignationsView() {
    const state = global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(state);
    const susanOnly = Boolean(global.AstraRouter.isSusan && global.AstraRouter.isSusan(state));
    const e = global.AstraState.escapeHtml;
    const resignations = state.resignations || [];
    const outlook = state.susanOutlook || { connected: false, email: '', outboxLog: [] };

    const visibleList = susanOnly
      ? resignations
      : resignations.filter((r) => r.employeeId === (user && user.userId));

    const susanOutlookPanel = susanOnly
      ? `
      <div class="astra-card p-5 border-2 border-teal-600/35 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold">Susan Pereira — Outlook Inbox Notifications</h3>
            <p class="text-xs astra-muted">Exclusive to Susan Pereira (Sus.Pe / VI079). Resignation submissions and decisions dispatch directly to your connected Outlook inbox.</p>
          </div>
          <span class="astra-pill px-2.5 py-1 rounded-full text-xs font-bold">
            ${outlook.connected && outlook.email ? `Connected: ${e(outlook.email)}` : 'Not Connected'}
          </span>
        </div>

        <form id="astra-susan-outlook-form" class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
          <div class="sm:col-span-2">
            <label class="block font-semibold mb-1">Susan's Outlook Email Address</label>
            <input
              type="email"
              name="outlookEmail"
              required
              value="${e(outlook.email || '')}"
              placeholder="susan.pereira@valadinfotech.com"
              class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80"
            />
          </div>
          <div class="flex gap-2">
            <button type="submit" class="flex-1 px-4 py-2 rounded-xl font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
              Connect Outlook
            </button>
          </div>
        </form>
      </div>`
      : '';

    return `
      <div class="space-y-6">
        ${susanOutlookPanel}

        <form id="astra-resignation-submit-form" class="astra-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div class="sm:col-span-3 pb-1 border-b border-black/10 dark:border-white/10">
            <h3 class="text-sm font-bold">Submit Resignation Request</h3>
            <p class="text-xs astra-muted">Probation notice period is 2 months; completed probation is 3 months. Choose from On Spot, Early Release from Notice Period, or Serving the Whole Notice Period.</p>
          </div>
          <div>
            <label class="block font-semibold mb-1">Resignation Type</label>
            <select name="resignationType" required class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">
              ${RESIGNATION_TYPES.map((t) => `<option value="${e(t)}">${e(t)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Requested Last Working Day</label>
            <input type="date" name="requestedLwd" required value="${e(todayLocalDateStr())}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Reason / Handover Notes</label>
            <input name="reason" required placeholder="Reason or notice details" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" />
          </div>
          <div class="sm:col-span-3 flex justify-end pt-1">
            <button type="submit" class="px-5 py-2 rounded-xl font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">
              Submit Resignation
            </button>
          </div>
        </form>

        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted">
                <th class="py-2.5 px-3">Employee</th>
                <th class="py-2.5 px-3">Type</th>
                <th class="py-2.5 px-3">Requested LWD</th>
                <th class="py-2.5 px-3">Reason</th>
                <th class="py-2.5 px-3">Status</th>
                <th class="py-2.5 px-3">Susan Decision</th>
              </tr>
            </thead>
            <tbody>
              ${
                visibleList.length
                  ? visibleList
                      .slice()
                      .reverse()
                      .map(
                        (r) => `
                      <tr class="border-b border-black/10 dark:border-white/10 text-xs">
                        <td class="py-2.5 px-3 font-medium">${e(formatFirstLastName(r.employeeName))} <span class="font-mono astra-muted">(${e(r.loginId)})</span></td>
                        <td class="py-2.5 px-3 font-semibold">${e(r.resignationType)}</td>
                        <td class="py-2.5 px-3">${e(r.requestedLwd)}</td>
                        <td class="py-2.5 px-3">${e(r.reason)}</td>
                        <td class="py-2.5 px-3 font-semibold">${e(r.status)}</td>
                        <td class="py-2.5 px-3">
                          ${
                            susanOnly && r.status === 'Pending'
                              ? `<div class="flex gap-1.5">
                                  <button type="button" data-resign-id="${e(r.id)}" data-resign-decision="Approved" class="px-2.5 py-1 rounded-lg text-white bg-emerald-700 hover:bg-emerald-600 cursor-pointer">Approve</button>
                                  <button type="button" data-resign-id="${e(r.id)}" data-resign-decision="Rejected" class="px-2.5 py-1 rounded-lg text-white bg-rose-700 hover:bg-rose-600 cursor-pointer">Reject</button>
                                </div>`
                              : `<span class="astra-muted">${e(r.decidedBy ? `${r.decidedBy} (${r.status})` : 'Awaiting Susan Pereira')}</span>`
                          }
                        </td>
                      </tr>`
                      )
                      .join('')
                  : `<tr><td colspan="6" class="py-6 text-center text-xs astra-muted">No resignation requests found.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderTeamView() {
    const state = global.AstraState.getState();
    const team = global.AstraRouter.getScopedTeamEmployees(state);
    const e = global.AstraState.escapeHtml;
    const today = todayLocalDateStr();

    return `
      <div class="space-y-5">
        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted">
                <th class="py-2.5 px-3">ID</th>
                <th class="py-2.5 px-3">Name</th>
                <th class="py-2.5 px-3">Designation</th>
                <th class="py-2.5 px-3">Activity / Attendance</th>
              </tr>
            </thead>
            <tbody>
              ${
                team.length
                  ? team
                      .map((m) => {
                        const att = (state.attendance || []).find(
                          (a) => a.employeeId === m.id && a.date === today
                        );
                        const attText = att
                          ? `Present • ${att.status} (${att.clockInFormatted})`
                          : (m.presenceState || 'Not clocked in yet');
                        return `
                        <tr class="border-b border-black/10 dark:border-white/10 text-xs">
                          <td class="py-2.5 px-3 font-mono font-semibold">${e(m.loginId)}</td>
                          <td class="py-2.5 px-3 font-medium">${e(formatFirstLastName(m.name))}</td>
                          <td class="py-2.5 px-3">${e(m.designation)}</td>
                          <td class="py-2.5 px-3">${e(attText)}</td>
                        </tr>`;
                      })
                      .join('')
                  : `<tr><td colspan="4" class="py-6 text-center text-xs astra-muted">No direct or scoped team members mapped under your profile yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function bindHrCoreEvents(renderFn, showToastFn) {
    const loginForm = document.getElementById('astra-login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(loginForm);
        const res = await loginUser(fd.get('loginId'), fd.get('password'));
        if (!res.ok) {
          if (showToastFn) showToastFn(res.error, 'error');
          return;
        }
        if (res.attendanceToast && showToastFn) {
          showToastFn(res.attendanceToast, 'success');
        } else if (showToastFn) {
          showToastFn(`Signed in as ${res.user.loginId}`, 'success');
        }
        global.AstraRouter.navigateTo('#/home');
        if (renderFn) renderFn();
      });
    }

    const lookupToggle = document.getElementById('astra-toggle-id-lookup');
    const lookupPanel = document.getElementById('astra-login-id-lookup');
    if (lookupToggle && lookupPanel) {
      lookupToggle.addEventListener('click', () => {
        lookupPanel.classList.toggle('hidden');
      });
    }

    const lookupSearch = document.getElementById('astra-login-id-search');
    if (lookupSearch) {
      lookupSearch.addEventListener('input', () => {
        const q = lookupSearch.value.trim().toLowerCase();
        document.querySelectorAll('[data-lookup-row]').forEach((row) => {
          const hay = row.getAttribute('data-lookup-row') || '';
          row.classList.toggle('hidden', Boolean(q && !hay.includes(q)));
        });
      });
    }

    document.querySelectorAll('[data-pick-login-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.getAttribute('data-pick-login-id');
        const input = document.querySelector('#astra-login-form input[name="loginId"]');
        if (input) {
          input.value = picked;
          input.focus();
        }
      });
    });

    document.querySelectorAll('[data-dir-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setDirectorySubTab(btn.getAttribute('data-dir-tab'));
        if (renderFn) renderFn();
      });
    });

    const dirSearch = document.getElementById('astra-dir-search');
    if (dirSearch) {
      dirSearch.addEventListener('input', () => {
        directorySearchQuery = dirSearch.value;
        if (renderFn) renderFn();
        const nextInput = document.getElementById('astra-dir-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }

    document.querySelectorAll('[data-remove-emp-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const empId = btn.getAttribute('data-remove-emp-id');
        const empName = formatFirstLastName(btn.getAttribute('data-remove-emp-name') || 'this employee');
        if (typeof global.confirm === 'function') {
          const ok = global.confirm(`Remove ${empName} from the system permanently? You can still undo via 50-Step Rollback.`);
          if (!ok) return;
        }
        const res = removeEmployeeFromSystem(empId);
        if (!res.ok) {
          if (showToastFn) showToastFn(res.error, 'error');
          return;
        }
        if (showToastFn) showToastFn(`Removed ${res.removed.name} (${res.removed.loginId}) from system.`, 'success');
        if (renderFn) renderFn();
      });
    });

    const initExitForm = document.getElementById('astra-initiate-exit-form');
    if (initExitForm) {
      initExitForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (!canEditUserProfiles()) return;
        const state = global.AstraState.getState();
        const fd = new FormData(initExitForm);
        const emp = (state.employees || []).find((x) => x.id === fd.get('employeeId'));
        if (!emp) return;
        emp.offboardingStage = 'Pre Clearance';
        emp.exitType = String(fd.get('exitType') || 'Voluntary');
        emp.lwd = String(fd.get('lwd') || todayLocalDateStr());
        global.AstraState.persistState({
          snapshotLabel: `Exit initiated for ${emp.loginId}`,
          auditAction: 'EXIT_PRE_CLEARANCE',
          auditDetail: `${emp.name} (${emp.loginId}) added to Pre Clearance (LWD: ${emp.lwd})`
        });
        if (showToastFn) showToastFn(`Added ${emp.name} to Pre-Clearance.`, 'success');
        if (renderFn) renderFn();
      });
    }

    document.querySelectorAll('[data-offboard-move-id][data-offboard-next]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!canEditUserProfiles()) return;
        const empId = btn.getAttribute('data-offboard-move-id');
        const nextStage = btn.getAttribute('data-offboard-next');
        const state = global.AstraState.getState();
        const emp = (state.employees || []).find((x) => x.id === empId);
        const acc = (state.accounts || []).find((a) => a.id === empId);
        if (!emp) return;

        if (nextStage === 'Finalized') {
          emp.offboardingStage = 'Post Clearance';
          emp.status = 'Offboarded';
          if (acc) acc.offboarded = true;
          (emp.offboardingChecklist || []).forEach((c) => {
            c.done = true;
          });
          global.AstraState.persistState({
            snapshotLabel: `Finalized exit for ${emp.loginId}`,
            auditAction: 'EXIT_FINALIZED',
            auditDetail: `Finalized off-boarding & revoked account for ${emp.name} (${emp.loginId})`
          });
          if (showToastFn) showToastFn(`Finalized exit & revoked access for ${emp.name}.`, 'success');
        } else {
          emp.offboardingStage = nextStage;
          global.AstraState.persistState({
            snapshotLabel: `Moved ${emp.loginId} to ${nextStage}`,
            auditAction: 'EXIT_STAGE_MOVED',
            auditDetail: `${emp.name} moved to ${nextStage}`
          });
          if (showToastFn) showToastFn(`${emp.name} moved to ${nextStage}.`, 'info');
        }
        if (renderFn) renderFn();
      });
    });

    document.querySelectorAll('[data-edit-emp-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingEmployeeId = btn.getAttribute('data-edit-emp-id');
        if (renderFn) renderFn();
      });
    });

    const cancelEditBtn = document.getElementById('astra-cancel-edit-emp');
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', () => {
        editingEmployeeId = null;
        if (renderFn) renderFn();
      });
    }

    const editEmpForm = document.getElementById('astra-edit-emp-form');
    if (editEmpForm) {
      editEmpForm.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (!canEditUserProfiles()) return;
        const state = global.AstraState.getState();
        const fd = new FormData(editEmpForm);
        const targetId = fd.get('id');
        const emp = (state.employees || []).find((x) => x.id === targetId);
        const acc = (state.accounts || []).find((a) => a.id === targetId);
        if (!emp || !acc) return;

        const nextLoginId = String(fd.get('loginId') || emp.loginId).trim();
        const duplicate = (state.accounts || []).some(
          (a) => a.id !== targetId && a.loginId.toLowerCase() === nextLoginId.toLowerCase()
        );
        if (duplicate) {
          if (showToastFn) showToastFn('That Login ID is already used by another employee.', 'error');
          return;
        }

        emp.name = formatFirstLastName(fd.get('name') || emp.name);
        emp.loginId = nextLoginId;
        emp.employeeCode = String(fd.get('employeeCode') || '').trim();
        emp.department = String(fd.get('department') || '').trim();
        emp.designation = String(fd.get('designation') || '').trim();
        emp.hierarchyLevel = String(fd.get('hierarchyLevel') || 'Employee').trim();
        emp.reportingManager = formatFirstLastName(fd.get('reportingManager') || '');
        emp.status = String(fd.get('status') || 'Active').trim();
        emp.shiftStart = String(fd.get('shiftStart') || '09:00');
        emp.shiftEnd = String(fd.get('shiftEnd') || '18:30');
        emp.doj = String(fd.get('doj') || emp.doj);
        emp.email = String(fd.get('email') || '').trim();

        acc.loginId = nextLoginId;
        acc.role = String(fd.get('role') || acc.role);
        acc.hierarchyLevel = emp.hierarchyLevel;
        acc.offboarded = emp.status === 'Offboarded';

        const newPwd = String(fd.get('newPassword') || '').trim();
        if (newPwd) {
          const hashed = await global.AstraState.hashPasswordWithSalt(newPwd);
          acc.salt = hashed.salt;
          acc.passwordHash = hashed.hash;
        }

        if (state.session && state.session.userId === targetId) {
          state.session.loginId = acc.loginId;
          state.session.role = acc.role;
          state.session.hierarchyLevel = emp.hierarchyLevel;
        }

        global.AstraState.persistState({
          snapshotLabel: `Updated profile: ${emp.name} (${emp.loginId})`,
          auditAction: 'PROFILE_UPDATED',
          auditDetail: `Edited user profile for ${emp.name} (${emp.loginId})`
        });

        editingEmployeeId = null;
        if (showToastFn) showToastFn(`Updated profile for ${emp.name}.`, 'success');
        if (renderFn) renderFn();
      });
    }

    const loadValadBtn = document.getElementById('astra-load-valad-70');
    if (loadValadBtn) {
      loadValadBtn.addEventListener('click', async () => {
        const added = await importValadPresetRoster({ render: renderFn });
        if (showToastFn) {
          showToastFn(`Synced ${added} Valad employee(s).`, 'success');
        }
      });
    }

    const importPasteBtn = document.getElementById('astra-import-pasted-roster');
    if (importPasteBtn) {
      importPasteBtn.addEventListener('click', async () => {
        const ta = document.getElementById('astra-roster-paste-input');
        const parsed = parseDelimitedRoster(ta ? ta.value : '');
        if (!parsed.rows.length) {
          if (showToastFn) showToastFn('No roster rows found to import.', 'error');
          return;
        }
        const state = global.AstraState.getState();
        const existingIds = new Set((state.accounts || []).map((a) => a.loginId));
        let count = 0;

        for (const r of parsed.rows) {
          const name = r.Name || r['Employee Name'] || Object.values(r)[0] || '';
          if (!String(name).trim()) continue;
          await createEmployeeWithAccount(
            state,
            {
              name: formatFirstLastName(name),
              employeeCode: r['Employee Code'] || r.Code || '',
              department: r.Department || r.Dept || 'Operations',
              designation: r.Designation || r.Role || 'Staff',
              hierarchyLevel: r['Hierarchy Level'] || r.Tier || 'Employee',
              reportingManager: formatFirstLastName(r['Reporting Manager'] || r.Manager || ''),
              shiftStart: r['Shift Start'] || '09:00',
              shiftEnd: r['Shift End'] || '18:30',
              doj: r.DOJ || r['Date of Joining'] || todayLocalDateStr()
            },
            'valad123',
            existingIds,
            false
          );
          count += 1;
        }

        global.AstraState.persistState({
          snapshotLabel: `Bulk imported ${count} staff`,
          auditAction: 'ROSTER_BULK_IMPORT',
          auditDetail: `Imported ${count} rows via CSV/Excel paste`
        });
        if (showToastFn) showToastFn(`Imported ${count} staff record(s).`, 'success');
        if (renderFn) renderFn();
      });
    }

    const csvFileInput = document.getElementById('astra-roster-csv-file');
    if (csvFileInput) {
      csvFileInput.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const ta = document.getElementById('astra-roster-paste-input');
          if (ta) ta.value = String(reader.result || '');
          if (showToastFn) showToastFn(`Loaded ${file.name} into importer box.`, 'info');
        };
        reader.readAsText(file);
      });
    }

    const printHandoutsBtn = document.getElementById('astra-print-handouts');
    if (printHandoutsBtn) {
      printHandoutsBtn.addEventListener('click', () => {
        if (typeof global.print === 'function') global.print();
      });
    }

    document.querySelectorAll('[data-cred-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const empId = btn.getAttribute('data-emp-id');
        const action = btn.getAttribute('data-cred-action');
        const state = global.AstraState.getState();
        const acc = (state.accounts || []).find((a) => a.id === empId);
        if (!acc) return;

        if (action === 'reset') {
          const hashed = await global.AstraState.hashPasswordWithSalt('valad123');
          acc.salt = hashed.salt;
          acc.passwordHash = hashed.hash;
          acc.forcePasswordChange = true;
          global.AstraState.persistState({
            snapshotLabel: `Reset password for ${acc.loginId}`,
            auditAction: 'PASSWORD_RESET',
            auditDetail: `Reset password for ${acc.loginId} to valad123`
          });
          if (showToastFn) showToastFn(`Password reset for ${acc.loginId} (valad123).`, 'success');
        } else if (action === 'lock') {
          acc.locked = !acc.locked;
          global.AstraState.persistState({
            snapshotLabel: `${acc.locked ? 'Locked' : 'Unlocked'} ${acc.loginId}`,
            auditAction: 'ACCOUNT_LOCK_TOGGLE',
            auditDetail: `${acc.loginId} locked=${acc.locked}`
          });
          if (showToastFn) showToastFn(`${acc.loginId} is now ${acc.locked ? 'locked' : 'unlocked'}.`, 'info');
        } else if (action === 'offboard') {
          acc.offboarded = !acc.offboarded;
          const emp = (state.employees || []).find((x) => x.id === empId);
          if (emp) emp.status = acc.offboarded ? 'Offboarded' : 'Active';
          global.AstraState.persistState({
            snapshotLabel: `${acc.offboarded ? 'Offboarded' : 'Re-activated'} ${acc.loginId}`,
            auditAction: 'ACCOUNT_OFFBOARD_TOGGLE',
            auditDetail: `${acc.loginId} offboarded=${acc.offboarded}`
          });
          if (showToastFn) showToastFn(`${acc.loginId} status updated.`, 'info');
        }

        if (renderFn) renderFn();
      });
    });

    const clockInBtn = document.getElementById('astra-clock-in-btn');
    if (clockInBtn) {
      clockInBtn.addEventListener('click', () => {
        const user = global.AstraRouter.getCurrentUser();
        if (!user) return;
        const res = clockInEmployee(user.userId, 'manual-swipe');
        if (res.ok && showToastFn) {
          showToast(`Marked Present at ${res.record.clockInFormatted} (${res.record.status}).`, 'success');
        } else if (res.error && showToastFn) {
          showToast(res.error, 'info');
        }
        if (renderFn) renderFn();
      });
    }

    const clockOutBtn = document.getElementById('astra-clock-out-btn');
    if (clockOutBtn) {
      clockOutBtn.addEventListener('click', () => {
        const user = global.AstraRouter.getCurrentUser();
        if (!user) return;
        const res = clockOutEmployee(user.userId);
        if (res.ok && showToastFn) {
          showToast(`Clocked out at ${res.record.clockOutFormatted}.`, 'success');
        }
        if (renderFn) renderFn();
      });
    }

    const presenceInput = document.getElementById('astra-presence-file-input');
    if (presenceInput) {
      presenceInput.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const text = String(reader.result || '').trim();
          let records = [];
          try {
            const json = JSON.parse(text);
            records = Array.isArray(json) ? json : (json.records || []);
          } catch (_) {
            const parsed = parseDelimitedRoster(text);
            records = parsed.rows.map((r) => ({
              loginId: r.loginId || r.LoginId || r['Login ID'] || r.ID || '',
              name: formatFirstLastName(r.name || r.Name || r.Employee || ''),
              activity: r.activity || r.status || r.State || 'Present',
              timestamp: r.timestamp || r.firstSeen || r.time || new Date().toISOString(),
              source: 'lan-9am-unlock'
            }));
          }
          const user = global.AstraRouter.getCurrentUser();
          const out = applyLanPresenceBatch(records, (user && user.loginId) || 'HR');
          if (showToastFn) {
            showToast(`LAN Presence synced: ${out.markedCount} marked Present (${out.updatedActivityCount} status updates).`, 'success');
          }
          if (renderFn) renderFn();
        };
        reader.readAsText(file);
      });
    }

    const leaveForm = document.getElementById('astra-leave-submit-form');
    if (leaveForm) {
      leaveForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const state = global.AstraState.getState();
        const user = global.AstraRouter.getCurrentUser(state);
        if (!user) return;
        const fd = new FormData(leaveForm);
        const rec = {
          id: 'lv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          employeeId: user.userId,
          loginId: user.loginId,
          employeeName: formatFirstLastName((user.employee && user.employee.name) || user.loginId),
          leaveType: fd.get('leaveType'),
          fromDate: fd.get('fromDate'),
          toDate: fd.get('toDate'),
          reason: String(fd.get('reason') || '').trim(),
          status: 'Pending',
          decidedBy: null,
          decidedAt: null,
          createdAt: new Date().toISOString()
        };
        state.leaves.push(rec);
        global.AstraState.persistState({
          snapshotLabel: `Leave requested by ${rec.loginId}`,
          auditAction: 'LEAVE_REQUESTED',
          auditDetail: `${rec.employeeName} requested ${rec.leaveType} (${rec.fromDate} to ${rec.toDate})`
        });
        if (showToastFn) showToast('Leave request submitted.', 'success');
        if (renderFn) renderFn();
      });
    }

    document.querySelectorAll('[data-leave-id][data-leave-decision]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!global.AstraRouter.canApproveLeave()) return;
        const leaveId = btn.getAttribute('data-leave-id');
        const decision = btn.getAttribute('data-leave-decision');
        const state = global.AstraState.getState();
        const actor = global.AstraRouter.getCurrentUser(state);
        const lv = (state.leaves || []).find((x) => x.id === leaveId);
        if (!lv || lv.status !== 'Pending') return;
        lv.status = decision;
        lv.decidedBy = (actor && actor.loginId) || 'HR/Manager';
        lv.decidedAt = new Date().toISOString();
        global.AstraState.persistState({
          snapshotLabel: `Leave ${decision} for ${lv.loginId}`,
          auditAction: 'LEAVE_DECISION',
          auditDetail: `${lv.loginId} leave ${lv.id} marked ${decision} by ${lv.decidedBy}`
        });
        if (showToastFn) showToast(`Leave ${decision.toLowerCase()} for ${lv.employeeName}.`, 'success');
        if (renderFn) renderFn();
      });
    });

    const susanOutlookForm = document.getElementById('astra-susan-outlook-form');
    if (susanOutlookForm) {
      susanOutlookForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (!global.AstraRouter.isSusan || !global.AstraRouter.isSusan()) {
          if (showToastFn) showToastFn('Only Susan Pereira can connect Outlook notifications.', 'error');
          return;
        }
        const state = global.AstraState.getState();
        const fd = new FormData(susanOutlookForm);
        const email = String(fd.get('outlookEmail') || '').trim();
        state.susanOutlook = Object.assign(
          { connected: true, email, notifyOnSubmission: true, notifyOnApproval: true, outboxLog: [] },
          state.susanOutlook || {},
          { connected: true, email }
        );
        global.AstraState.persistState({
          snapshotLabel: `Connected Susan Outlook (${email})`,
          auditAction: 'SUSAN_OUTLOOK_CONNECTED',
          auditDetail: `Susan Pereira connected Outlook inbox: ${email}`
        });
        if (showToastFn) showToastFn(`Connected Susan's Outlook (${email}).`, 'success');
        if (renderFn) renderFn();
      });
    }

    const resignForm = document.getElementById('astra-resignation-submit-form');
    if (resignForm) {
      resignForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const state = global.AstraState.getState();
        const user = global.AstraRouter.getCurrentUser(state);
        if (!user) return;
        const fd = new FormData(resignForm);
        const empName = formatFirstLastName((user.employee && user.employee.name) || user.loginId);
        const rec = {
          id: 'res_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          employeeId: user.userId,
          loginId: user.loginId,
          employeeName: empName,
          resignationType: String(fd.get('resignationType') || 'Serving the Whole Notice Period'),
          requestedLwd: String(fd.get('requestedLwd') || todayLocalDateStr()),
          reason: String(fd.get('reason') || '').trim(),
          status: 'Pending',
          decidedBy: null,
          decidedAt: null,
          createdAt: new Date().toISOString()
        };
        state.resignations = Array.isArray(state.resignations) ? state.resignations : [];
        state.resignations.push(rec);

        const mail = queueSusanOutlookNotification(
          state,
          `[VITS Astra HRMS] Resignation Request: ${empName} (${rec.resignationType})`,
          `${empName} (${user.loginId}) submitted a "${rec.resignationType}" resignation with requested LWD ${rec.requestedLwd}. Reason: ${rec.reason}`
        );

        global.AstraState.persistState({
          snapshotLabel: `Resignation submitted by ${user.loginId}`,
          auditAction: 'RESIGNATION_SUBMITTED',
          auditDetail: `${empName} submitted ${rec.resignationType} (LWD: ${rec.requestedLwd})`
        });

        if (showToastFn) {
          showToast(
            mail
              ? `Resignation submitted & sent to Susan's Outlook (${mail.to}).`
              : 'Resignation submitted for Susan Pereira approval.',
            'success'
          );
        }
        if (renderFn) renderFn();
      });
    }

    document.querySelectorAll('[data-resign-id][data-resign-decision]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!global.AstraRouter.isSusan || !global.AstraRouter.isSusan()) {
          if (showToastFn) showToastFn('Only Susan Pereira (Sus.Pe) can approve or reject resignations.', 'error');
          return;
        }
        const resId = btn.getAttribute('data-resign-id');
        const decision = btn.getAttribute('data-resign-decision');
        const state = global.AstraState.getState();
        const item = (state.resignations || []).find((x) => x.id === resId);
        if (!item || item.status !== 'Pending') return;

        item.status = decision;
        item.decidedBy = 'Susan Pereira (Sus.Pe)';
        item.decidedAt = new Date().toISOString();

        const emp = (state.employees || []).find((x) => x.id === item.employeeId);
        if (decision === 'Approved') {
          if (emp) {
            emp.lwd = item.requestedLwd;
            emp.exitType = item.resignationType;
            if (item.resignationType === 'On Spot') {
              emp.status = 'Offboarded';
              emp.offboardingStage = 'Post Clearance';
              const acc = (state.accounts || []).find((a) => a.id === emp.id);
              if (acc) acc.offboarded = true;
            } else {
              emp.offboardingStage = 'Clearance';
            }
          }
        }

        queueSusanOutlookNotification(
          state,
          `[VITS Astra HRMS] Resignation ${decision}: ${item.employeeName}`,
          `You marked ${item.employeeName}'s (${item.resignationType}) resignation as ${decision} (LWD: ${item.requestedLwd}).`
        );

        global.AstraState.persistState({
          snapshotLabel: `Resignation ${decision} by Susan: ${item.loginId}`,
          auditAction: 'RESIGNATION_DECISION',
          auditDetail: `Susan Pereira marked ${item.employeeName} (${item.resignationType}) resignation as ${decision}`
        });

        if (showToastFn) showToast(`Resignation ${decision.toLowerCase()} by Susan Pereira.`, 'success');
        if (renderFn) renderFn();
      });
    });
  }

  global.AstraHrCore = {
    VALAD_ROSTER_PRESET,
    RESIGNATION_TYPES,
    formatFirstLastName,
    getInitials,
    getUpcomingHolidays,
    setDirectorySubTab,
    getDirectorySubTab,
    canEditUserProfiles,
    canRemoveEmployees,
    generateLoginIdFromName,
    todayLocalDateStr,
    formatTimeAmPm,
    evaluateArrivalStatus,
    createEmployeeWithAccount,
    ensureValadRosterBootstrapped,
    importValadPresetRoster,
    removeEmployeeFromSystem,
    applyLanPresenceBatch,
    changeUserPassword,
    clockInEmployee,
    loginUser,
    clockOutEmployee,
    signOutUser,
    parseDelimitedRoster,
    renderLoginView,
    renderDirectoryAndImportView,
    renderCredentialsView,
    renderAttendanceView,
    renderLeaveTrackerView,
    renderResignationsView,
    renderTeamView,
    bindHrCoreEvents
  };
})(window);
