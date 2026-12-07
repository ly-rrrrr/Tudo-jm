import { useApp } from '../context/AppContext.jsx';
import { formatHeaderDate, getRelativeBadge, isTodayStr } from '../utils/dateUtils.js';
import { startWindowDrag, hideDesktopWindow, isTauri } from '../utils/desktop.js';
import './TitleBar.css';

export default function TitleBar() {
  const { state, dispatch, togglePin, toggleMiniMode, getTasksForDate } = useApp();
  const { selectedDate, isPinned, isMiniMode, showCalendar, showSettings } = state;

  const tasks = getTasksForDate(selectedDate);
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.completed).length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const allDone = total > 0 && doneCount === total;

  const relBadge = getRelativeBadge(selectedDate);
  const isToday = isTodayStr(selectedDate);

  // SVG progress ring geometry (r = 7.5 => circumference ~ 47.12)
  const radius = 7.5;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (pct / 100) * circumference;

  const handleDragMouseDown = (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('button')) return;
    startWindowDrag();
  };

  const handleClose = () => {
    if (isTauri()) {
      hideDesktopWindow();
    } else {
      dispatch({
        type: 'UPDATE_SETTINGS',
        settings: {},
      });
    }
  };

  return (
    <header class={`titlebar ${isMiniMode ? 'mini' : ''}`} onMouseDown={handleDragMouseDown}>
      <div class="titlebar-left">
        {!isMiniMode && (
          <button
            class="nav-arrow-btn"
            onClick={() => dispatch({ type: 'STEP_DATE', delta: -1 })}
            title="前一天 (Alt + ←)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        <button
          class={`date-trigger-btn ${showCalendar ? 'active' : ''}`}
          onClick={() => !isMiniMode && dispatch({ type: 'TOGGLE_CALENDAR' })}
          title={isMiniMode ? formatHeaderDate(selectedDate) : '点击打开迷你月历'}
        >
          <span class="date-text">{formatHeaderDate(selectedDate)}</span>
          {relBadge && (
            <span class={`date-badge ${isToday ? 'today' : ''}`}>{relBadge}</span>
          )}
        </button>

        {!isMiniMode && (
          <button
            class="nav-arrow-btn"
            onClick={() => dispatch({ type: 'STEP_DATE', delta: 1 })}
            title="后一天 (Alt + →)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}

        {!isMiniMode && !isToday && (
          <button
            class="back-today-chip"
            onClick={() => dispatch({ type: 'GO_TODAY' })}
            title="回到今天 (Alt + T)"
          >
            回今天
          </button>
        )}
      </div>

      <div class="titlebar-right">
        {total > 0 && (
          <div
            class={`progress-pill ${allDone ? 'all-done' : ''}`}
            title={`今日进度：已完成 ${doneCount} / ${total}`}
          >
            <svg class="progress-ring" width="18" height="18" viewBox="0 0 20 20">
              <circle
                class="progress-ring-bg"
                cx="10"
                cy="10"
                r={radius}
                fill="none"
                stroke-width="2.5"
              />
              <circle
                class="progress-ring-fill"
                cx="10"
                cy="10"
                r={radius}
                fill="none"
                stroke-width="2.5"
                stroke-dasharray={circumference}
                stroke-dashoffset={strokeOffset}
                stroke-linecap="round"
              />
            </svg>
            <span class="progress-count">
              {allDone ? '✨ 达成' : `${doneCount}/${total}`}
            </span>
          </div>
        )}

        <button
          class={`icon-tool-btn ${isMiniMode ? 'active' : ''}`}
          onClick={toggleMiniMode}
          title={isMiniMode ? '展开完整视图 (Ctrl+M)' : '紧凑迷你模式 (Ctrl+M)'}
        >
          {isMiniMode ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="4 14 10 14 10 20" />
              <polyline points="20 10 14 10 14 4" />
              <line x1="14" y1="10" x2="21" y2="3" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          )}
        </button>

        <button
          class={`icon-tool-btn pin-btn ${isPinned ? 'pinned' : ''}`}
          onClick={togglePin}
          title={isPinned ? '已钉在桌面最前 (Ctrl+P)' : '钉在桌面最前 (Ctrl+P)'}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 17v5" />
            <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1 1 1 0 0 1 1 1z" />
          </svg>
        </button>

        {!isMiniMode && (
          <button
            class={`icon-tool-btn ${showSettings ? 'active' : ''}`}
            onClick={() => dispatch({ type: 'TOGGLE_SETTINGS' })}
            title="偏好设置"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        )}

        {isTauri() && (
          <button
            class="icon-tool-btn close-btn"
            onClick={handleClose}
            title="收起到托盘 (Ctrl+Shift+T 随时呼出)"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </header>
  );
}
