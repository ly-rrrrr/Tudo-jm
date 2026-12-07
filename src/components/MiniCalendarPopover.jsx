import { useState, useEffect } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import {
  parseDateStr,
  getMonthGrid,
  addMonths,
  formatMonthYearZh,
  formatShortDateZh,
} from '../utils/dateUtils.js';
import './MiniCalendarPopover.css';

const HEADERS_MON = ['一', '二', '三', '四', '五', '六', '日'];
const HEADERS_SUN = ['日', '一', '二', '三', '四', '五', '六'];

export default function MiniCalendarPopover() {
  const { state, dispatch, getTasksForDate } = useApp();
  const [viewMonth, setViewMonth] = useState(() => parseDateStr(state.selectedDate));

  useEffect(() => {
    if (state.showCalendar) {
      setViewMonth(parseDateStr(state.selectedDate));
    }
  }, [state.showCalendar, state.selectedDate]);

  if (!state.showCalendar || state.isMiniMode) return null;

  const firstDay = state.settings.firstDayOfWeek ?? 1;
  const cells = getMonthGrid(viewMonth.getFullYear(), viewMonth.getMonth(), firstDay);
  const weekdayLabels = firstDay === 1 ? HEADERS_MON : HEADERS_SUN;

  // Find up to 4 recent dates with tasks or notes
  const recentDates = Object.values(state.dayPlans)
    .filter((p) => p && ((p.tasks && p.tasks.length > 0) || (p.notes && p.notes.trim())))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  return (
    <div
      class="popover-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) dispatch({ type: 'CLOSE_CALENDAR' });
      }}
    >
      <div class="mini-cal-card">
        <div class="mini-cal-header">
          <button
            type="button"
            class="cal-step-btn"
            onClick={() => setViewMonth((d) => addMonths(d, -1))}
          >
            ‹
          </button>
          <span class="mini-cal-title">{formatMonthYearZh(viewMonth)}</span>
          <button
            type="button"
            class="cal-step-btn"
            onClick={() => setViewMonth((d) => addMonths(d, 1))}
          >
            ›
          </button>
          <button
            type="button"
            class="cal-today-btn"
            onClick={() => dispatch({ type: 'GO_TODAY' })}
          >
            今天
          </button>
        </div>

        <div class="mini-cal-weekdays">
          {weekdayLabels.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>

        <div class="mini-cal-grid">
          {cells.map((cell) => {
            const tasks = getTasksForDate(cell.dateStr);
            const hasIncomplete = tasks.some((t) => !t.completed);
            const allCompleted = tasks.length > 0 && !hasIncomplete;
            const hasNote = Boolean(state.dayPlans[cell.dateStr]?.notes?.trim());
            const isSelected = cell.dateStr === state.selectedDate;

            return (
              <button
                key={cell.dateStr}
                type="button"
                class={`cal-day-btn ${!cell.isCurrentMonth ? 'muted' : ''} ${cell.isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                onClick={() => dispatch({ type: 'SELECT_DATE', dateStr: cell.dateStr })}
              >
                <span class="cal-day-num">{cell.day}</span>
                <span class="cal-day-dots">
                  {hasIncomplete && <i class="dot-todo" />}
                  {allCompleted && <i class="dot-done" />}
                  {hasNote && <i class="dot-note" />}
                </span>
              </button>
            );
          })}
        </div>

        {recentDates.length > 0 && (
          <div class="mini-cal-recent">
            <span class="recent-label">足迹</span>
            <div class="recent-chips">
              {recentDates.map((p) => (
                <button
                  key={p.date}
                  type="button"
                  class={`recent-chip ${p.date === state.selectedDate ? 'active' : ''}`}
                  onClick={() => dispatch({ type: 'SELECT_DATE', dateStr: p.date })}
                >
                  {formatShortDateZh(p.date)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
