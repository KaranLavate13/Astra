(function (global) {
  'use strict';

  const VALAD_ROSTER_PRESET = [
    { name: 'Rahul Pandit', code: 'VI001', dept: 'Management', desig: 'Executive Director', doj: '2017-04-01', level: 'Upper Level', phase: 'Employee', manager: '' },
    { name: 'Subhash More', code: 'VI005', dept: 'Accounts', desig: 'GM - Accounts and Admin', doj: '2017-04-01', level: 'Upper Level', phase: 'Employee', manager: 'Rahul Pandit' },
    { name: 'Bhagchand Tarate', code: 'VI007', dept: 'Operations - MESPAS', desig: 'GM - Operations', doj: '2017-04-01', level: 'Upper Level', phase: 'Employee', manager: 'Rahul Pandit' },
    { name: 'Pramila Poojary', code: 'VI008', dept: 'Operations - MESPAS', desig: 'Sr. Process Associate', doj: '2017-04-01', level: 'Employee', phase: 'Employee', manager: 'Bhagchand Tarate' },
    { name: 'Namrata Chaugale', code: 'VI012', dept: 'Operations', desig: 'Process Associate', doj: '2017-04-01', level: 'Employee', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Shweta Dige', code: 'VI013', dept: 'Operations', desig: 'Jr. Manager - Data Management', doj: '2017-04-01', level: 'Manager', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Darpan Bobhate', code: 'VI018', dept: 'IT - Hardware', desig: 'Manager - IT', doj: '2017-04-01', level: 'Manager', phase: 'Employee', manager: 'Subhash More' },
    { name: 'Kamlakar Mohan Mestry', code: 'VI021', dept: 'Admin', desig: 'Office Boy', doj: '2017-04-01', level: 'Employee', phase: 'Employee', manager: 'Susan Pereira' },
    { name: 'Snehal Yeram', code: 'VI042', dept: 'Operations', desig: 'Sr. Process Associate', doj: '2017-04-01', level: 'Employee', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Susan Pereira', code: 'VI079', dept: 'HR', desig: 'Office Manager', doj: '2017-06-01', level: 'Manager', phase: 'Employee', manager: 'Rahul Pandit', role: 'hr' },
    { name: 'Meenali Gadkar', code: 'VI116', dept: 'Operations', desig: 'Process Associate', doj: '2018-08-13', level: 'Employee', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Kiran Paitane', code: 'VI204', dept: 'Operations - MESPAS', desig: 'Sr. Executive - Data Entry', doj: '2021-03-08', level: 'Employee', phase: 'Employee', manager: 'Bhagchand Tarate' },
    { name: 'Bharati Nikalje', code: 'VI250', dept: 'Operations - MESPAS', desig: 'Sr. Executive - Data Entry', doj: '2022-01-27', level: 'Employee', phase: 'Employee', manager: 'Bhagchand Tarate' },
    { name: 'Ketan Pawar', code: 'VI252', dept: 'Accounts & Admin', desig: 'Sr. Executive - Accounts', doj: '2022-02-01', level: 'Employee', phase: 'Employee', manager: 'Subhash More' },
    { name: 'Pooja Sail', code: 'VI259', dept: 'Operations', desig: 'Sr. Process Associate', doj: '2022-02-21', level: 'Employee', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Syed Javeed', code: 'VI263', dept: 'Operations', desig: 'GM - Sales & Operations', doj: '2022-04-05', level: 'Upper Level', phase: 'Employee', manager: 'Rahul Pandit' },
    { name: 'Bhumi Rane', code: 'VI276', dept: 'Operations', desig: 'Process Associate', doj: '2022-08-01', level: 'Employee', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Sachin .S. Palande', code: 'VI288', dept: 'Operations', desig: 'Process Associate', doj: '2022-09-18', level: 'Employee', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Aarohi Patade', code: 'VI286', dept: 'Operations', desig: 'Sr. Process Associate', doj: '2022-09-12', level: 'Employee', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Poonam Kedari', code: 'VI294', dept: 'Accounts & Admin', desig: 'Executive - Accounts & Admin', doj: '2022-11-01', level: 'Employee', phase: 'Employee', manager: 'Subhash More' },
    { name: 'Vimal Salvi', code: 'VI293', dept: 'Operations', desig: 'Process Associate', doj: '2022-11-17', level: 'Employee', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Akshay Krishnan', code: 'VI318', dept: 'Business Development', desig: 'Assistant General Manager - BD', doj: '2023-03-06', level: 'Manager', phase: 'Employee', manager: 'Rahul Pandit' },
    { name: 'Krunal Bhosle', code: 'VI324', dept: 'Operations', desig: 'Assistant General Manager', doj: '2023-05-08', level: 'Manager', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Laxman Mane', code: 'VI328', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2023-08-02', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Tushar Shiposkar', code: 'VI337', dept: 'Operations - MESPAS', desig: 'Executive - Data Entry', doj: '2023-10-03', level: 'Employee', phase: 'Employee', manager: 'Bhagchand Tarate' },
    { name: 'Anil Bedi', code: 'VI357', dept: 'Admin', desig: 'Office Boy', doj: '2024-04-03', level: 'Employee', phase: 'Employee', manager: 'Susan Pereira' },
    { name: 'Somnath Hande', code: 'VI367', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-05-27', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Gaurav Mane', code: 'VI368', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-05-28', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Mohd. Moin Khan', code: 'VI376', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-07-01', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Lokesh Vaidya', code: 'VI377', dept: 'Operations', desig: 'Assistant Project Manager', doj: '2024-07-08', level: 'Manager', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Pratik Thakur', code: 'VI392', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-08-19', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Nayan Kadam', code: 'VI400', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-09-02', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Shailesh Ghanekar', code: 'VI408', dept: 'Admin', desig: 'Driver', doj: '2024-10-01', level: 'Employee', phase: 'Employee', manager: 'Susan Pereira' },
    { name: 'Gavin Peterson', code: 'VI410', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2024-10-07', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Nithin Dsouza', code: 'VI420', dept: 'Operations', desig: 'Deputy General Manager', doj: '2025-01-02', level: 'Manager', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Aniket Singh', code: 'VI421', dept: 'Business Development', desig: 'Sr. Executive - BD', doj: '2025-01-13', level: 'Employee', phase: 'Employee', manager: 'Akshay Krishnan' },
    { name: 'Sarvesh Gaikwad', code: 'VI429', dept: 'Operations', desig: 'Project Engineer', doj: '2025-03-03', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Atik Ansari', code: 'VI433', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2025-03-10', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Sapan Biswal', code: 'VI444', dept: 'Business Development', desig: 'Asst. Manager - BD', doj: '2025-07-01', level: 'Manager', phase: 'Employee', manager: 'Akshay Krishnan' },
    { name: 'Ankit Sharma', code: 'VI450', dept: 'IT - Hardware', desig: 'Executive - IT', doj: '2025-08-04', level: 'Employee', phase: 'Employee', manager: 'Darpan Bobhate' },
    { name: 'Manish Bhandare', code: 'VI451', dept: 'Operations', desig: 'Project Engineer', doj: '2025-08-04', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Rohan Sakat', code: 'VI453', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2025-08-11', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Gauri Bhosle', code: 'VI454', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2025-08-13', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Cdr. Bipin Savant', code: 'VI456', dept: 'Operations', desig: 'Asst. Vice President - Ops.', doj: '2025-09-01', level: 'Upper Level', phase: 'Employee', manager: 'Rahul Pandit' },
    { name: 'Priyanka Chavan', code: 'VI459', dept: 'Operations', desig: 'Sr. Executive - Data Entry', doj: '2025-09-01', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Manisha Patil', code: 'VI462', dept: 'Operations', desig: 'Process Associate', doj: '2025-09-15', level: 'Employee', phase: 'Employee', manager: 'Syed Javeed' },
    { name: 'Shubham Khandelwal', code: 'VI464', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2025-10-07', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Gayatri Santosh Nayak', code: 'VI467', dept: 'Operations', desig: 'Front Office Cum Data Entry Executive', doj: '2025-11-03', level: 'Employee', phase: 'Employee', manager: 'Susan Pereira' },
    { name: 'Vishal Prajapati', code: 'VI469', dept: 'Operations', desig: 'Project Engineer', doj: '2025-12-02', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Samyak Sonavane', code: 'VI474', dept: 'Business Development', desig: 'Jr. Executive - BD', doj: '2026-04-01', level: 'Employee', phase: 'Employee', manager: 'Akshay Krishnan' },
    { name: 'Deven More', code: 'VI475', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-04-06', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Snehal Sawant', code: 'VI476', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-04-06', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Gulbar Mohd, Zaki Gafoor', code: 'VI479', dept: 'Operations', desig: 'Project Engineer', doj: '2026-06-01', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Suraj Pujari', code: 'VI482', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-06-15', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Sarvesh Rasam', code: 'VI483', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-06-17', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Jayesh Fulpagare', code: 'VI486', dept: 'Operations', desig: 'Project Engineer', doj: '2026-08-19', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Anuj Shirdhankar', code: 'VI489', dept: 'Operations', desig: 'Project Engineer', doj: '2026-09-08', level: 'Employee', phase: 'Employee', manager: 'Krunal Bhosle' },
    { name: 'Chandrika Sharma', code: 'VI490', dept: 'Business Development', desig: 'Executive - BD', doj: '2026-10-05', level: 'Employee', phase: 'Employee', manager: 'Akshay Krishnan' },
    { name: 'Viraj Shigawan', code: 'VI491', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-05', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Deepti Gharat', code: 'VI492', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-05', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Pratidnya Tambe', code: 'VI493', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-05', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Bhumi Mishra', code: 'VI494', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-07', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Megha Chopdekar', code: 'VI495', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-07', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Prashant Zunzarrao', code: 'VI496', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-10-07', level: 'Employee', phase: 'Employee', manager: 'Shweta Dige' },
    { name: 'Pranav Jambhale', code: '', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-11-04', level: 'Employee', phase: 'Probation', manager: 'Shweta Dige' },
    { name: 'Vishwas Chavan', code: '', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-11-11', level: 'Employee', phase: 'Probation', manager: 'Shweta Dige' },
    { name: 'Sachin Sonde', code: '', dept: 'Operations', desig: 'Executive - Data Entry', doj: '2026-11-11', level: 'Employee', phase: 'Probation', manager: 'Shweta Dige' },
    { name: 'Don Raju', code: '', dept: 'Operations', desig: 'Sr. Project Engineer', doj: '2026-11-12', level: 'Employee', phase: 'Probation', manager: 'Krunal Bhosle' },
    { name: 'Karan Lavate', code: '', dept: 'Operations', desig: 'Data Analyst', doj: '2026-11-23', level: 'Employee', phase: 'Probation', manager: 'Syed Javeed' }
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

  const RESIGNATION_TYPES = ['On Spot', 'Early Release from Notice Period', 'Serving the Whole Notice Period'];
  const EMPLOYEE_PHASES = ['Selected', 'Onboarding', 'Probation', 'Employee'];
  const WORKING_DAYS_PER_MONTH = 22;

  let editingEmployeeId = null;
  let directorySearchQuery = '';
  let directorySubTab = 'main';
  let addEmployeeModalOpen = false;
  let offboardPopupDraft = null;

  const isSusanPerson = (name, loginId) =>
    cleanPersonName(name).toLowerCase().includes('susan') || String(loginId || '').toLowerCase() === 'sus.pe';
  const isSusanActor = (s) => Boolean(global.AstraRouter && global.AstraRouter.isSusan && global.AstraRouter.isSusan(s || global.AstraState.getState()));
  const capFirst = (str) => (str ? String(str).toLowerCase().replace(/^./, (c) => c.toUpperCase()) : '');
  const uid = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const toIsoDateLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const todayLocalDateStr = () => toIsoDateLocal(new Date());
  const formatTimeAmPm = (d) => (d instanceof Date ? d : new Date(d)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

  function cleanPersonName(rawName) {
    return String(rawName || '')
      .replace(/\s+/g, ' ')
      .replace(/\s+(?:[-–—]\s*)?(?:w\.?\s*f\.?\s*h\.?|w\.?\s*e\.?\s*f\.?|wef)\b.*$/i, '')
      .replace(/\s+[-–—]\s+.*$/, '')
      .replace(/\s*[-–—]+$/, '')
      .replace(/\s*\([^)]*\)\s*$/, '')
      .trim();
  }

  function normalizePhase(rawPhase) {
    const p = String(rawPhase || '').trim().toLowerCase();
    if (['selected', 'onboarding', 'probation'].includes(p)) return capFirst(p);
    return 'Employee';
  }

  function normalizeIsoDateString(raw) {
    const s = String(raw || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      const dt = new Date(`${s}T09:00:00`);
      return Number.isFinite(dt.getTime()) ? toIsoDateLocal(dt) : null;
    }
    const dm = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (dm) {
      const iso = `${dm[3]}-${dm[2].padStart(2, '0')}-${dm[1].padStart(2, '0')}`;
      const dt = new Date(`${iso}T09:00:00`);
      return Number.isFinite(dt.getTime()) ? toIsoDateLocal(dt) : null;
    }
    return null;
  }

  function getAllHolidays(state) {
    const s = state || (global.AstraState && typeof global.AstraState.getState === 'function' ? global.AstraState.getState() : null);
    const custom = s && Array.isArray(s.customHolidays) ? s.customHolidays : [];
    const byDate = new Map();
    HOLIDAYS_CALENDAR.forEach((h) => byDate.set(h.date, { ...h }));
    custom.forEach((h) => {
      if (h && h.date) byDate.set(h.date, { ...h });
    });
    return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  }

  function parseHolidayFileContent(rawText) {
    const txt = String(rawText || '').trim();
    if (!txt) return [];
    const entries = [];
    try {
      const parsed = JSON.parse(txt);
      const list = Array.isArray(parsed) ? parsed : (parsed.holidays || []);
      for (const item of list) {
        const iso = normalizeIsoDateString(item && (item.date || item.Date || item));
        if (iso) {
          entries.push({
            date: iso,
            name: String((item && (item.name || item.Name || item.holiday)) || 'Company Holiday').trim(),
            optional: Boolean(item && item.optional)
          });
        }
      }
      if (entries.length) return entries;
    } catch (_) {}

    const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const parts = line.split(/[\t,;]+/).map((p) => p.trim());
      let iso = null;
      let name = '';
      for (const p of parts) {
        const found = normalizeIsoDateString(p);
        if (found && !iso) iso = found;
        else if (p && !/^(date|holiday|name|day|optional)$/i.test(p)) name = name || p;
      }
      if (!iso) {
        const match = line.match(/\b(\d{4}-\d{2}-\d{2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})\b/);
        if (match) iso = normalizeIsoDateString(match[1]);
      }
      if (iso) entries.push({ date: iso, name: name || 'Company Holiday', optional: /\boptional\b/i.test(line) });
    }
    return entries;
  }

  function addHolidaysFromFileContent(rawText, state) {
    const s = state || global.AstraState.getState();
    if (!isSusanActor(s)) return { ok: false, error: 'Only Susan Pereira can upload holiday dates.' };
    const parsed = parseHolidayFileContent(rawText);
    if (!parsed.length) return { ok: false, error: 'No valid dates found in file. Use YYYY-MM-DD or DD-MM-YYYY.' };

    s.customHolidays = Array.isArray(s.customHolidays) ? s.customHolidays : [];
    const map = new Map(s.customHolidays.map((h) => [h.date, h]));
    let added = 0;

    for (const h of parsed) {
      const dt = new Date(`${h.date}T09:00:00`);
      const label = dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      const day = dt.toLocaleDateString('en-US', { weekday: 'long' });
      if (!map.has(h.date)) added += 1;
      map.set(h.date, { date: h.date, label, day, name: h.name, optional: Boolean(h.optional), uploadedBySusan: true });
    }

    s.customHolidays = Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
    global.AstraState.persistState({
      snapshotLabel: `Susan uploaded ${parsed.length} holiday date(s)`,
      auditAction: 'HOLIDAYS_FILE_UPLOADED',
      auditDetail: `Susan Pereira added ${added} new holiday date(s) (${parsed.length} parsed)`
    });
    return { ok: true, added, totalParsed: parsed.length };
  }

  function isWeekoffOrHoliday(dateObj, workweekStr, holidaysList) {
    const dow = dateObj.getDay();
    const ww = String(workweekStr || 'Mon - Sat').toLowerCase();
    if (dow === 0 || (dow === 6 && !ww.includes('sat'))) return true;
    const iso = toIsoDateLocal(dateObj);
    return (holidaysList || getAllHolidays()).some((h) => h.date === iso);
  }

  function addWorkingDaysExcludingWeekoffsAndHolidays(startDateStr, workingDaysCount, workweekStr, holidaysList) {
    const base = startDateStr ? new Date(`${startDateStr}T09:00:00`) : new Date();
    const cursor = Number.isFinite(base.getTime()) ? base : new Date();
    const needed = Math.max(0, Number(workingDaysCount) || 0);
    let counted = 0;
    let guard = 0;
    while (counted < needed && guard < 730) {
      cursor.setDate(cursor.getDate() + 1);
      guard += 1;
      if (!isWeekoffOrHoliday(cursor, workweekStr, holidaysList)) counted += 1;
    }
    return toIsoDateLocal(cursor);
  }

  function computeNoticePeriodDetails(emp, resignationType, startDateStr, state) {
    const s = state || global.AstraState.getState();
    const phase = normalizePhase(emp && emp.phase);
    const rType = String(resignationType || 'Serving the Whole Notice Period');
    const startIso = startDateStr || todayLocalDateStr();
    const workweek = (s && s.org && s.org.workweek) || 'Mon - Sat';
    const holidaysList = getAllHolidays(s);

    if (rType === 'On Spot') {
      return { phase, months: 0, workingDays: 0, summary: 'Immediate (On Spot)', lastWorkingDay: startIso };
    }
    const baseMonths = phase === 'Probation' ? 2 : 3;
    const months = rType === 'Early Release from Notice Period' ? Math.max(1, baseMonths - 1) : baseMonths;
    const workingDays = months * WORKING_DAYS_PER_MONTH;
    return {
      phase,
      months,
      workingDays,
      summary: `${months} ${months === 1 ? 'Month' : 'Months'} (${workingDays} working days @ 22/mo, excl. weekoffs & holidays)`,
      lastWorkingDay: addWorkingDaysExcludingWeekoffsAndHolidays(startIso, workingDays, workweek, holidaysList)
    };
  }

  function reconcileRosterState(state) {
    if (!state || typeof state !== 'object') return false;
    let changed = false;
    const removedIds = new Set();

    if (Array.isArray(state.employees)) {
      const beforeLen = state.employees.length;
      state.employees = state.employees.filter((emp) => {
        if (!emp) return false;
        const cleaned = cleanPersonName(emp.name);
        if (cleaned !== emp.name) { emp.name = cleaned; changed = true; }

        if (isSusanPerson(cleaned, emp.loginId)) {
          if (emp.department !== 'HR') { emp.department = 'HR'; changed = true; }
          if (cleanPersonName(emp.reportingManager) !== 'Rahul Pandit') { emp.reportingManager = 'Rahul Pandit'; changed = true; }
        } else if (['hr', 'hr / admin'].includes(String(emp.department || '').trim().toLowerCase())) {
          emp.department = 'Admin';
          changed = true;
        }

        const cleanedMgr = cleanPersonName(emp.reportingManager);
        if (cleanedMgr !== (emp.reportingManager || '')) { emp.reportingManager = cleanedMgr; changed = true; }
        const nPhase = normalizePhase(emp.phase);
        if (emp.phase !== nPhase) { emp.phase = nPhase; changed = true; }
        if (cleaned.toLowerCase() === 'karen lobo' || String(emp.loginId || '').toLowerCase() === 'kar.lo2') {
          removedIds.add(emp.id);
          return false;
        }
        if (cleaned.toLowerCase() === 'ketan pawar' && emp.status === 'Offboarded') {
          emp.status = 'Active'; emp.offboardingStage = null; emp.exitType = ''; emp.lwd = '';
          changed = true;
        }
        return true;
      });
      if (state.employees.length !== beforeLen) changed = true;
    }

    if (Array.isArray(state.accounts)) {
      const beforeAcc = state.accounts.length;
      state.accounts = state.accounts.filter((a) => !removedIds.has(a.id) && String(a.loginId || '').toLowerCase() !== 'kar.lo2');
      if (state.accounts.length !== beforeAcc) changed = true;
      state.accounts.forEach((acc) => {
        const linked = (state.employees || []).find((e) => e.id === acc.id);
        if (linked && cleanPersonName(linked.name).toLowerCase() === 'ketan pawar' && acc.offboarded) {
          acc.offboarded = false; acc.locked = false; changed = true;
        }
      });
    }

    ['attendance', 'leaves', 'resignations', 'counseling', 'tickets'].forEach((col) => {
      if (!Array.isArray(state[col])) return;
      state[col].forEach((item) => {
        if (item && typeof item.employeeName === 'string') {
          const c = cleanPersonName(item.employeeName);
          if (c !== item.employeeName) { item.employeeName = c; changed = true; }
        }
      });
    });

    return changed;
  }

  function getInitials(fullName) {
    const parts = cleanPersonName(fullName).split(/\s+/).map((p) => p.replace(/[^A-Za-z]/g, '')).filter(Boolean);
    if (!parts.length) return 'U';
    return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getUpcomingHolidays(state) {
    const today = todayLocalDateStr();
    const all = getAllHolidays(state);
    const upcoming = all.filter((h) => h.date >= today);
    return (upcoming.length ? upcoming : all).slice(0, 6);
  }

  function setDirectorySubTab(tab) {
    directorySubTab = ['main', 'org', 'offboarding', 'import'].includes(tab) ? tab : 'main';
  }

  const getDirectorySubTab = () => directorySubTab;

  function generateLoginIdFromName(fullName, existingIds) {
    const parts = cleanPersonName(fullName).split(/[\s,]+/).map((t) => t.replace(/[^A-Za-z]/g, '')).filter(Boolean);
    const first = parts[0] || 'Usr';
    const last = parts.length > 1 ? parts[parts.length - 1] : first;
    const baseId = `${capFirst(first.slice(0, 3))}.${capFirst(last.slice(0, 2))}`;
    if (!existingIds || !existingIds.has(baseId)) return baseId;
    let n = 2;
    while (existingIds.has(`${baseId}${n}`)) n += 1;
    return `${baseId}${n}`;
  }

  function parseShiftMinutes(hhmm) {
    const m = String(hhmm || '09:00').match(/^(\d{1,2}):(\d{2})$/);
    return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : 9 * 60;
  }

  function evaluateArrivalStatus(shiftStartStr, graceMinutes, nowDate) {
    const d = nowDate || new Date();
    const nowMins = d.getHours() * 60 + d.getMinutes();
    return nowMins > parseShiftMinutes(shiftStartStr || '09:00') + (parseInt(graceMinutes, 10) || 0) ? 'Late' : 'On Time';
  }

  function hasManagerOrHrPrivilege(state) {
    const s = state || global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(s);
    if (!user) return false;
    if (global.AstraRouter.isHr(s)) return true;
    const lvl = String(user.hierarchyLevel || '').trim().toLowerCase();
    return lvl === 'manager' || lvl === 'upper level' || lvl === 'upper_level';
  }

  function canEditEmployeeRecord(emp, state) {
    const s = state || global.AstraState.getState();
    if (!global.AstraRouter.getCurrentUser(s)) return false;
    if (emp && (emp.createdBySusan || ['Selected', 'Onboarding', 'Probation'].includes(emp.phase))) {
      return isSusanActor(s);
    }
    return hasManagerOrHrPrivilege(s);
  }

  const canEditUserProfiles = (state) => hasManagerOrHrPrivilege(state);
  const canRemoveEmployees = (state) => hasManagerOrHrPrivilege(state) || isSusanActor(state);

  function undoOffboardingAction(employeeId, state) {
    const s = state || global.AstraState.getState();
    if (!isSusanActor(s) && !global.AstraRouter.isHr(s)) {
      return { ok: false, error: 'Only Susan Pereira / HR can undo offboarding actions.' };
    }
    const emp = (s.employees || []).find((x) => x.id === employeeId);
    if (!emp) return { ok: false, error: 'Employee not found.' };

    const prev = emp._prevOffboardState || { status: 'Active', offboardingStage: null, exitType: '', lwd: '', accountOffboarded: false, accountLocked: false };
    emp.status = prev.status || 'Active';
    emp.offboardingStage = prev.offboardingStage || null;
    emp.exitType = prev.exitType || '';
    emp.lwd = prev.lwd || '';
    delete emp._prevOffboardState;

    const acc = (s.accounts || []).find((a) => a.id === employeeId);
    if (acc) { acc.offboarded = Boolean(prev.accountOffboarded); acc.locked = Boolean(prev.accountLocked); }

    (s.resignations || []).forEach((r) => {
      if (r.employeeId === employeeId && r.status === 'Approved') {
        r.status = 'Pending'; r.decidedBy = null; r.decidedAt = null;
      }
    });

    global.AstraState.persistState({
      snapshotLabel: `Cancelled/Undid offboarding for ${cleanPersonName(emp.name)}`,
      auditAction: 'OFFBOARDING_UNDONE',
      auditDetail: `Restored ${cleanPersonName(emp.name)} (${emp.loginId}) to ${emp.status}`
    });
    return { ok: true, employee: emp };
  }

  function commitOffboardingWithSnapshot(s, emp, exitType, lwd, finalizeImmediately) {
    if (!emp._prevOffboardState) {
      const acc = (s.accounts || []).find((a) => a.id === emp.id);
      emp._prevOffboardState = {
        status: emp.status || 'Active', offboardingStage: emp.offboardingStage || null,
        exitType: emp.exitType || '', lwd: emp.lwd || '',
        accountOffboarded: Boolean(acc && acc.offboarded), accountLocked: Boolean(acc && acc.locked)
      };
    }
    emp.exitType = exitType;
    emp.lwd = lwd;
    if (finalizeImmediately || exitType === 'On Spot') {
      emp.offboardingStage = 'Post Clearance';
      emp.status = 'Offboarded';
      const acc = (s.accounts || []).find((a) => a.id === emp.id);
      if (acc) acc.offboarded = true;
      (emp.offboardingChecklist || []).forEach((c) => { c.done = true; });
    } else if (!emp.offboardingStage) {
      emp.offboardingStage = 'Pre Clearance';
    }
  }

  async function createEmployeeWithAccount(state, entry, plainPassword, existingIds, forceChange) {
    const cleanedName = cleanPersonName(entry.name);
    const susanMember = isSusanPerson(cleanedName, entry.loginId);
    let deptVal = String(entry.department || entry.dept || 'Operations').trim() || 'Operations';
    if (!susanMember && deptVal.toLowerCase() === 'hr') deptVal = 'Admin';
    if (susanMember) deptVal = 'HR';

    const cleanedManager = susanMember ? 'Rahul Pandit' : cleanPersonName(entry.reportingManager || entry.manager || '');
    const loginId = entry.loginId || generateLoginIdFromName(cleanedName, existingIds);
    if (existingIds) existingIds.add(loginId);

    const empId = entry.id || uid('emp');
    const hashed = await global.AstraState.hashPasswordWithSalt(plainPassword || 'valad123');
    const levelVal = String(entry.hierarchyLevel || entry.level || 'Employee').trim() || 'Employee';
    const phaseVal = normalizePhase(entry.phase);

    const employee = {
      id: empId, loginId, name: cleanedName,
      employeeCode: String(entry.employeeCode || entry.code || '').trim(),
      email: String(entry.email || '').trim(),
      phone: String(entry.phone || '').trim(),
      department: deptVal,
      designation: String(entry.designation || entry.desig || 'Staff').trim() || 'Staff',
      hierarchyLevel: levelVal, phase: phaseVal,
      createdBySusan: Boolean(entry.createdBySusan),
      reportingManager: cleanedManager,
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
        { item: 'Department & reporting manager assigned', done: Boolean(cleanedManager) },
        { item: '9:00 AM - 6:30 PM shift & LAN presence verified', done: false }
      ],
      offboardingChecklist: entry.offboardingChecklist || [
        { item: 'System/LAN access revoked', done: false },
        { item: 'Company assets & documents returned', done: false },
        { item: 'Final attendance & leave clearance completed', done: false }
      ]
    };

    const account = {
      id: empId, loginId,
      role: entry.role || (susanMember ? 'hr' : 'employee'),
      hierarchyLevel: employee.hierarchyLevel,
      salt: hashed.salt, passwordHash: hashed.hash,
      forcePasswordChange: Boolean(forceChange),
      locked: false, offboarded: false,
      createdAt: new Date().toISOString(), lastLoginAt: null
    };

    state.employees.push(employee);
    state.accounts.push(account);
    return { employee, account };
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
    state.customHolidays = Array.isArray(state.customHolidays) ? state.customHolidays : [];
    state.susanOutlook = Object.assign({ connected: false, email: '', notifyOnSubmission: true, notifyOnApproval: true, lastNotifiedAt: null, outboxLog: [] }, state.susanOutlook || {});

    if (state.meta.initialized && (state.employees || []).length > 0 && (state.accounts || []).length > 0) {
      if (reconcileRosterState(state)) global.AstraState.persistState({ snapshotLabel: 'Reconciled roster, HR & manager', skipSnapshot: true });
      return false;
    }

    const existingIds = new Set((state.accounts || []).map((a) => a.loginId));
    const existingNames = new Set((state.employees || []).map((e) => cleanPersonName(e.name).toLowerCase()));
    for (const row of VALAD_ROSTER_PRESET) {
      if (!existingNames.has(cleanPersonName(row.name).toLowerCase())) {
        await createEmployeeWithAccount(state, row, 'valad123', existingIds, false);
      }
    }
    reconcileRosterState(state);
    state.meta.initialized = true;
    state.meta.createdAt = state.meta.createdAt || new Date().toISOString();
    global.AstraState.persistState({
      snapshotLabel: `Bootstrapped ${state.employees.length} Valad Infotech employees (09:00-18:30)`,
      auditAction: 'VALAD_ROSTER_SEEDED',
      auditDetail: `Preloaded ${state.employees.length} Valad Infotech employees`
    });
    return true;
  }

  async function importValadPresetRoster(options = {}) {
    const state = global.AstraState.getState();
    reconcileRosterState(state);
    const existingIds = new Set((state.accounts || []).map((a) => a.loginId));
    const existingNames = new Set((state.employees || []).map((e) => cleanPersonName(e.name).toLowerCase()));
    let added = 0;
    for (const row of VALAD_ROSTER_PRESET) {
      if (!existingNames.has(cleanPersonName(row.name).toLowerCase())) {
        await createEmployeeWithAccount(state, row, 'valad123', existingIds, false);
        added += 1;
      }
    }
    reconcileRosterState(state);
    global.AstraState.persistState({
      snapshotLabel: `Synced ${added} Valad employees`,
      auditAction: 'ROSTER_PRESET_IMPORT',
      auditDetail: `Synced ${added} Valad employees`
    });
    if (options.render) options.render();
    return added;
  }

  function removeEmployeeFromSystem(employeeId) {
    const state = global.AstraState.getState();
    if (!canRemoveEmployees(state)) return { ok: false, error: 'Not authorized to remove employees from the system.' };
    if (state.session && state.session.userId === employeeId) return { ok: false, error: 'You cannot remove your own currently signed-in account.' };
    const idx = (state.employees || []).findIndex((x) => x.id === employeeId);
    if (idx === -1) return { ok: false, error: 'Employee not found.' };
    const [removed] = state.employees.splice(idx, 1);
    state.accounts = (state.accounts || []).filter((a) => a.id !== employeeId);
    if (editingEmployeeId === employeeId) editingEmployeeId = null;
    global.AstraState.persistState({
      snapshotLabel: `Removed employee: ${removed.name} (${removed.loginId})`,
      auditAction: 'EMPLOYEE_REMOVED',
      auditDetail: `Removed ${removed.name} [${removed.loginId}]`
    });
    return { ok: true, removed };
  }

  function queueSusanOutlookNotification(state, subject, bodyText) {
    const outlook = state.susanOutlook || {};
    if (!outlook.connected || !outlook.email) return null;
    const msg = { id: uid('mail'), to: outlook.email, recipientName: 'Susan Pereira', subject, body: bodyText, sentAt: new Date().toISOString() };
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
    if (!newPassword || String(newPassword).length < 4) return { ok: false, error: 'New password must be at least 4 characters.' };
    if (!(await global.AstraState.verifyPassword(currentPassword, acc.salt, acc.passwordHash))) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    const hashed = await global.AstraState.hashPasswordWithSalt(newPassword);
    acc.salt = hashed.salt; acc.passwordHash = hashed.hash; acc.forcePasswordChange = false;
    global.AstraState.persistState({ snapshotLabel: `Password changed for ${acc.loginId}`, auditAction: 'PASSWORD_CHANGED', auditDetail: `${acc.loginId} updated password` });
    return { ok: true };
  }

  function clockInEmployee(employeeId, source = 'manual-swipe', overrideNow = null) {
    const state = global.AstraState.getState();
    const emp = (state.employees || []).find((x) => x.id === employeeId);
    if (!emp) return { ok: false, error: 'Employee record not found.' };
    emp.name = cleanPersonName(emp.name);
    const now = overrideNow instanceof Date ? overrideNow : new Date();
    const targetDate = toIsoDateLocal(now);
    const existing = (state.attendance || []).find((a) => a.employeeId === employeeId && a.date === targetDate);
    if (existing) {
      emp.presenceState = 'Present'; emp.lastSeenAt = now.toISOString();
      return { ok: false, alreadyMarked: true, record: existing, error: `First login already locked at ${existing.clockInFormatted} (${existing.status}).` };
    }
    const status = evaluateArrivalStatus(emp.shiftStart || '09:00', (state.org && state.org.graceMinutes) ?? 15, now);
    const formatted = formatTimeAmPm(now);
    const rec = {
      id: uid('att'), employeeId: emp.id, loginId: emp.loginId, employeeName: emp.name,
      department: emp.department || 'Operations', date: targetDate,
      clockInAt: now.toISOString(), clockInFormatted: formatted,
      clockOutAt: null, clockOutFormatted: null, status, lockedClockIn: true, source
    };
    emp.presenceState = 'Present'; emp.lastSeenAt = now.toISOString();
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
      const key = cleanPersonName(item.loginId || item.employeeCode || item.name || '').toLowerCase();
      if (!key) continue;
      const emp = emps.find((x) => String(x.loginId || '').toLowerCase() === key || String(x.employeeCode || '').toLowerCase() === key || cleanPersonName(x.name || '').toLowerCase() === key);
      if (!emp) continue;
      emp.presenceState = String(item.activity || item.state || 'Present').trim();
      emp.lastSeenAt = item.timestamp || new Date().toISOString();
      updatedActivityCount += 1;
      const ts = item.timestamp ? new Date(item.timestamp) : new Date();
      if (clockInEmployee(emp.id, item.source || 'lan-9am-unlock', Number.isFinite(ts.getTime()) ? ts : new Date()).ok) {
        markedCount += 1;
      }
    }

    if (updatedActivityCount > 0) {
      global.AstraState.persistState({
        snapshotLabel: `LAN Presence sync (${markedCount} new present)`,
        auditAction: 'LAN_PRESENCE_SYNC',
        auditDetail: `Processed ${updatedActivityCount} PC presence pings (${markedCount} new marks) by ${actorLoginId}`
      });
    }
    return { markedCount, updatedActivityCount };
  }

  async function performZeroClickAutoAttendance(state, user) {
    if (!user || (state.org && state.org.autoAttendanceEnabled === false)) return { marked: false, alreadyMarked: false, toastMessage: null };
    const today = todayLocalDateStr();
    const now = new Date();
    const existing = (state.attendance || []).find((a) => a.employeeId === user.userId && a.date === today);
    if (user.employee) {
      user.employee.name = cleanPersonName(user.employee.name);
      user.employee.presenceState = 'Present';
      user.employee.lastSeenAt = now.toISOString();
    }
    if (existing) {
      return { marked: false, alreadyMarked: true, record: existing, toastMessage: `VITS Astra HRMS: First clock-in locked at ${existing.clockInFormatted || formatTimeAmPm(existing.clockInAt)}` };
    }
    const emp = user.employee || {};
    const status = evaluateArrivalStatus(emp.shiftStart || '09:00', (state.org && state.org.graceMinutes) ?? 15, now);
    const formatted = formatTimeAmPm(now);
    const rec = {
      id: uid('att'), employeeId: user.userId, loginId: user.loginId,
      employeeName: cleanPersonName(emp.name || user.loginId), department: emp.department || 'Operations',
      date: today, clockInAt: now.toISOString(), clockInFormatted: formatted,
      clockOutAt: null, clockOutFormatted: null, status, lockedClockIn: true, source: 'auto-login'
    };
    state.attendance.push(rec);
    global.AstraState.appendAuditEntry(state, 'AUTO_ATTENDANCE', `Auto clock-in for ${rec.employeeName} (${rec.loginId}) on ${today} at ${formatted} [${status}]`, user.loginId);
    return { marked: true, alreadyMarked: false, record: rec, toastMessage: `VITS Astra HRMS: Attendance marked automatically at ${formatted} (${status})` };
  }

  async function loginUser(loginId, password) {
    const state = global.AstraState.getState();
    reconcileRosterState(state);
    const cleanId = String(loginId || '').trim().toLowerCase();
    const acc = (state.accounts || []).find((a) => String(a.loginId || '').toLowerCase() === cleanId);
    if (!acc) return { ok: false, error: 'Invalid Login ID or password.' };
    if (acc.locked) return { ok: false, error: 'Account is locked. Contact HR.' };
    if (acc.offboarded) return { ok: false, error: 'Account is offboarded / inactive.' };
    if (!(await global.AstraState.verifyPassword(password, acc.salt, acc.passwordHash))) {
      return { ok: false, error: 'Invalid Login ID or password.' };
    }
    const emp = (state.employees || []).find((e) => e.id === acc.id) || null;
    acc.lastLoginAt = new Date().toISOString();
    state.session = { userId: acc.id, loginId: acc.loginId, role: acc.role, hierarchyLevel: (emp && emp.hierarchyLevel) || acc.hierarchyLevel || 'Employee', loggedInAt: new Date().toISOString() };
    const currentUser = global.AstraRouter.getCurrentUser(state);
    const attResult = await performZeroClickAutoAttendance(state, currentUser);
    global.AstraState.persistState({ snapshotLabel: `Login: ${acc.loginId}`, auditAction: 'USER_LOGIN', auditDetail: `${acc.loginId} (${acc.role}) signed in` });
    return { ok: true, user: currentUser, forcePasswordChange: Boolean(acc.forcePasswordChange), attendanceToast: attResult.toastMessage };
  }

  function clockOutEmployee(employeeId, customNote) {
    const state = global.AstraState.getState();
    const rec = (state.attendance || []).find((a) => a.employeeId === employeeId && a.date === todayLocalDateStr());
    if (!rec) return { ok: false, error: 'No clock-in found for today.' };
    const now = new Date();
    rec.clockOutAt = now.toISOString();
    rec.clockOutFormatted = formatTimeAmPm(now);
    if (customNote) rec.note = customNote;
    const emp = (state.employees || []).find((x) => x.id === employeeId);
    if (emp) { emp.presenceState = 'Clocked Out'; emp.lastSeenAt = now.toISOString(); }
    global.AstraState.persistState({ snapshotLabel: `Clock out: ${rec.loginId}`, auditAction: 'ATTENDANCE_CLOCK_OUT', auditDetail: `${cleanPersonName(rec.employeeName)} clocked out at ${rec.clockOutFormatted}` });
    return { ok: true, record: rec };
  }

  function signOutUser(options = {}) {
    const state = global.AstraState.getState();
    const user = global.AstraRouter.getCurrentUser(state);
    if (user && options.clockOutFirst) {
      const rec = (state.attendance || []).find((a) => a.employeeId === user.userId && a.date === todayLocalDateStr());
      if (rec && !rec.clockOutAt) {
        const now = new Date();
        rec.clockOutAt = now.toISOString(); rec.clockOutFormatted = formatTimeAmPm(now);
      }
    }
    if (user && user.employee && user.employee.presenceState === 'Present') user.employee.presenceState = 'Signed Out (Portal)';
    if (user) global.AstraState.appendAuditEntry(state, 'USER_LOGOUT', `${user.loginId} signed out`, user.loginId);
    state.session = { userId: null, loginId: null, role: null, hierarchyLevel: null, loggedInAt: null };
    global.AstraState.persistState({ snapshotLabel: 'Signed out', skipSnapshot: true });
  }

  function parseDelimitedRoster(rawText) {
    const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return { headers: [], rows: [] };
    const delimiter = lines[0].includes('\t') ? '\t' : ',';
    const splitRow = (line) => {
      const out = []; let cur = ''; let q = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') q = !q;
        else if (ch === delimiter && !q) { out.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      out.push(cur.trim());
      return out;
    };
    const first = splitRow(lines[0]);
    const headerKeys = ['name', 'employee', 'dept', 'department', 'designation', 'role', 'manager', 'shift', 'salary', 'code', 'phase'];
    const hasHeader = first.some((c) => headerKeys.some((k) => c.toLowerCase().includes(k)));
    const headers = hasHeader ? first.map((h, i) => h || `Column ${i + 1}`) : first.map((_, i) => `Column ${i + 1}`);
    const rows = (hasHeader ? lines.slice(1) : lines).map((line) => {
      const cells = splitRow(line);
      const obj = {};
      headers.forEach((h, i) => { obj[h] = cells[i] !== undefined ? cells[i] : ''; });
      return obj;
    });
    return { headers, rows };
  }

  function renderLoginView() {
    const state = global.AstraState.getState();
    reconcileRosterState(state);
    const e = global.AstraState.escapeHtml;
    const emps = state.employees || [];
    return `
      <div class="space-y-4">
        <form id="astra-login-form" class="space-y-4">
          <div><label class="block text-xs font-semibold mb-1">Login ID</label><input name="loginId" required autocomplete="username" placeholder="e.g. Kar.La, Sus.Pe, Rah.Pa, Sye.Ja" class="w-full px-3.5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/85 dark:bg-slate-900/80 text-sm" /></div>
          <div><label class="block text-xs font-semibold mb-1">Password</label><input type="password" name="password" required autocomplete="current-password" placeholder="Enter your password" class="w-full px-3.5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/85 dark:bg-slate-900/80 text-sm" /></div>
          <button type="submit" class="w-full px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-teal-700 hover:bg-teal-600 transition cursor-pointer">Sign In to VITS Astra HRMS</button>
        </form>
        <div class="flex items-center justify-between text-xs pt-1">
          <button type="button" id="astra-toggle-id-lookup" class="font-semibold astra-accent-text hover:underline cursor-pointer">Find my Login ID (${emps.length} Valad Staff)</button>
          <span class="astra-muted">Shift: 9:00 AM – 6:30 PM</span>
        </div>
        <div id="astra-login-id-lookup" class="hidden pt-3 border-t border-black/10 dark:border-white/10 space-y-2">
          <input id="astra-login-id-search" type="text" placeholder="Search your name to auto-fill Login ID..." class="w-full px-3 py-1.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/85 dark:bg-slate-900/80 text-xs" />
          <div id="astra-login-id-results" class="max-h-44 overflow-y-auto space-y-1 text-xs">
            ${emps.map((m) => {
              const name = cleanPersonName(m.name);
              return `<div data-lookup-row="${e(name.toLowerCase())}" class="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10">
                <span class="truncate pr-2">${e(name)} <span class="astra-muted">(${e(m.department)})</span></span>
                <button type="button" data-pick-login-id="${e(m.loginId)}" class="font-mono font-bold astra-accent-text hover:underline shrink-0 cursor-pointer">${e(m.loginId)}</button>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>`;
  }

  function renderOffboardingPopupHtml(state) {
    if (!offboardPopupDraft) return '';
    const e = global.AstraState.escapeHtml;
    const emp = (state.employees || []).find((x) => x.id === offboardPopupDraft.employeeId);
    const empName = cleanPersonName((emp && emp.name) || offboardPopupDraft.employeeName || 'Employee');
    const exitType = offboardPopupDraft.exitType || 'Voluntary';
    const preview = computeNoticePeriodDetails(emp, exitType, todayLocalDateStr(), state);
    return `
      <div id="astra-offboard-popup" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <form id="astra-offboard-popup-form" class="astra-popup-surface w-full max-w-md p-5 space-y-4 text-xs">
          <div class="flex items-start justify-between gap-2 border-b border-black/10 dark:border-white/10 pb-2.5">
            <div><h4 class="text-sm font-bold">Confirm Offboarding Action — ${e(empName)}</h4><p class="text-[11px] astra-muted">Nothing is saved until you click Save. You can Cancel or Undo anytime.</p></div>
            <button type="button" data-action="cancel-offboard-popup" class="astra-btn-ghost px-2.5 py-1 text-xs font-semibold cursor-pointer">Cancel</button>
          </div>
          <div class="p-3 rounded-xl border border-black/10 dark:border-white/10 space-y-1">
            <p class="font-semibold">Phase: <span class="astra-accent-text">${e(preview.phase)}</span> • Notice: <span>${e(preview.summary)}</span></p>
            <p class="font-bold text-amber-700 dark:text-amber-300">Last Working Day: ${e(preview.lastWorkingDay)}</p>
          </div>
          <div>
            <label class="block font-semibold mb-1">Exit / Notice Option</label>
            <select id="astra-offboard-popup-exit-type" name="exitType" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">
              ${['Voluntary', ...RESIGNATION_TYPES].map((opt) => `<option value="${e(opt)}" ${exitType === opt ? 'selected' : ''}>${e(opt === 'Voluntary' ? 'Voluntary (Notice Period)' : opt)}</option>`).join('')}
            </select>
          </div>
          <div><label class="block font-semibold mb-1">Notes (Optional)</label><input name="notes" value="${e(offboardPopupDraft.notes || '')}" placeholder="Handover or reason note..." class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div class="flex items-center justify-end gap-2 pt-2 border-t border-black/10 dark:border-white/10">
            <button type="button" data-action="cancel-offboard-popup" class="astra-btn-ghost px-3.5 py-2 text-xs font-semibold cursor-pointer">Cancel (Don't Save)</button>
            <button type="submit" class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Save</button>
          </div>
        </form>
      </div>`;
  }

  function renderOffboardingPipelineHtml(state, canEdit) {
    const e = global.AstraState.escapeHtml;
    const emps = state.employees || [];
    const canRemove = canRemoveEmployees(state);
    const canUndoExit = isSusanActor(state) || global.AstraRouter.isHr(state);

    const exiting = emps.filter((x) => x.offboardingStage || x.status === 'Offboarded' || Boolean(x._prevOffboardState));
    const stages = {
      'Pre Clearance': { items: exiting.filter((x) => (x.offboardingStage || 'Pre Clearance') === 'Pre Clearance' && x.status !== 'Offboarded'), nextLabel: 'Initiate Clearance', nextVal: 'Clearance' },
      Clearance: { items: exiting.filter((x) => x.offboardingStage === 'Clearance' && x.status !== 'Offboarded'), nextLabel: 'Move to Post-Clearance', nextVal: 'Post Clearance' },
      'Post Clearance': { items: exiting.filter((x) => x.offboardingStage === 'Post Clearance' || x.status === 'Offboarded'), nextLabel: 'Finalize & Revoke Access', nextVal: 'Finalized' }
    };

    const noticeIds = new Set();
    (state.resignations || []).forEach((r) => {
      if (['Serving the Whole Notice Period', 'Early Release from Notice Period'].includes(String(r.resignationType || '')) && r.status !== 'Rejected' && r.employeeId) noticeIds.add(r.employeeId);
    });
    emps.forEach((emp) => {
      if (emp.status !== 'Offboarded' && ['Serving the Whole Notice Period', 'Early Release from Notice Period'].includes(String(emp.exitType || ''))) noticeIds.add(emp.id);
    });
    const correctiveIds = new Set((state.counseling || []).filter((c) => String(c.status || 'Open') !== 'Completed' && c.employeeId).map((c) => c.employeeId));

    const susanCards = isSusanActor(state) ? `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="astra-card p-4"><p class="text-xs astra-muted">In Off-boarding</p><p class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">${exiting.filter((x) => x.status !== 'Offboarded' || Boolean(x.offboardingStage)).length}</p></div>
        <div class="astra-card p-4"><p class="text-xs astra-muted">On Notice Period</p><p class="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">${noticeIds.size}</p></div>
        <div class="astra-card p-4"><p class="text-xs astra-muted">On Corrective Action Plan / Counselling</p><p class="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">${correctiveIds.size}</p></div>
      </div>` : '';

    return `
      <div class="space-y-5">
        ${susanCards}
        ${canEdit ? `
          <form id="astra-initiate-exit-form" class="astra-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
            <div><label class="block font-semibold mb-1">Employee</label><select name="employeeId" required class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80"><option value="">Select employee...</option>${emps.filter((x) => !x.offboardingStage && x.status !== 'Offboarded').map((m) => `<option value="${e(m.id)}">${e(cleanPersonName(m.name))} (${e(m.loginId)} • ${e(normalizePhase(m.phase))})</option>`).join('')}</select></div>
            <div><label class="block font-semibold mb-1">Type of Exit</label><select name="exitType" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">${['Voluntary', ...RESIGNATION_TYPES].map((opt) => `<option value="${e(opt)}">${e(opt)}</option>`).join('')}</select></div>
            <div><button type="submit" class="w-full px-4 py-2 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-500 cursor-pointer">Open Offboarding Popup</button></div>
          </form>` : ''}

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          ${Object.entries(stages).map(([title, cfg]) => `
            <div class="astra-card p-4 space-y-3">
              <div class="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-2"><h4 class="text-xs font-bold">${e(title)}</h4><span class="astra-pill px-2 py-0.5 rounded-full text-[11px] font-bold">${cfg.items.length}</span></div>
              <div class="space-y-2.5">
                ${cfg.items.length ? cfg.items.map((emp) => {
                  const name = cleanPersonName(emp.name);
                  const calc = computeNoticePeriodDetails(emp, emp.exitType || 'Serving the Whole Notice Period', todayLocalDateStr(), state);
                  return `<div class="p-3 rounded-xl border border-black/10 dark:border-white/10 space-y-2 text-xs">
                    <div class="flex items-start justify-between gap-2">
                      <div><p class="font-bold">${e(name)}</p><p class="font-mono text-[11px] astra-muted">#${e(emp.employeeCode || emp.loginId)} • ${e(normalizePhase(emp.phase))}</p></div>
                      <span class="text-right text-[11px] font-semibold text-amber-700 dark:text-amber-400">${e(emp.lwd || calc.lastWorkingDay)}<br /><span class="font-normal astra-muted">Last Working Day</span></span>
                    </div>
                    <p class="text-[11px] astra-muted">Type of Exit: <span class="font-semibold">${e(emp.exitType || 'Voluntary')}</span> • ${e(calc.summary)}</p>
                    <div class="flex flex-wrap items-center gap-1.5 pt-1">
                      ${canEditEmployeeRecord(emp, state) ? `<button type="button" data-edit-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 cursor-pointer">View Details</button>` : ''}
                      ${canEdit && cfg.nextVal && emp.status !== 'Offboarded' ? `<button type="button" data-offboard-move-id="${e(emp.id)}" data-offboard-next="${e(cfg.nextVal)}" class="px-2.5 py-1 rounded-lg text-white bg-blue-600 hover:bg-blue-500 font-semibold cursor-pointer">${e(cfg.nextLabel)}</button>` : ''}
                      ${canUndoExit ? `<button type="button" data-undo-offboard-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg text-white bg-amber-700 hover:bg-amber-600 font-semibold cursor-pointer">Cancel / Undo</button>` : ''}
                      ${canRemove && emp.status === 'Offboarded' ? `<button type="button" data-remove-emp-id="${e(emp.id)}" data-remove-emp-name="${e(name)}" class="px-2.5 py-1 rounded-lg text-white bg-rose-700 hover:bg-rose-600 font-semibold cursor-pointer">Remove from System</button>` : ''}
                    </div>
                  </div>`;
                }).join('') : `<p class="text-xs astra-muted py-4 text-center">No employees in ${e(title)}.</p>`}
              </div>
            </div>`).join('')}
        </div>
        ${renderOffboardingPopupHtml(state)}
      </div>`;
  }

  function renderAddEmployeeModalHtml(state) {
    if (!addEmployeeModalOpen || !isSusanActor(state)) return '';
    const e = global.AstraState.escapeHtml;
    const managers = Array.from(new Set((state.employees || []).map((m) => cleanPersonName(m.name)).filter(Boolean)));
    return `
      <div id="astra-add-emp-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <form id="astra-susan-add-emp-form" class="astra-popup-surface w-full max-w-lg p-5 space-y-4 text-xs">
          <div class="flex items-start justify-between gap-2 border-b border-black/10 dark:border-white/10 pb-2.5">
            <div><h4 class="text-sm font-bold">Add Employee / Newcomer (Susan Pereira Only)</h4><p class="text-[11px] astra-muted">Changes are not saved unless you click Save. Once saved, only Susan can edit this record.</p></div>
            <button type="button" data-action="close-add-emp-modal" class="astra-btn-ghost px-2.5 py-1 text-xs font-semibold cursor-pointer">Cancel</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label class="block font-semibold mb-1">Full Name</label><input name="name" required placeholder="e.g. Rohan Deshmukh" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
            <div><label class="block font-semibold mb-1">Employee Code (Optional)</label><input name="employeeCode" placeholder="e.g. VI501" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
            <div><label class="block font-semibold mb-1">Department</label><input name="department" required value="Operations" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
            <div><label class="block font-semibold mb-1">Designation</label><input name="designation" required placeholder="e.g. Trainee / Executive" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
            <div><label class="block font-semibold mb-1">Phase</label><select name="phase" required class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">${EMPLOYEE_PHASES.map((ph) => `<option value="${e(ph)}">${e(ph)}</option>`).join('')}</select></div>
            <div><label class="block font-semibold mb-1">Hierarchy Tier</label><select name="hierarchyLevel" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80"><option value="Employee">Employee</option><option value="Manager">Manager</option><option value="Upper Level">Upper Level</option></select></div>
            <div><label class="block font-semibold mb-1">Reporting Manager</label><input name="reportingManager" list="astra-susan-mgr-list" placeholder="Select or type manager" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /><datalist id="astra-susan-mgr-list">${managers.map((m) => `<option value="${e(m)}"></option>`).join('')}</datalist></div>
            <div><label class="block font-semibold mb-1">Date of Joining</label><input type="date" name="doj" required value="${e(todayLocalDateStr())}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          </div>
          <div class="flex items-center justify-end gap-2 pt-2 border-t border-black/10 dark:border-white/10">
            <button type="button" data-action="close-add-emp-modal" class="astra-btn-ghost px-3.5 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Save</button>
          </div>
        </form>
      </div>`;
  }

  function renderDirectoryAndImportView() {
    const state = global.AstraState.getState();
    reconcileRosterState(state);
    const isHr = global.AstraRouter.isHr(state);
    const isSusan = isSusanActor(state);
    const canEdit = canEditUserProfiles(state);
    const canRemove = canRemoveEmployees(state);
    const e = global.AstraState.escapeHtml;
    const emps = state.employees || [];
    const targetEmp = editingEmployeeId ? emps.find((x) => x.id === editingEmployeeId) : null;
    const targetAcc = targetEmp ? (state.accounts || []).find((a) => a.id === targetEmp.id) : null;

    const editModalHtml = canEditEmployeeRecord(targetEmp, state) && targetEmp ? `
      <div class="astra-card p-5 border-2 border-teal-600/40 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold">Edit User Profile — ${e(cleanPersonName(targetEmp.name))} (${e(targetEmp.loginId)})</h3>
            <p class="text-[11px] astra-muted">${targetEmp.createdBySusan || ['Selected', 'Onboarding', 'Probation'].includes(targetEmp.phase) ? 'Restricted: Only Susan Pereira can edit this newcomer/phase record.' : 'Authorized for HR, Managers, and Upper Management.'}</p>
          </div>
          <div class="flex items-center gap-2">
            ${canRemove ? `<button type="button" data-remove-emp-id="${e(targetEmp.id)}" data-remove-emp-name="${e(cleanPersonName(targetEmp.name))}" class="px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-rose-700 hover:bg-rose-600 cursor-pointer">Remove Employee from System</button>` : ''}
            <button type="button" id="astra-cancel-edit-emp" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs cursor-pointer">Close</button>
          </div>
        </div>
        <form id="astra-edit-emp-form" class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input type="hidden" name="id" value="${e(targetEmp.id)}" />
          <div><label class="block font-semibold mb-1">Full Name</label><input name="name" required value="${e(cleanPersonName(targetEmp.name))}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div><label class="block font-semibold mb-1">Login ID</label><input name="loginId" required value="${e(targetEmp.loginId)}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 font-mono" /></div>
          <div><label class="block font-semibold mb-1">Employee Code</label><input name="employeeCode" value="${e(targetEmp.employeeCode || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div><label class="block font-semibold mb-1">Department</label><input name="department" value="${e(targetEmp.department || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div><label class="block font-semibold mb-1">Designation</label><input name="designation" value="${e(targetEmp.designation || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div><label class="block font-semibold mb-1">Phase</label><select name="phase" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">${EMPLOYEE_PHASES.map((ph) => `<option value="${e(ph)}" ${normalizePhase(targetEmp.phase) === ph ? 'selected' : ''}>${e(ph)}</option>`).join('')}</select></div>
          <div><label class="block font-semibold mb-1">Hierarchy Tier</label><select name="hierarchyLevel" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">${['Employee', 'Manager', 'Upper Level'].map((lvl) => `<option value="${e(lvl)}" ${targetEmp.hierarchyLevel === lvl ? 'selected' : ''}>${e(lvl)}</option>`).join('')}</select></div>
          <div><label class="block font-semibold mb-1">Portal Role</label><select name="role" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80"><option value="employee" ${(targetAcc && targetAcc.role) === 'employee' ? 'selected' : ''}>Employee / Manager</option><option value="hr" ${(targetAcc && targetAcc.role) === 'hr' ? 'selected' : ''}>HR Admin</option></select></div>
          <div><label class="block font-semibold mb-1">Reporting Manager</label><input name="reportingManager" value="${e(cleanPersonName(targetEmp.reportingManager || ''))}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div><label class="block font-semibold mb-1">Status</label><select name="status" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">${['Active', 'WFH', 'On Leave', 'Offboarded'].map((st) => `<option value="${e(st)}" ${targetEmp.status === st ? 'selected' : ''}>${e(st)}</option>`).join('')}</select></div>
          <div><label class="block font-semibold mb-1">Shift Start</label><input type="time" name="shiftStart" value="${e(targetEmp.shiftStart || '09:00')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div><label class="block font-semibold mb-1">Shift End</label><input type="time" name="shiftEnd" value="${e(targetEmp.shiftEnd || '18:30')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div><label class="block font-semibold mb-1">Date of Joining</label><input type="date" name="doj" value="${e(targetEmp.doj || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div><label class="block font-semibold mb-1">Email</label><input type="email" name="email" value="${e(targetEmp.email || '')}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div class="sm:col-span-2"><label class="block font-semibold mb-1">Set New Password (Optional)</label><input type="password" name="newPassword" placeholder="Leave blank to keep current" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div class="sm:col-span-3 flex justify-end gap-2 pt-2"><button type="submit" class="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Save User Changes</button></div>
        </form>
      </div>` : '';

    const subTabBar = `
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-2">
        <div class="flex flex-wrap gap-1">
          <button type="button" data-dir-tab="main" class="astra-subtab ${directorySubTab === 'main' ? 'is-active' : ''}">Directory (${emps.length})</button>
          <button type="button" data-dir-tab="org" class="astra-subtab ${directorySubTab === 'org' ? 'is-active' : ''}">Org Chart</button>
          <button type="button" data-dir-tab="offboarding" class="astra-subtab ${directorySubTab === 'offboarding' ? 'is-active' : ''}">Employee Off-boarding</button>
          ${isHr ? `<button type="button" data-dir-tab="import" class="astra-subtab ${directorySubTab === 'import' ? 'is-active' : ''}">Bulk Import</button>` : ''}
        </div>
        ${directorySubTab === 'main' ? `<input id="astra-dir-search" type="text" value="${e(directorySearchQuery)}" placeholder="Search Employee by name, ID, dept..." class="px-3 py-1.5 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs w-64" />` : ''}
      </div>`;

    let bodyHtml = '';
    if (directorySubTab === 'offboarding') {
      bodyHtml = renderOffboardingPipelineHtml(state, canEdit);
    } else if (directorySubTab === 'org') {
      const tiers = {
        'Upper Level': emps.filter((x) => x.hierarchyLevel === 'Upper Level'),
        Manager: emps.filter((x) => x.hierarchyLevel === 'Manager'),
        Employee: emps.filter((x) => !['Upper Level', 'Manager'].includes(x.hierarchyLevel))
      };
      bodyHtml = `
        <div class="space-y-4">
          ${isSusan ? `<div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div><h3 class="text-sm font-bold">Susan Pereira — Organisational Chart & Newcomer Onboarding</h3><p class="text-xs astra-muted">Add newcomers across Selected, Onboarding, Probation, and Employee phases. Only you can edit records saved here.</p></div>
            <button type="button" data-action="open-add-emp-modal" class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">+ Add Employee / Newcomer</button>
          </div>` : ''}
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            ${Object.entries(tiers).map(([tier, list]) => `
              <div class="astra-card p-4 space-y-2.5">
                <div class="flex items-center justify-between"><h3 class="text-sm font-bold">${e(tier)}</h3><span class="astra-pill px-2 py-0.5 rounded-full text-xs font-bold">${list.length}</span></div>
                <div class="space-y-1.5 max-h-96 overflow-y-auto text-xs">
                  ${list.length ? list.map((m) => `
                    <div class="p-2 rounded-xl border border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <p class="font-medium truncate">${e(cleanPersonName(m.name))}</p>
                        <p class="text-[11px] astra-muted truncate">${e(m.designation)} • <span class="font-semibold astra-accent-text">${e(normalizePhase(m.phase))}</span></p>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <span class="font-mono text-[11px] astra-accent-text">${e(m.loginId)}</span>
                        ${canEditEmployeeRecord(m, state) ? `<button type="button" data-edit-emp-id="${e(m.id)}" class="px-2 py-0.5 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 text-[11px] font-semibold cursor-pointer">Edit</button>` : ''}
                      </div>
                    </div>`).join('') : `<p class="astra-muted">None in tier</p>`}
                </div>
              </div>`).join('')}
          </div>
        </div>`;
    } else if (directorySubTab === 'import' && isHr) {
      bodyHtml = `
        <div class="astra-card p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div><h3 class="text-sm font-bold">Bulk Roster Importer (CSV or Excel Copy-Paste)</h3><p class="text-xs astra-muted">Auto-generates First3.Last2 Login IDs with salted SHA-256 default password valad123 and 09:00–18:30 shift.</p></div>
            <button id="astra-load-valad-70" type="button" class="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Sync Missing Valad Master Staff</button>
          </div>
          <input id="astra-roster-csv-file" type="file" accept=".csv,.txt" class="text-xs" />
          <textarea id="astra-roster-paste-input" rows="5" placeholder="Paste CSV or Excel rows here (Name, Department, Designation, Hierarchy Level, Reporting Manager, Shift Start, Shift End, DOJ, Phase)..." class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs font-mono"></textarea>
          <div class="flex justify-end"><button id="astra-import-pasted-roster" type="button" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 cursor-pointer">Parse & Import Roster Rows</button></div>
        </div>`;
    } else {
      const q = directorySearchQuery.trim().toLowerCase();
      const filtered = q ? emps.filter((emp) => [cleanPersonName(emp.name), emp.loginId, emp.employeeCode, emp.department, emp.designation, cleanPersonName(emp.reportingManager), normalizePhase(emp.phase)].join(' ').toLowerCase().includes(q)) : emps;
      const showActions = canEdit || canRemove;
      bodyHtml = `
        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted">
                <th class="py-2.5 px-3">Login ID</th><th class="py-2.5 px-3">Name</th><th class="py-2.5 px-3">Code</th><th class="py-2.5 px-3">Department</th><th class="py-2.5 px-3">Designation</th><th class="py-2.5 px-3">Phase</th><th class="py-2.5 px-3">Tier</th><th class="py-2.5 px-3">Manager</th><th class="py-2.5 px-3">Status</th>
                ${showActions ? '<th class="py-2.5 px-3">Actions</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${filtered.length ? filtered.map((emp) => {
                const name = cleanPersonName(emp.name);
                return `<tr class="border-b border-black/10 dark:border-white/10 text-xs">
                  <td class="py-2.5 px-3 font-mono font-semibold">${e(emp.loginId)}</td>
                  <td class="py-2.5 px-3 font-medium">${e(name)}</td>
                  <td class="py-2.5 px-3">${e(emp.employeeCode || '-')}</td>
                  <td class="py-2.5 px-3">${e(emp.department)}</td>
                  <td class="py-2.5 px-3">${e(emp.designation)}</td>
                  <td class="py-2.5 px-3 font-semibold astra-accent-text">${e(normalizePhase(emp.phase))}</td>
                  <td class="py-2.5 px-3">${e(emp.hierarchyLevel)}</td>
                  <td class="py-2.5 px-3">${e(cleanPersonName(emp.reportingManager || '') || '-')}</td>
                  <td class="py-2.5 px-3">${e(emp.status)}</td>
                  ${showActions ? `<td class="py-2.5 px-3"><div class="flex flex-wrap items-center gap-1.5">
                    ${canEditEmployeeRecord(emp, state) ? `<button type="button" data-edit-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-teal-600/40 text-teal-800 dark:text-teal-300 hover:bg-teal-600/10 font-semibold cursor-pointer">Edit Profile</button>` : ''}
                    ${canRemove ? `<button type="button" data-remove-emp-id="${e(emp.id)}" data-remove-emp-name="${e(name)}" class="px-2.5 py-1 rounded-lg border border-rose-500/40 text-rose-700 dark:text-rose-300 hover:bg-rose-600/10 font-semibold cursor-pointer">Remove Employee from System</button>` : ''}
                  </div></td>` : ''}
                </tr>`;
              }).join('') : `<tr><td colspan="${showActions ? 10 : 9}" class="py-6 text-center text-xs astra-muted">No matching employees found.</td></tr>`}
            </tbody>
          </table>
        </div>`;
    }

    return `<div class="space-y-5">${subTabBar}${editModalHtml}${bodyHtml}${renderAddEmployeeModalHtml(state)}</div>`;
  }

  function renderCredentialsView() {
    const state = global.AstraState.getState();
    reconcileRosterState(state);
    if (!global.AstraRouter.isHr(state)) return `<p class="text-sm astra-muted">HR access is required for Credential Provisioning.</p>`;
    const e = global.AstraState.escapeHtml;
    const emps = state.employees || [];
    const canRemove = canRemoveEmployees(state);
    return `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div><h3 class="text-sm font-bold">Credential Provisioning Hub</h3><p class="text-xs astra-muted">All ${emps.length} Valad staff use First3.Last2 Login IDs stored with per-user salted SHA-256 hashes.</p></div>
          <button id="astra-print-handouts" type="button" class="astra-btn-ghost px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer">Print Credential Handouts</button>
        </div>
        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted"><th class="py-2.5 px-3">Login ID</th><th class="py-2.5 px-3">Employee Name</th><th class="py-2.5 px-3">Role / Tier</th><th class="py-2.5 px-3">Account State</th><th class="py-2.5 px-3">Actions</th></tr></thead>
            <tbody>
              ${emps.length ? emps.map((emp) => {
                const name = cleanPersonName(emp.name);
                const acc = (state.accounts || []).find((a) => a.id === emp.id) || {};
                const stateLabel = acc.offboarded ? 'Offboarded' : acc.locked ? 'Locked' : 'Active';
                return `<tr class="border-b border-black/10 dark:border-white/10 text-xs">
                  <td class="py-2 px-3 font-mono font-semibold">${e(emp.loginId)}</td>
                  <td class="py-2 px-3">${e(name)}</td>
                  <td class="py-2 px-3">${e(acc.role || 'employee')} / ${e(emp.hierarchyLevel)}</td>
                  <td class="py-2 px-3">${e(stateLabel)}</td>
                  <td class="py-2 px-3 flex flex-wrap gap-1.5">
                    <button data-cred-action="reset" data-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 cursor-pointer">Reset Pwd</button>
                    <button data-cred-action="lock" data-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 cursor-pointer">${acc.locked ? 'Unlock' : 'Lock'}</button>
                    <button data-cred-action="offboard" data-emp-id="${e(emp.id)}" class="px-2.5 py-1 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 cursor-pointer">${acc.offboarded ? 'Re-activate' : 'Offboard'}</button>
                    ${canRemove ? `<button data-remove-emp-id="${e(emp.id)}" data-remove-emp-name="${e(name)}" class="px-2.5 py-1 rounded-lg border border-rose-600/50 text-rose-700 dark:text-rose-300 font-semibold cursor-pointer">Remove Employee from System</button>` : ''}
                  </td>
                </tr>`;
              }).join('') : `<tr><td colspan="5" class="py-6 text-center text-xs astra-muted">No accounts available.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderAttendanceView() {
    const state = global.AstraState.getState();
    reconcileRosterState(state);
    const user = global.AstraRouter.getCurrentUser(state);
    const isHr = global.AstraRouter.isHr(state);
    const e = global.AstraState.escapeHtml;
    const today = todayLocalDateStr();
    const emps = state.employees || [];
    const visibleLogs = isHr ? (state.attendance || []) : (state.attendance || []).filter((a) => a.employeeId === (user && user.userId));
    const myTodayRec = user ? (state.attendance || []).find((a) => a.employeeId === user.userId && a.date === today) : null;
    const livePresenceRows = (isHr ? emps : emps.filter((x) => x.id === (user && user.userId))).slice(0, 25);

    return `
      <div class="space-y-5">
        <div class="astra-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-bold">Attendance & Swipe Register (${e(today)})</h3>
            <p class="text-xs astra-muted">Fixed Shift: 9:00 AM – 6:30 PM (09:00 – 18:30) • Grace: ${e(state.org.graceMinutes ?? 15)} mins • First 9:00 AM PC unlock/boot or first login marks Present.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            ${user && !myTodayRec ? `<button id="astra-clock-in-btn" type="button" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 cursor-pointer">Mark Present Now</button>` : ''}
            ${user && myTodayRec && !myTodayRec.clockOutAt ? `<button id="astra-clock-out-btn" type="button" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 cursor-pointer">Clock Out Now</button>` : ''}
          </div>
        </div>
        <div class="astra-card p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div><h4 class="text-sm font-bold">Live LAN Activity & Presence Status</h4><p class="text-xs astra-muted">Tracks whether staff PCs are Present, Active, Locked/Away, or Offline on the shared LAN.</p></div>
            ${isHr ? `<div class="flex flex-wrap items-center gap-2">
              <button type="button" data-action="download-presence-script" class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">Download LAN Presence Script (.ps1)</button>
              <label class="astra-btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">Import LAN Presence JSON/CSV<input id="astra-presence-file-input" type="file" accept=".json,.csv,.txt" class="hidden" /></label>
            </div>` : ''}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            ${livePresenceRows.map((emp) => {
              const todayRec = (state.attendance || []).find((a) => a.employeeId === emp.id && a.date === today);
              const isPresent = Boolean(todayRec) || String(emp.presenceState || '').toLowerCase() === 'present';
              return `<div class="p-2.5 rounded-xl border border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
                <div class="min-w-0"><p class="font-bold truncate">${e(cleanPersonName(emp.name))}</p><p class="text-[11px] astra-muted truncate">${e(emp.loginId)} • ${e(emp.department)}</p></div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${isPresent ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'}">${e(todayRec ? `Present (${todayRec.clockInFormatted})` : (emp.presenceState || 'Not Present Yet'))}</span>
              </div>`;
            }).join('')}
          </div>
        </div>
        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted"><th class="py-2.5 px-3">Date</th><th class="py-2.5 px-3">ID</th><th class="py-2.5 px-3">Name</th><th class="py-2.5 px-3">First In</th><th class="py-2.5 px-3">Clock Out</th><th class="py-2.5 px-3">Status</th><th class="py-2.5 px-3">Source</th></tr></thead>
            <tbody>
              ${visibleLogs.length ? visibleLogs.slice().reverse().map((r) => `
                <tr class="border-b border-black/10 dark:border-white/10 text-xs">
                  <td class="py-2.5 px-3">${e(r.date)}</td><td class="py-2.5 px-3 font-mono">${e(r.loginId)}</td><td class="py-2.5 px-3 font-medium">${e(cleanPersonName(r.employeeName))}</td>
                  <td class="py-2.5 px-3">${e(r.clockInFormatted || '-')}</td><td class="py-2.5 px-3">${e(r.clockOutFormatted || 'On Shift')}</td>
                  <td class="py-2.5 px-3 font-semibold ${r.status === 'Late' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}">${e(r.status)}</td>
                  <td class="py-2.5 px-3 astra-muted">${e(r.source || 'portal')}</td>
                </tr>`).join('') : `<tr><td colspan="7" class="py-6 text-center text-xs astra-muted">No attendance records logged yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderLeaveTrackerView() {
    const state = global.AstraState.getState();
    reconcileRosterState(state);
    const canApprove = global.AstraRouter.canApproveLeave(state);
    const e = global.AstraState.escapeHtml;
    const leaves = state.leaves || [];
    const scopedTeamIds = new Set((global.AstraRouter.getScopedTeamEmployees(state) || []).map((m) => m.id));
    const today = todayLocalDateStr();
    return `
      <div class="space-y-6">
        <form id="astra-leave-submit-form" class="astra-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div><label class="block text-xs font-semibold mb-1">Leave Type</label><select name="leaveType" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs"><option value="Casual Leave">Casual Leave</option><option value="Sick Leave">Sick Leave</option><option value="Earned Leave">Earned Leave</option><option value="Work From Home / Special">Work From Home / Special</option></select></div>
          <div><label class="block text-xs font-semibold mb-1">From Date</label><input type="date" name="fromDate" required value="${e(today)}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">To Date</label><input type="date" name="toDate" required value="${e(today)}" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Reason</label><input name="reason" required placeholder="Brief reason" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80 text-xs" /></div>
          <div class="sm:col-span-4 flex items-center justify-between gap-2 pt-1"><span class="text-[11px] astra-muted">Both HR and Managers can approve or reject leave requests.</span><button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Submit Leave Request</button></div>
        </form>
        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted"><th class="py-2.5 px-3">Employee</th><th class="py-2.5 px-3">Type</th><th class="py-2.5 px-3">Dates</th><th class="py-2.5 px-3">Reason</th><th class="py-2.5 px-3">Status</th><th class="py-2.5 px-3">Approver</th><th class="py-2.5 px-3">Actions</th></tr></thead>
            <tbody>
              ${leaves.length ? leaves.slice().reverse().map((lv) => {
                const isHrUser = global.AstraRouter.isHr(state);
                const isMgrForThis = !isHrUser && global.AstraRouter.isTeamLead(state) && scopedTeamIds.has(lv.employeeId);
                const canAct = canApprove && (isHrUser || isMgrForThis) && lv.status === 'Pending';
                return `<tr class="border-b border-black/10 dark:border-white/10 text-xs">
                  <td class="py-2.5 px-3 font-medium">${e(cleanPersonName(lv.employeeName))} <span class="font-mono astra-muted">(${e(lv.loginId)})</span></td>
                  <td class="py-2.5 px-3">${e(lv.leaveType)}</td><td class="py-2.5 px-3">${e(lv.fromDate)} → ${e(lv.toDate)}</td>
                  <td class="py-2.5 px-3">${e(lv.reason)}</td><td class="py-2.5 px-3 font-semibold">${e(lv.status)}</td><td class="py-2.5 px-3">${e(lv.decidedBy || '-')}</td>
                  <td class="py-2.5 px-3">${canAct ? `<div class="flex gap-1.5"><button data-leave-id="${e(lv.id)}" data-leave-decision="Approved" class="px-2.5 py-1 rounded-lg text-white bg-emerald-700 hover:bg-emerald-600 cursor-pointer">Approve</button><button data-leave-id="${e(lv.id)}" data-leave-decision="Rejected" class="px-2.5 py-1 rounded-lg text-white bg-rose-700 hover:bg-rose-600 cursor-pointer">Reject</button></div>` : `<span class="astra-muted">${lv.status === 'Pending' ? 'Awaiting HR/Mgr' : 'Closed'}</span>`}</td>
                </tr>`;
              }).join('') : `<tr><td colspan="7" class="py-6 text-center text-xs astra-muted">No leave requests logged yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderResignationsView() {
    const state = global.AstraState.getState();
    reconcileRosterState(state);
    const user = global.AstraRouter.getCurrentUser(state);
    const susanOnly = isSusanActor(state);
    const e = global.AstraState.escapeHtml;
    const resignations = state.resignations || [];
    const outlook = state.susanOutlook || { connected: false, email: '', outboxLog: [] };
    const visibleList = susanOnly ? resignations : resignations.filter((r) => r.employeeId === (user && user.userId));
    const liveNoticePreview = computeNoticePeriodDetails((user && user.employee) || {}, 'Serving the Whole Notice Period', todayLocalDateStr(), state);

    const susanOutlookPanel = susanOnly ? `
      <div class="astra-card p-5 border-2 border-teal-600/35 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div><h3 class="text-sm font-bold">Susan Pereira — Outlook Inbox Notifications</h3><p class="text-xs astra-muted">Exclusive to Susan Pereira (Sus.Pe / VI079). Resignation submissions and decisions dispatch directly to your connected Outlook inbox.</p></div>
          <span class="astra-pill px-2.5 py-1 rounded-full text-xs font-bold">${outlook.connected && outlook.email ? `Connected: ${e(outlook.email)}` : 'Not Connected'}</span>
        </div>
        <form id="astra-susan-outlook-form" class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
          <div class="sm:col-span-2"><label class="block font-semibold mb-1">Susan's Outlook Email Address</label><input type="email" name="outlookEmail" required value="${e(outlook.email || '')}" placeholder="susan.pereira@valadinfotech.com" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div class="flex gap-2">
            <button type="submit" class="flex-1 px-4 py-2 rounded-xl font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Connect Outlook</button>
            ${outlook.connected ? `<button type="button" data-action="disconnect-susan-outlook" class="astra-btn-ghost px-3 py-2 rounded-xl font-semibold text-rose-600 dark:text-rose-400 cursor-pointer">Disconnect</button>` : ''}
          </div>
        </form>
        ${Array.isArray(outlook.outboxLog) && outlook.outboxLog.length ? `
          <div class="space-y-1.5 pt-2 border-t border-black/10 dark:border-white/10">
            <p class="text-[11px] font-bold uppercase astra-muted">Recent Dispatches to Susan's Outlook (${outlook.outboxLog.length})</p>
            <div class="max-h-36 overflow-y-auto space-y-1.5 text-xs">
              ${outlook.outboxLog.slice(0, 8).map((m) => `<div class="p-2 rounded-xl border border-black/10 dark:border-white/10"><p class="font-semibold">${e(m.subject)} <span class="text-[10px] astra-muted">→ ${e(m.to)}</span></p><p class="text-[11px] astra-muted">${e(m.body)} • ${e(String(m.sentAt || '').slice(0, 16))}</p></div>`).join('')}
            </div>
          </div>` : ''}
      </div>` : '';

    return `
      <div class="space-y-6">
        ${susanOutlookPanel}
        <form id="astra-resignation-submit-form" class="astra-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="sm:col-span-2 pb-1 border-b border-black/10 dark:border-white/10">
            <h3 class="text-sm font-bold">Submit Resignation Request</h3>
            <p class="text-xs astra-muted">Probation notice period is 2 months (44 working days @ 22 working days/month, excluding weekoffs and holidays). Your calculated Last Working Day is shown below.</p>
          </div>
          <div><label class="block font-semibold mb-1">Resignation Type</label><select name="resignationType" required class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80">${RESIGNATION_TYPES.map((t) => `<option value="${e(t)}">${e(t)}</option>`).join('')}</select></div>
          <div><label class="block font-semibold mb-1">Reason / Handover Notes</label><input name="reason" required placeholder="Reason or handover notes" class="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-slate-900/80" /></div>
          <div class="sm:col-span-2 p-3 rounded-xl border border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div><span class="font-semibold">Phase:</span> <span class="astra-accent-text font-bold">${e(liveNoticePreview.phase)}</span> • <span class="font-semibold">Notice Period:</span> <span>${e(liveNoticePreview.summary)}</span></div>
            <div class="font-extrabold text-amber-700 dark:text-amber-300">Last Working Day: ${e(liveNoticePreview.lastWorkingDay)}</div>
          </div>
          <div class="sm:col-span-2 flex justify-end pt-1"><button type="submit" class="px-5 py-2 rounded-xl font-semibold text-white bg-teal-700 hover:bg-teal-600 cursor-pointer">Submit Resignation</button></div>
        </form>
        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted"><th class="py-2.5 px-3">Employee</th><th class="py-2.5 px-3">Type</th><th class="py-2.5 px-3">Last Working Day</th><th class="py-2.5 px-3">Reason</th><th class="py-2.5 px-3">Status</th><th class="py-2.5 px-3">Susan Decision</th></tr></thead>
            <tbody>
              ${visibleList.length ? visibleList.slice().reverse().map((r) => {
                const empForRow = (state.employees || []).find((x) => x.id === r.employeeId);
                const calcRow = computeNoticePeriodDetails(empForRow, r.resignationType, String(r.createdAt || todayLocalDateStr()).slice(0, 10), state);
                return `<tr class="border-b border-black/10 dark:border-white/10 text-xs">
                  <td class="py-2.5 px-3 font-medium">${e(cleanPersonName(r.employeeName))} <span class="font-mono astra-muted">(${e(r.loginId)})</span></td>
                  <td class="py-2.5 px-3 font-semibold">${e(r.resignationType)}</td>
                  <td class="py-2.5 px-3 font-bold text-amber-700 dark:text-amber-300">${e(r.lastWorkingDay || r.requestedLwd || calcRow.lastWorkingDay)}</td>
                  <td class="py-2.5 px-3">${e(r.reason)}</td><td class="py-2.5 px-3 font-semibold">${e(r.status)}</td>
                  <td class="py-2.5 px-3">${susanOnly && r.status === 'Pending' ? `<div class="flex gap-1.5"><button type="button" data-resign-id="${e(r.id)}" data-resign-decision="Approved" class="px-2.5 py-1 rounded-lg text-white bg-emerald-700 hover:bg-emerald-600 cursor-pointer">Approve</button><button type="button" data-resign-id="${e(r.id)}" data-resign-decision="Rejected" class="px-2.5 py-1 rounded-lg text-white bg-rose-700 hover:bg-rose-600 cursor-pointer">Reject</button></div>` : `<span class="astra-muted">${e(r.decidedBy ? `${r.decidedBy} (${r.status})` : 'Awaiting Susan Pereira')}</span>`}</td>
                </tr>`;
              }).join('') : `<tr><td colspan="6" class="py-6 text-center text-xs astra-muted">No resignation requests found.</td></tr>`}
            </tbody>
          </table>
        </div>
        ${renderOffboardingPopupHtml(state)}
      </div>`;
  }

  function renderTeamView() {
    const state = global.AstraState.getState();
    reconcileRosterState(state);
    const team = global.AstraRouter.getScopedTeamEmployees(state);
    const e = global.AstraState.escapeHtml;
    const today = todayLocalDateStr();
    return `
      <div class="space-y-5">
        <div class="astra-card overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-black/10 dark:border-white/10 text-[11px] uppercase astra-muted"><th class="py-2.5 px-3">ID</th><th class="py-2.5 px-3">Name</th><th class="py-2.5 px-3">Phase</th><th class="py-2.5 px-3">Designation</th><th class="py-2.5 px-3">Activity / Attendance</th></tr></thead>
            <tbody>
              ${team.length ? team.map((m) => {
                const att = (state.attendance || []).find((a) => a.employeeId === m.id && a.date === today);
                return `<tr class="border-b border-black/10 dark:border-white/10 text-xs">
                  <td class="py-2.5 px-3 font-mono font-semibold">${e(m.loginId)}</td>
                  <td class="py-2.5 px-3 font-medium">${e(cleanPersonName(m.name))}</td>
                  <td class="py-2.5 px-3 font-semibold astra-accent-text">${e(normalizePhase(m.phase))}</td>
                  <td class="py-2.5 px-3">${e(m.designation)}</td>
                  <td class="py-2.5 px-3">${e(att ? `Present • ${att.status} (${att.clockInFormatted})` : (m.presenceState || 'Not clocked in yet'))}</td>
                </tr>`;
              }).join('') : `<tr><td colspan="5" class="py-6 text-center text-xs astra-muted">No direct or scoped team members mapped under your profile yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function bindHrCoreEvents(renderFn, showToastFn) {
    const toast = showToastFn || (() => {});
    const redraw = () => { if (renderFn) renderFn(); };

    const holidayFileInput = document.getElementById('astra-susan-holiday-file');
    if (holidayFileInput) {
      holidayFileInput.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        if (!isSusanActor()) {
          ev.target.value = '';
          return toast('Only Susan Pereira can upload holiday dates.', 'error');
        }
        const reader = new FileReader();
        reader.onload = () => {
          const res = addHolidaysFromFileContent(String(reader.result || ''));
          ev.target.value = '';
          if (!res.ok) return toast(res.error, 'error');
          toast(`Added ${res.added} holiday date(s) (${res.totalParsed} parsed from ${file.name}).`, 'success');
          redraw();
        };
        reader.readAsText(file);
      });
    }

    const loginForm = document.getElementById('astra-login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(loginForm);
        const res = await loginUser(fd.get('loginId'), fd.get('password'));
        if (!res.ok) return toast(res.error, 'error');
        toast(res.attendanceToast || `Signed in as ${res.user.loginId}`, 'success');
        global.AstraRouter.navigateTo('#/home');
        redraw();
      });
    }

    const lookupToggle = document.getElementById('astra-toggle-id-lookup');
    const lookupPanel = document.getElementById('astra-login-id-lookup');
    if (lookupToggle && lookupPanel) lookupToggle.addEventListener('click', () => lookupPanel.classList.toggle('hidden'));

    const lookupSearch = document.getElementById('astra-login-id-search');
    if (lookupSearch) {
      lookupSearch.addEventListener('input', () => {
        const q = lookupSearch.value.trim().toLowerCase();
        document.querySelectorAll('[data-lookup-row]').forEach((row) => row.classList.toggle('hidden', Boolean(q && !(row.getAttribute('data-lookup-row') || '').includes(q))));
      });
    }

    document.querySelectorAll('[data-pick-login-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.querySelector('#astra-login-form input[name="loginId"]');
        if (input) { input.value = btn.getAttribute('data-pick-login-id'); input.focus(); }
      });
    });

    document.querySelectorAll('[data-dir-tab]').forEach((btn) => btn.addEventListener('click', () => { setDirectorySubTab(btn.getAttribute('data-dir-tab')); redraw(); }));

    document.querySelectorAll('[data-action="open-add-emp-modal"]').forEach((btn) => btn.addEventListener('click', () => {
      if (!isSusanActor()) return toast('Only Susan Pereira can add employees or newcomers.', 'error');
      addEmployeeModalOpen = true; redraw();
    }));

    document.querySelectorAll('[data-action="close-add-emp-modal"]').forEach((btn) => btn.addEventListener('click', () => { addEmployeeModalOpen = false; redraw(); }));

    const addEmpForm = document.getElementById('astra-susan-add-emp-form');
    if (addEmpForm) {
      addEmpForm.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (!isSusanActor()) return toast('Only Susan Pereira can add employees or newcomers.', 'error');
        const state = global.AstraState.getState();
        const fd = new FormData(addEmpForm);
        const fullName = cleanPersonName(fd.get('name') || '');
        if (!fullName) return;
        const phaseVal = normalizePhase(fd.get('phase'));
        const { employee } = await createEmployeeWithAccount(state, {
          name: fullName, employeeCode: String(fd.get('employeeCode') || '').trim(),
          department: String(fd.get('department') || 'Operations').trim(), designation: String(fd.get('designation') || 'Staff').trim(),
          phase: phaseVal, createdBySusan: true, hierarchyLevel: String(fd.get('hierarchyLevel') || 'Employee').trim(),
          reportingManager: cleanPersonName(fd.get('reportingManager') || ''), doj: String(fd.get('doj') || todayLocalDateStr())
        }, 'valad123', new Set((state.accounts || []).map((a) => a.loginId)), false);
        addEmployeeModalOpen = false;
        global.AstraState.persistState({ snapshotLabel: `Added ${phaseVal}: ${employee.name} (${employee.loginId})`, auditAction: 'SUSAN_ADDED_EMPLOYEE', auditDetail: `Added ${employee.name} (${employee.loginId}) in ${phaseVal}` });
        toast(`Saved ${employee.name} in ${phaseVal} phase (Login ID: ${employee.loginId}).`, 'success');
        redraw();
      });
    }

    const dirSearch = document.getElementById('astra-dir-search');
    if (dirSearch) {
      dirSearch.addEventListener('input', () => {
        directorySearchQuery = dirSearch.value;
        redraw();
        const next = document.getElementById('astra-dir-search');
        if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
      });
    }

    document.querySelectorAll('[data-remove-emp-id]').forEach((btn) => btn.addEventListener('click', () => {
      const empName = btn.getAttribute('data-remove-emp-name') || 'this employee';
      if (typeof global.confirm === 'function' && !global.confirm(`Remove ${empName} from the system permanently? You can still undo via 50-Step Rollback.`)) return;
      const res = removeEmployeeFromSystem(btn.getAttribute('data-remove-emp-id'));
      if (!res.ok) return toast(res.error, 'error');
      toast(`Removed ${res.removed.name} (${res.removed.loginId}) from system.`, 'success');
      redraw();
    }));

    const initExitForm = document.getElementById('astra-initiate-exit-form');
    if (initExitForm) {
      initExitForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (!canEditUserProfiles()) return;
        const fd = new FormData(initExitForm);
        const emp = (global.AstraState.getState().employees || []).find((x) => x.id === fd.get('employeeId'));
        if (!emp) return;
        offboardPopupDraft = { mode: 'initiate', employeeId: emp.id, employeeName: cleanPersonName(emp.name), exitType: String(fd.get('exitType') || 'Voluntary'), notes: '' };
        redraw();
      });
    }

    document.querySelectorAll('[data-action="cancel-offboard-popup"]').forEach((btn) => btn.addEventListener('click', () => {
      offboardPopupDraft = null; toast('Cancelled — nothing was saved.', 'info'); redraw();
    }));

    const offboardPopupForm = document.getElementById('astra-offboard-popup-form');
    if (offboardPopupForm && offboardPopupDraft) {
      offboardPopupForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const state = global.AstraState.getState();
        const fd = new FormData(offboardPopupForm);
        const chosenExitType = String(fd.get('exitType') || offboardPopupDraft.exitType || 'Voluntary');
        const notes = String(fd.get('notes') || '').trim();
        const emp = (state.employees || []).find((x) => x.id === offboardPopupDraft.employeeId);
        if (!emp) { offboardPopupDraft = null; return redraw(); }
        const calc = computeNoticePeriodDetails(emp, chosenExitType, todayLocalDateStr(), state);

        if (offboardPopupDraft.mode === 'resign_approve') {
          if (!isSusanActor(state)) return toast('Only Susan Pereira (Sus.Pe) can approve or reject resignations.', 'error');
          const resItem = (state.resignations || []).find((x) => x.id === offboardPopupDraft.resignationId);
          if (resItem) {
            resItem.status = 'Approved'; resItem.resignationType = chosenExitType;
            resItem.lastWorkingDay = calc.lastWorkingDay; resItem.requestedLwd = calc.lastWorkingDay;
            resItem.decidedBy = 'Susan Pereira (Sus.Pe)'; resItem.decidedAt = new Date().toISOString();
          }
          commitOffboardingWithSnapshot(state, emp, chosenExitType, calc.lastWorkingDay, chosenExitType === 'On Spot');
          queueSusanOutlookNotification(state, `[VITS Astra HRMS] Resignation Approved: ${cleanPersonName(emp.name)}`, `Approved ${cleanPersonName(emp.name)}'s (${chosenExitType}) resignation. LWD: ${calc.lastWorkingDay}.`);
          global.AstraState.persistState({ snapshotLabel: `Saved resignation approval for ${emp.loginId}`, auditAction: 'RESIGNATION_DECISION', auditDetail: `Approved ${cleanPersonName(emp.name)} (${chosenExitType}), LWD ${calc.lastWorkingDay}` });
          toast(`Saved approval for ${cleanPersonName(emp.name)} (LWD: ${calc.lastWorkingDay}).`, 'success');
        } else if (canEditUserProfiles(state)) {
          commitOffboardingWithSnapshot(state, emp, chosenExitType, calc.lastWorkingDay, chosenExitType === 'On Spot');
          global.AstraState.persistState({ snapshotLabel: `Saved offboarding for ${emp.loginId}`, auditAction: 'EXIT_PRE_CLEARANCE', auditDetail: `${cleanPersonName(emp.name)} (${emp.loginId}) offboarding saved (${chosenExitType}, LWD: ${calc.lastWorkingDay})${notes ? ` — ${notes}` : ''}` });
          toast(`Saved offboarding for ${cleanPersonName(emp.name)} (LWD: ${calc.lastWorkingDay}).`, 'success');
        }
        offboardPopupDraft = null;
        redraw();
      });
    }

    document.querySelectorAll('[data-undo-offboard-id]').forEach((btn) => btn.addEventListener('click', () => {
      const res = undoOffboardingAction(btn.getAttribute('data-undo-offboard-id'));
      if (!res.ok) return toast(res.error, 'error');
      toast(`Cancelled/undid offboarding for ${cleanPersonName(res.employee.name)}.`, 'success');
      redraw();
    }));

    document.querySelectorAll('[data-offboard-move-id][data-offboard-next]').forEach((btn) => btn.addEventListener('click', () => {
      if (!canEditUserProfiles()) return;
      const state = global.AstraState.getState();
      const emp = (state.employees || []).find((x) => x.id === btn.getAttribute('data-offboard-move-id'));
      const nextStage = btn.getAttribute('data-offboard-next');
      if (!emp) return;
      if (!emp._prevOffboardState) {
        const acc = (state.accounts || []).find((a) => a.id === emp.id);
        emp._prevOffboardState = { status: emp.status || 'Active', offboardingStage: emp.offboardingStage || null, exitType: emp.exitType || '', lwd: emp.lwd || '', accountOffboarded: Boolean(acc && acc.offboarded), accountLocked: Boolean(acc && acc.locked) };
      }
      if (nextStage === 'Finalized') {
        commitOffboardingWithSnapshot(state, emp, emp.exitType || 'Voluntary', emp.lwd || todayLocalDateStr(), true);
        global.AstraState.persistState({ snapshotLabel: `Finalized exit for ${emp.loginId}`, auditAction: 'EXIT_FINALIZED', auditDetail: `Finalized off-boarding for ${cleanPersonName(emp.name)} (${emp.loginId})` });
        toast(`Finalized exit & revoked access for ${cleanPersonName(emp.name)}.`, 'success');
      } else {
        emp.offboardingStage = nextStage;
        global.AstraState.persistState({ snapshotLabel: `Moved ${emp.loginId} to ${nextStage}`, auditAction: 'EXIT_STAGE_MOVED', auditDetail: `${cleanPersonName(emp.name)} moved to ${nextStage}` });
        toast(`${cleanPersonName(emp.name)} moved to ${nextStage}.`, 'info');
      }
      redraw();
    }));

    document.querySelectorAll('[data-edit-emp-id]').forEach((btn) => btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-edit-emp-id');
      const emp = (global.AstraState.getState().employees || []).find((x) => x.id === targetId);
      if (!canEditEmployeeRecord(emp)) return toast('Only Susan Pereira can edit this record.', 'error');
      editingEmployeeId = targetId; redraw();
    }));

    const cancelEditBtn = document.getElementById('astra-cancel-edit-emp');
    if (cancelEditBtn) cancelEditBtn.addEventListener('click', () => { editingEmployeeId = null; redraw(); });

    const editEmpForm = document.getElementById('astra-edit-emp-form');
    if (editEmpForm) {
      editEmpForm.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const state = global.AstraState.getState();
        const fd = new FormData(editEmpForm);
        const targetId = fd.get('id');
        const emp = (state.employees || []).find((x) => x.id === targetId);
        const acc = (state.accounts || []).find((a) => a.id === targetId);
        if (!emp || !acc) return;
        if (!canEditEmployeeRecord(emp, state)) return toast('Only Susan Pereira can edit this record.', 'error');

        const nextLoginId = String(fd.get('loginId') || emp.loginId).trim();
        if ((state.accounts || []).some((a) => a.id !== targetId && a.loginId.toLowerCase() === nextLoginId.toLowerCase())) {
          return toast('That Login ID is already used by another employee.', 'error');
        }

        const nextName = cleanPersonName(fd.get('name') || emp.name);
        const susanMember = isSusanPerson(nextName, nextLoginId);
        let nextDept = String(fd.get('department') || '').trim();
        if (!susanMember && nextDept.toLowerCase() === 'hr') nextDept = 'Admin';
        if (susanMember) nextDept = 'HR';

        emp.name = nextName;
        emp.loginId = nextLoginId;
        emp.employeeCode = String(fd.get('employeeCode') || '').trim();
        emp.department = nextDept;
        emp.designation = String(fd.get('designation') || '').trim();
        emp.hierarchyLevel = String(fd.get('hierarchyLevel') || 'Employee').trim();
        emp.phase = normalizePhase(fd.get('phase'));
        emp.reportingManager = susanMember ? 'Rahul Pandit' : cleanPersonName(fd.get('reportingManager') || '');
        emp.status = String(fd.get('status') || 'Active').trim();
        emp.shiftStart = String(fd.get('shiftStart') || '09:00');
        emp.shiftEnd = String(fd.get('shiftEnd') || '18:30');
        emp.doj = String(fd.get('doj') || emp.doj);
        emp.email = String(fd.get('email') || '').trim();

        acc.loginId = nextLoginId;
        acc.role = susanMember ? 'hr' : String(fd.get('role') || acc.role);
        acc.hierarchyLevel = emp.hierarchyLevel;
        acc.offboarded = emp.status === 'Offboarded';

        const newPwd = String(fd.get('newPassword') || '').trim();
        if (newPwd) {
          const hashed = await global.AstraState.hashPasswordWithSalt(newPwd);
          acc.salt = hashed.salt; acc.passwordHash = hashed.hash;
        }
        if (state.session && state.session.userId === targetId) {
          state.session.loginId = acc.loginId; state.session.role = acc.role; state.session.hierarchyLevel = emp.hierarchyLevel;
        }

        global.AstraState.persistState({ snapshotLabel: `Updated profile: ${emp.name} (${emp.loginId})`, auditAction: 'PROFILE_UPDATED', auditDetail: `Edited user profile for ${emp.name} (${emp.loginId})` });
        editingEmployeeId = null;
        toast(`Updated profile for ${emp.name}.`, 'success');
        redraw();
      });
    }

    const loadValadBtn = document.getElementById('astra-load-valad-70');
    if (loadValadBtn) loadValadBtn.addEventListener('click', async () => { const added = await importValadPresetRoster({ render: renderFn }); toast(`Synced ${added} Valad employee(s).`, 'success'); });

    const importPasteBtn = document.getElementById('astra-import-pasted-roster');
    if (importPasteBtn) {
      importPasteBtn.addEventListener('click', async () => {
        const ta = document.getElementById('astra-roster-paste-input');
        const parsed = parseDelimitedRoster(ta ? ta.value : '');
        if (!parsed.rows.length) return toast('No roster rows found to import.', 'error');
        const state = global.AstraState.getState();
        const existingIds = new Set((state.accounts || []).map((a) => a.loginId));
        let count = 0;
        for (const r of parsed.rows) {
          const name = cleanPersonName(r.Name || r['Employee Name'] || Object.values(r)[0] || '');
          if (!name) continue;
          const levelVal = r['Hierarchy Level'] || r.Tier || 'Employee';
          await createEmployeeWithAccount(state, {
            name, employeeCode: r['Employee Code'] || r.Code || '', department: r.Department || r.Dept || 'Operations',
            designation: r.Designation || r.Role || 'Staff', hierarchyLevel: levelVal, phase: normalizePhase(r.Phase),
            reportingManager: cleanPersonName(r['Reporting Manager'] || r.Manager || ''), shiftStart: r['Shift Start'] || '09:00',
            shiftEnd: r['Shift End'] || '18:30', doj: r.DOJ || r['Date of Joining'] || todayLocalDateStr()
          }, 'valad123', existingIds, false);
          count += 1;
        }
        global.AstraState.persistState({ snapshotLabel: `Bulk imported ${count} staff`, auditAction: 'ROSTER_BULK_IMPORT', auditDetail: `Imported ${count} rows` });
        toast(`Imported ${count} staff record(s).`, 'success');
        redraw();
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
          toast(`Loaded ${file.name} into importer box.`, 'info');
        };
        reader.readAsText(file);
      });
    }

    const printHandoutsBtn = document.getElementById('astra-print-handouts');
    if (printHandoutsBtn) printHandoutsBtn.addEventListener('click', () => { if (typeof global.print === 'function') global.print(); });

    document.querySelectorAll('[data-cred-action]').forEach((btn) => btn.addEventListener('click', async () => {
      const empId = btn.getAttribute('data-emp-id');
      const action = btn.getAttribute('data-cred-action');
      const state = global.AstraState.getState();
      const acc = (state.accounts || []).find((a) => a.id === empId);
      if (!acc) return;
      if (action === 'reset') {
        const hashed = await global.AstraState.hashPasswordWithSalt('valad123');
        acc.salt = hashed.salt; acc.passwordHash = hashed.hash; acc.forcePasswordChange = true;
        global.AstraState.persistState({ snapshotLabel: `Reset password for ${acc.loginId}`, auditAction: 'PASSWORD_RESET', auditDetail: `Reset password for ${acc.loginId}` });
        toast(`Password reset for ${acc.loginId} (valad123).`, 'success');
      } else if (action === 'lock') {
        acc.locked = !acc.locked;
        global.AstraState.persistState({ snapshotLabel: `${acc.locked ? 'Locked' : 'Unlocked'} ${acc.loginId}`, auditAction: 'ACCOUNT_LOCK_TOGGLE', auditDetail: `${acc.loginId} locked=${acc.locked}` });
        toast(`${acc.loginId} is now ${acc.locked ? 'locked' : 'unlocked'}.`, 'info');
      } else if (action === 'offboard') {
        acc.offboarded = !acc.offboarded;
        const emp = (state.employees || []).find((x) => x.id === empId);
        if (emp) emp.status = acc.offboarded ? 'Offboarded' : 'Active';
        global.AstraState.persistState({ snapshotLabel: `${acc.offboarded ? 'Offboarded' : 'Re-activated'} ${acc.loginId}`, auditAction: 'ACCOUNT_OFFBOARD_TOGGLE', auditDetail: `${acc.loginId} offboarded=${acc.offboarded}` });
        toast(`${acc.loginId} status updated.`, 'info');
      }
      redraw();
    }));

    const clockInBtn = document.getElementById('astra-clock-in-btn');
    if (clockInBtn) clockInBtn.addEventListener('click', () => {
      const user = global.AstraRouter.getCurrentUser();
      if (!user) return;
      const res = clockInEmployee(user.userId, 'manual-swipe');
      toast(res.ok ? `Marked Present at ${res.record.clockInFormatted} (${res.record.status}).` : (res.error || 'Done'), res.ok ? 'success' : 'info');
      redraw();
    });

    const clockOutBtn = document.getElementById('astra-clock-out-btn');
    if (clockOutBtn) clockOutBtn.addEventListener('click', () => {
      const user = global.AstraRouter.getCurrentUser();
      if (!user) return;
      const res = clockOutEmployee(user.userId);
      if (res.ok) toast(`Clocked out at ${res.record.clockOutFormatted}.`, 'success');
      redraw();
    });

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
            records = parseDelimitedRoster(text).rows.map((r) => ({
              loginId: r.loginId || r.LoginId || r['Login ID'] || r.ID || '',
              name: cleanPersonName(r.name || r.Name || r.Employee || ''),
              activity: r.activity || r.status || r.State || 'Present',
              timestamp: r.timestamp || r.firstSeen || r.time || new Date().toISOString(),
              source: 'lan-9am-unlock'
            }));
          }
          const user = global.AstraRouter.getCurrentUser();
          const out = applyLanPresenceBatch(records, (user && user.loginId) || 'HR');
          toast(`LAN Presence synced: ${out.markedCount} marked Present (${out.updatedActivityCount} status updates).`, 'success');
          redraw();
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
          id: uid('lv'), employeeId: user.userId, loginId: user.loginId,
          employeeName: cleanPersonName((user.employee && user.employee.name) || user.loginId),
          leaveType: fd.get('leaveType'), fromDate: fd.get('fromDate'), toDate: fd.get('toDate'),
          reason: String(fd.get('reason') || '').trim(), status: 'Pending', decidedBy: null, decidedAt: null, createdAt: new Date().toISOString()
        };
        state.leaves.push(rec);
        global.AstraState.persistState({ snapshotLabel: `Leave requested by ${rec.loginId}`, auditAction: 'LEAVE_REQUESTED', auditDetail: `${rec.employeeName} requested ${rec.leaveType}` });
        toast('Leave request submitted.', 'success');
        redraw();
      });
    }

    document.querySelectorAll('[data-leave-id][data-leave-decision]').forEach((btn) => btn.addEventListener('click', () => {
      if (!global.AstraRouter.canApproveLeave()) return;
      const state = global.AstraState.getState();
      const actor = global.AstraRouter.getCurrentUser(state);
      const lv = (state.leaves || []).find((x) => x.id === btn.getAttribute('data-leave-id'));
      if (!lv || lv.status !== 'Pending') return;
      lv.status = btn.getAttribute('data-leave-decision');
      lv.decidedBy = (actor && actor.loginId) || 'HR/Manager';
      lv.decidedAt = new Date().toISOString();
      global.AstraState.persistState({ snapshotLabel: `Leave ${lv.status} for ${lv.loginId}`, auditAction: 'LEAVE_DECISION', auditDetail: `${lv.loginId} leave ${lv.id} ${lv.status}` });
      toast(`Leave ${lv.status.toLowerCase()} for ${cleanPersonName(lv.employeeName)}.`, 'success');
      redraw();
    }));

    const susanOutlookForm = document.getElementById('astra-susan-outlook-form');
    if (susanOutlookForm) {
      susanOutlookForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (!isSusanActor()) return toast('Only Susan Pereira can connect Outlook notifications.', 'error');
        const state = global.AstraState.getState();
        const email = String(new FormData(susanOutlookForm).get('outlookEmail') || '').trim();
        state.susanOutlook = Object.assign({ connected: true, email, notifyOnSubmission: true, notifyOnApproval: true, outboxLog: [] }, state.susanOutlook || {}, { connected: true, email });
        global.AstraState.persistState({ snapshotLabel: `Connected Susan Outlook (${email})`, auditAction: 'SUSAN_OUTLOOK_CONNECTED', auditDetail: `Connected ${email}` });
        toast(`Connected Susan's Outlook (${email}).`, 'success');
        redraw();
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
        const empName = cleanPersonName((user.employee && user.employee.name) || user.loginId);
        const rType = String(fd.get('resignationType') || 'Serving the Whole Notice Period');
        const calc = computeNoticePeriodDetails(user.employee || {}, rType, todayLocalDateStr(), state);
        const rec = {
          id: uid('res'), employeeId: user.userId, loginId: user.loginId, employeeName: empName,
          resignationType: rType, lastWorkingDay: calc.lastWorkingDay, requestedLwd: calc.lastWorkingDay,
          reason: String(fd.get('reason') || '').trim(), status: 'Pending', decidedBy: null, decidedAt: null, createdAt: new Date().toISOString()
        };
        state.resignations.push(rec);
        const mail = queueSusanOutlookNotification(state, `[VITS Astra HRMS] Resignation Request: ${empName} (${rType})`, `${empName} (${user.loginId}) submitted "${rType}". LWD: ${calc.lastWorkingDay}. Reason: ${rec.reason}`);
        global.AstraState.persistState({ snapshotLabel: `Resignation submitted by ${user.loginId}`, auditAction: 'RESIGNATION_SUBMITTED', auditDetail: `${empName} submitted ${rType} (LWD: ${calc.lastWorkingDay})` });
        toast(mail ? `Resignation submitted (LWD: ${calc.lastWorkingDay}) & sent to Susan's Outlook (${mail.to}).` : `Resignation submitted. Last Working Day: ${calc.lastWorkingDay}.`, 'success');
        redraw();
      });
    }

    document.querySelectorAll('[data-resign-id][data-resign-decision]').forEach((btn) => btn.addEventListener('click', () => {
      if (!isSusanActor()) return toast('Only Susan Pereira (Sus.Pe) can approve or reject resignations.', 'error');
      const decision = btn.getAttribute('data-resign-decision');
      const state = global.AstraState.getState();
      const item = (state.resignations || []).find((x) => x.id === btn.getAttribute('data-resign-id'));
      if (!item || item.status !== 'Pending') return;
      if (decision === 'Approved') {
        const emp = (state.employees || []).find((x) => x.id === item.employeeId);
        offboardPopupDraft = { mode: 'resign_approve', employeeId: item.employeeId, resignationId: item.id, employeeName: cleanPersonName(item.employeeName), exitType: item.resignationType || 'Serving the Whole Notice Period', notes: item.reason || '' };
        if (emp) redraw();
        return;
      }
      item.status = 'Rejected'; item.decidedBy = 'Susan Pereira (Sus.Pe)'; item.decidedAt = new Date().toISOString();
      queueSusanOutlookNotification(state, `[VITS Astra HRMS] Resignation Rejected: ${cleanPersonName(item.employeeName)}`, `Marked ${cleanPersonName(item.employeeName)}'s (${item.resignationType}) resignation as Rejected.`);
      global.AstraState.persistState({ snapshotLabel: `Resignation Rejected by Susan: ${item.loginId}`, auditAction: 'RESIGNATION_DECISION', auditDetail: `Rejected ${cleanPersonName(item.employeeName)} (${item.resignationType})` });
      toast('Resignation rejected by Susan Pereira.', 'success');
      redraw();
    }));
  }

  global.AstraHrCore = {
    VALAD_ROSTER_PRESET, RESIGNATION_TYPES, EMPLOYEE_PHASES,
    cleanPersonName, normalizePhase, getAllHolidays, parseHolidayFileContent, addHolidaysFromFileContent,
    computeNoticePeriodDetails, undoOffboardingAction,
    reconcileRosterState, getInitials, getUpcomingHolidays, setDirectorySubTab, getDirectorySubTab,
    canEditEmployeeRecord, canEditUserProfiles, canRemoveEmployees, generateLoginIdFromName,
    todayLocalDateStr, formatTimeAmPm, evaluateArrivalStatus, createEmployeeWithAccount,
    ensureValadRosterBootstrapped, importValadPresetRoster, removeEmployeeFromSystem,
    applyLanPresenceBatch, changeUserPassword, clockInEmployee, loginUser, clockOutEmployee,
    signOutUser, parseDelimitedRoster, renderLoginView, renderDirectoryAndImportView,
    renderCredentialsView, renderAttendanceView, renderLeaveTrackerView, renderResignationsView,
    renderTeamView, bindHrCoreEvents
  };
})(window);
