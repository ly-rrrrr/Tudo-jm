const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateStr(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

export function firstDayOfMonth(year, month, firstDayOfWeek = 1) {
  let dow = new Date(year, month, 1).getDay();
  dow = (dow - firstDayOfWeek + 7) % 7;
  return dow;
}

export function getMonthGrid(year, month, firstDayOfWeek = 1) {
  const totalDays = daysInMonth(year, month);
  const startOffset = firstDayOfMonth(year, month, firstDayOfWeek);
  const todayStr = toDateStr(today());
  const cells = [];

  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const prevDays = daysInMonth(prevYear, prevMonth);

  for (let i = startOffset - 1; i >= 0; i--) {
    const day = prevDays - i;
    const date = new Date(prevYear, prevMonth, day);
    const dateStr = toDateStr(date);
    cells.push({
      date,
      dateStr,
      day,
      isCurrentMonth: false,
      isToday: dateStr === todayStr,
    });
  }

  for (let day = 1; day <= totalDays; day++) {
    const date = new Date(year, month, day);
    const dateStr = toDateStr(date);
    cells.push({
      date,
      dateStr,
      day,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
    });
  }

  const targetCount = cells.length <= 35 ? 35 : 42;
  const remaining = targetCount - cells.length;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;
  for (let day = 1; day <= remaining; day++) {
    const date = new Date(nextYear, nextMonth, day);
    const dateStr = toDateStr(date);
    cells.push({
      date,
      dateStr,
      day,
      isCurrentMonth: false,
      isToday: dateStr === todayStr,
    });
  }

  return cells;
}

export function addMonths(date, n) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
}

export function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

export function isTodayStr(dateStr) {
  return dateStr === toDateStr(today());
}

export function getRelativeBadge(dateStr) {
  const t = today();
  const todayStr = toDateStr(t);
  if (dateStr === todayStr) return '今天';
  if (dateStr === toDateStr(addDays(t, 1))) return '明天';
  if (dateStr === toDateStr(addDays(t, -1))) return '昨天';
  return '';
}

export function formatHeaderDate(dateStr) {
  const d = parseDateStr(dateStr);
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const wd = WEEKDAYS_ZH[d.getDay()];
  return `${m}月${day}日 ${wd}`;
}

export function formatMonthYearZh(date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
}

export function formatShortDateZh(dateStr) {
  const rel = getRelativeBadge(dateStr);
  if (rel) return rel;
  const d = parseDateStr(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 6) return '夜深啦，注意休息';
  if (h < 11) return '早安，开启轻快一天';
  if (h < 14) return '午安，记得补充能量';
  if (h < 18) return '下午好，专注当下小事';
  return '晚上好，温柔收尾今天';
}
