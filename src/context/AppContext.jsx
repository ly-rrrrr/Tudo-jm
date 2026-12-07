import { createContext } from 'preact';
import { useContext, useReducer, useEffect, useCallback, useRef } from 'preact/hooks';
import { today, toDateStr, parseDateStr, addDays } from '../utils/dateUtils.js';
import { generateId } from '../utils/id.js';
import {
  loadTasks,
  saveTasks,
  loadDayPlans,
  saveDayPlans,
  loadSettings,
  saveSettings,
  loadUIState,
  saveUIState,
} from '../utils/storage.js';
import {
  setWindowPinned,
  setWindowMiniMode,
  setWindowAutoHide,
} from '../utils/desktop.js';

export const AppContext = createContext(null);

const defaultSettings = {
  firstDayOfWeek: 1,
  autoHideOnBlur: false,
  autoJumpTodayOnWake: true,
  noteExpanded: true,
  celebrationSparkles: true,
};

export function parseQuickTaskInput(raw, fallbackPriority = 'medium') {
  let text = raw.trim();
  if (!text) return null;

  let priority = fallbackPriority;
  let startTime = '';
  let endTime = '';

  // Priority shorthand at start or end: !! / !1 -> high, !2 -> medium, !3 / ~ -> low
  const highRe = /(?:^(?:!!|！！|!1|！1)\s*|\s+(?:!!|！！|!1|！1)$)/;
  const lowRe = /(?:^(?:!3|！3|~)\s*|\s+(?:!3|！3|~)$)/;
  const medRe = /(?:^(?:!2|！2)\s*|\s+(?:!2|！2)$)/;

  if (highRe.test(text)) {
    const cleaned = text.replace(highRe, '').trim();
    if (cleaned) {
      priority = 'high';
      text = cleaned;
    }
  } else if (lowRe.test(text)) {
    const cleaned = text.replace(lowRe, '').trim();
    if (cleaned) {
      priority = 'low';
      text = cleaned;
    }
  } else if (medRe.test(text)) {
    const cleaned = text.replace(medRe, '').trim();
    if (cleaned) {
      priority = 'medium';
      text = cleaned;
    }
  }

  // Optional leading time prefix: "14:30 开会" or "09:00-10:00 晨会"
  const timeMatch = text.match(/^(\d{1,2}:\d{2})(?:\s*[-~～]\s*(\d{1,2}:\d{2}))?\s+(.+)$/);
  if (timeMatch) {
    const padTime = (t) => {
      const [h, m] = t.split(':').map(Number);
      if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      }
      return '';
    };
    const st = padTime(timeMatch[1]);
    const et = timeMatch[2] ? padTime(timeMatch[2]) : '';
    if (st && timeMatch[3].trim()) {
      startTime = st;
      endTime = et;
      text = timeMatch[3].trim();
    }
  }

  return {
    title: text,
    priority,
    startTime,
    endTime,
  };
}

const initialState = {
  selectedDate: toDateStr(today()),
  tasks: {},
  dayPlans: {},
  settings: defaultSettings,
  isPinned: false,
  isMiniMode: false,
  showCalendar: false,
  showSettings: false,
  focusSeq: 1,
  lastCompletedId: null,
  toast: null,
  undoSnapshot: null,
};

const NEXT_PRIORITY = {
  medium: 'high',
  high: 'low',
  low: 'medium',
};

function reducer(state, action) {
  switch (action.type) {
    case 'HYDRATE': {
      const settings = { ...defaultSettings, ...(action.settings || {}) };
      const isPinned = Boolean(action.uiState?.isPinned);
      return {
        ...state,
        tasks: action.tasks || {},
        dayPlans: action.dayPlans || {},
        settings,
        isPinned,
        selectedDate: toDateStr(today()),
      };
    }

    case 'SELECT_DATE':
      return {
        ...state,
        selectedDate: action.dateStr,
        showCalendar: false,
      };

    case 'STEP_DATE': {
      const next = addDays(parseDateStr(state.selectedDate), action.delta);
      return {
        ...state,
        selectedDate: toDateStr(next),
      };
    }

    case 'GO_TODAY':
      return {
        ...state,
        selectedDate: toDateStr(today()),
        showCalendar: false,
      };

    case 'ADD_TASK': {
      const dateStr = action.dateStr || state.selectedDate;
      const now = new Date().toISOString();
      const task = {
        id: generateId(),
        title: action.task.title,
        date: dateStr,
        priority: action.task.priority || 'medium',
        startTime: action.task.startTime || '',
        endTime: action.task.endTime || '',
        category: action.task.category || '',
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      const tasks = { ...state.tasks, [task.id]: task };
      const plan = state.dayPlans[dateStr];
      const dayPlans = {
        ...state.dayPlans,
        [dateStr]: {
          ...plan,
          id: plan?.id || generateId(),
          date: dateStr,
          notes: plan?.notes || '',
          tasks: [...(plan?.tasks || []), task.id],
          createdAt: plan?.createdAt || now,
          updatedAt: now,
        },
      };
      return { ...state, tasks, dayPlans };
    }

    case 'UPDATE_TASK': {
      const existing = state.tasks[action.taskId];
      if (!existing) return state;
      const updated = {
        ...existing,
        ...action.updates,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...state,
        tasks: { ...state.tasks, [action.taskId]: updated },
      };
    }

    case 'TOGGLE_COMPLETE': {
      const existing = state.tasks[action.taskId];
      if (!existing) return state;
      const nextCompleted = !existing.completed;
      const now = new Date().toISOString();
      const updated = {
        ...existing,
        completed: nextCompleted,
        completedAt: nextCompleted ? now : null,
        updatedAt: now,
      };
      return {
        ...state,
        tasks: { ...state.tasks, [action.taskId]: updated },
        lastCompletedId: nextCompleted ? action.taskId : null,
      };
    }

    case 'CYCLE_PRIORITY': {
      const existing = state.tasks[action.taskId];
      if (!existing) return state;
      const nextPrio = NEXT_PRIORITY[existing.priority] || 'medium';
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.taskId]: {
            ...existing,
            priority: nextPrio,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    }

    case 'DELETE_TASK': {
      const task = state.tasks[action.taskId];
      if (!task) return state;
      const snapshot = { tasks: state.tasks, dayPlans: state.dayPlans };
      const newTasks = { ...state.tasks };
      delete newTasks[action.taskId];
      const plan = state.dayPlans[task.date];
      const dayPlans = { ...state.dayPlans };
      if (plan) {
        dayPlans[task.date] = {
          ...plan,
          tasks: (plan.tasks || []).filter((id) => id !== action.taskId),
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ...state,
        tasks: newTasks,
        dayPlans,
        undoSnapshot: snapshot,
        toast: { id: Date.now(), text: `已移除「${task.title.slice(0, 12)}${task.title.length > 12 ? '…' : ''}」`, canUndo: true },
      };
    }

    case 'CLEAR_COMPLETED': {
      const dateStr = action.dateStr || state.selectedDate;
      const plan = state.dayPlans[dateStr];
      if (!plan || !plan.tasks) return state;
      const completedIds = plan.tasks.filter((id) => state.tasks[id]?.completed);
      if (completedIds.length === 0) return state;

      const snapshot = { tasks: state.tasks, dayPlans: state.dayPlans };
      const newTasks = { ...state.tasks };
      completedIds.forEach((id) => delete newTasks[id]);
      const dayPlans = {
        ...state.dayPlans,
        [dateStr]: {
          ...plan,
          tasks: plan.tasks.filter((id) => !completedIds.includes(id)),
          updatedAt: new Date().toISOString(),
        },
      };
      return {
        ...state,
        tasks: newTasks,
        dayPlans,
        undoSnapshot: snapshot,
        toast: { id: Date.now(), text: `已清理 ${completedIds.length} 项已完成任务`, canUndo: true },
      };
    }

    case 'ROLLOVER_OVERDUE': {
      const targetDate = toDateStr(today());
      const now = new Date().toISOString();
      const targetIdsToMove = [];

      for (const [d, plan] of Object.entries(state.dayPlans)) {
        if (d >= targetDate || !plan?.tasks) continue;
        for (const id of plan.tasks) {
          const t = state.tasks[id];
          if (t && !t.completed) {
            if (!action.taskId || action.taskId === id) {
              targetIdsToMove.push({ id, fromDate: d });
            }
          }
        }
      }

      if (targetIdsToMove.length === 0) return state;

      const snapshot = { tasks: state.tasks, dayPlans: state.dayPlans };
      const newTasks = { ...state.tasks };
      const newDayPlans = { ...state.dayPlans };

      for (const { id, fromDate } of targetIdsToMove) {
        newTasks[id] = {
          ...newTasks[id],
          date: targetDate,
          updatedAt: now,
        };
        const oldPlan = newDayPlans[fromDate];
        if (oldPlan) {
          newDayPlans[fromDate] = {
            ...oldPlan,
            tasks: (oldPlan.tasks || []).filter((tid) => tid !== id),
            updatedAt: now,
          };
        }
      }

      const todayPlan = newDayPlans[targetDate];
      const existingTodayIds = todayPlan?.tasks || [];
      const movedIds = targetIdsToMove.map((item) => item.id).filter((id) => !existingTodayIds.includes(id));

      newDayPlans[targetDate] = {
        ...todayPlan,
        id: todayPlan?.id || generateId(),
        date: targetDate,
        notes: todayPlan?.notes || '',
        tasks: [...movedIds, ...existingTodayIds],
        createdAt: todayPlan?.createdAt || now,
        updatedAt: now,
      };

      return {
        ...state,
        selectedDate: targetDate,
        tasks: newTasks,
        dayPlans: newDayPlans,
        undoSnapshot: snapshot,
        toast: {
          id: Date.now(),
          text: `✨ 已将 ${movedIds.length} 项待办顺延到今天`,
          canUndo: true,
        },
      };
    }

    case 'UNDO': {
      if (!state.undoSnapshot) return state;
      return {
        ...state,
        tasks: state.undoSnapshot.tasks,
        dayPlans: state.undoSnapshot.dayPlans,
        undoSnapshot: null,
        toast: { id: Date.now(), text: '已恢复刚才的操作', canUndo: false },
      };
    }

    case 'DISMISS_TOAST':
      return { ...state, toast: null };

    case 'SAVE_NOTE': {
      const dateStr = action.dateStr || state.selectedDate;
      const now = new Date().toISOString();
      const plan = state.dayPlans[dateStr];
      const dayPlans = {
        ...state.dayPlans,
        [dateStr]: {
          ...plan,
          id: plan?.id || generateId(),
          date: dateStr,
          notes: action.notes,
          tasks: plan?.tasks || [],
          createdAt: plan?.createdAt || now,
          updatedAt: now,
        },
      };
      return { ...state, dayPlans };
    }

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.settings },
      };

    case 'SET_PINNED':
      return { ...state, isPinned: action.pinned };

    case 'SET_MINI_MODE':
      return {
        ...state,
        isMiniMode: action.mini,
        showCalendar: false,
        showSettings: false,
      };

    case 'TOGGLE_CALENDAR':
      return {
        ...state,
        showCalendar: !state.showCalendar,
        showSettings: false,
      };

    case 'CLOSE_CALENDAR':
      return { ...state, showCalendar: false };

    case 'TOGGLE_SETTINGS':
      return {
        ...state,
        showSettings: !state.showSettings,
        showCalendar: false,
      };

    case 'CLOSE_SETTINGS':
      return { ...state, showSettings: false };

    case 'WAKEUP': {
      const nextDate = state.settings.autoJumpTodayOnWake
        ? toDateStr(today())
        : state.selectedDate;
      return {
        ...state,
        selectedDate: nextDate,
        showCalendar: false,
        showSettings: false,
        focusSeq: state.focusSeq + 1,
      };
    }

    case 'FOCUS_INPUT':
      return { ...state, focusSeq: state.focusSeq + 1 };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const debounceRef = useRef(null);
  const normalHeightRef = useRef(584);
  const hydratedRef = useRef(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const tasks = loadTasks();
    const dayPlans = loadDayPlans();
    const savedSettings = loadSettings();
    const uiState = loadUIState();
    dispatch({
      type: 'HYDRATE',
      tasks,
      dayPlans,
      settings: savedSettings,
      uiState,
    });
    hydratedRef.current = true;

    const mergedSettings = { ...defaultSettings, ...(savedSettings || {}) };
    setWindowAutoHide(Boolean(mergedSettings.autoHideOnBlur));
    if (uiState?.isPinned) {
      setWindowPinned(true);
    }
  }, []);

  // Persist to localStorage (debounced)
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveTasks(state.tasks);
      saveDayPlans(state.dayPlans);
      saveSettings(state.settings);
      saveUIState({
        selectedDate: state.selectedDate,
        isPinned: state.isPinned,
      });
    }, 180);
    return () => clearTimeout(debounceRef.current);
  }, [state.tasks, state.dayPlans, state.settings, state.selectedDate, state.isPinned]);

  // Immediate flush on visibilitychange
  const stateRef = useRef(state);
  stateRef.current = state;
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && hydratedRef.current) {
        const s = stateRef.current;
        saveTasks(s.tasks);
        saveDayPlans(s.dayPlans);
        saveSettings(s.settings);
        saveUIState({
          selectedDate: s.selectedDate,
          isPinned: s.isPinned,
        });
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (!state.toast) return;
    const timer = setTimeout(() => {
      dispatch({ type: 'DISMISS_TOAST' });
    }, 3600);
    return () => clearTimeout(timer);
  }, [state.toast]);

  // Sync auto-hide setting to Tauri backend
  useEffect(() => {
    setWindowAutoHide(Boolean(state.settings.autoHideOnBlur));
  }, [state.settings.autoHideOnBlur]);

  // Toggle Pin helper
  const togglePin = useCallback(() => {
    const next = !stateRef.current.isPinned;
    dispatch({ type: 'SET_PINNED', pinned: next });
    setWindowPinned(next);
  }, []);

  // Toggle Mini Mode helper
  const toggleMiniMode = useCallback(() => {
    const curMini = stateRef.current.isMiniMode;
    if (!curMini && window.innerHeight > 300) {
      normalHeightRef.current = window.innerHeight;
    }
    const nextMini = !curMini;
    dispatch({ type: 'SET_MINI_MODE', mini: nextMini });
    setWindowMiniMode(nextMini, normalHeightRef.current);
  }, []);

  // Listen to Tauri wakeup & tray pin events
  useEffect(() => {
    const onWakeup = () => dispatch({ type: 'WAKEUP' });
    const onPinSync = (e) => {
      dispatch({ type: 'SET_PINNED', pinned: Boolean(e.detail) });
    };
    window.addEventListener('tudo-wakeup', onWakeup);
    window.addEventListener('tudo-pin-sync', onPinSync);
    return () => {
      window.removeEventListener('tudo-wakeup', onWakeup);
      window.removeEventListener('tudo-pin-sync', onPinSync);
    };
  }, []);

  // Global keyboard shortcuts inside window
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA';

      if (e.key === 'Escape') {
        if (stateRef.current.showCalendar) {
          dispatch({ type: 'CLOSE_CALENDAR' });
          return;
        }
        if (stateRef.current.showSettings) {
          dispatch({ type: 'CLOSE_SETTINGS' });
          return;
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        dispatch({ type: 'FOCUS_INPUT' });
      } else if (!isEditing && e.key === '/') {
        e.preventDefault();
        dispatch({ type: 'FOCUS_INPUT' });
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMiniMode();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        togglePin();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !isEditing && stateRef.current.undoSnapshot) {
        e.preventDefault();
        dispatch({ type: 'UNDO' });
      } else if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        dispatch({ type: 'STEP_DATE', delta: -1 });
      } else if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        dispatch({ type: 'STEP_DATE', delta: 1 });
      } else if (e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        dispatch({ type: 'GO_TODAY' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleMiniMode, togglePin]);

  const getTasksForDate = useCallback(
    (dateStr) => {
      const plan = state.dayPlans[dateStr];
      if (!plan || !plan.tasks) return [];
      return plan.tasks.map((id) => state.tasks[id]).filter(Boolean);
    },
    [state.dayPlans, state.tasks]
  );

  const getOverdueTasks = useCallback(() => {
    const overdue = [];
    const todayStr = toDateStr(today());
    for (const [d, plan] of Object.entries(state.dayPlans)) {
      if (d >= todayStr || !plan?.tasks) continue;
      for (const id of plan.tasks) {
        const t = state.tasks[id];
        if (t && !t.completed) {
          overdue.push(t);
        }
      }
    }
    return overdue.sort((a, b) => a.date.localeCompare(b.date));
  }, [state.dayPlans, state.tasks]);

  const value = {
    state,
    dispatch,
    togglePin,
    toggleMiniMode,
    getTasksForDate,
    getOverdueTasks,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
