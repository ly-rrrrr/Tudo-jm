import { useState, useEffect } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import { getGreeting, isTodayStr } from '../utils/dateUtils.js';
import TaskItem from './TaskItem.jsx';
import './TaskSection.css';

export default function TaskSection() {
  const { state, dispatch, getTasksForDate } = useApp();
  const [showCompleted, setShowCompleted] = useState(false);
  const [miniHoldId, setMiniHoldId] = useState(null);

  const tasks = getTasksForDate(state.selectedDate);
  const incomplete = tasks.filter((t) => !t.completed);
  const complete = tasks.filter((t) => t.completed);

  // Hold just-completed task briefly in mini mode so confetti burst finishes smoothly
  useEffect(() => {
    if (!state.isMiniMode || !state.lastCompletedId) return;
    setMiniHoldId(state.lastCompletedId);
    const t = setTimeout(() => setMiniHoldId(null), 540);
    return () => clearTimeout(t);
  }, [state.lastCompletedId, state.isMiniMode]);

  if (state.isMiniMode) {
    const heldTask = miniHoldId ? state.tasks[miniHoldId] : null;
    const highFirst = incomplete.find((t) => t.priority === 'high');
    const focusTask =
      heldTask && heldTask.date === state.selectedDate
        ? heldTask
        : highFirst || incomplete[0] || null;
    const remainingCount = Math.max(0, incomplete.length - (focusTask && !focusTask.completed ? 1 : 0));

    return (
      <div class="mini-focus-wrap">
        {focusTask ? (
          <TaskItem key={focusTask.id} task={focusTask} compact extraCount={remainingCount} />
        ) : (
          <div class="mini-empty-pill">
            <span>{tasks.length > 0 ? '🎉 今日小目标已全部搞定！' : '✨ 暂无待办，在上方顺手记一笔吧'}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <section class="task-section">
      {tasks.length === 0 ? (
        <div
          class="task-empty-card"
          onClick={() => dispatch({ type: 'FOCUS_INPUT' })}
        >
          <div class="empty-cup-icon" aria-hidden="true">🍵</div>
          <p class="empty-greeting">
            {isTodayStr(state.selectedDate) ? getGreeting() : '这一天还没有安排'}
          </p>
          <p class="empty-sub">在上方输入小目标，敲回车即刻记录 ✨</p>
        </div>
      ) : (
        <>
          {incomplete.length === 0 && complete.length > 0 && (
            <div class="all-done-banner">
              <span class="all-done-emoji">🎉</span>
              <div class="all-done-copy">
                <strong>太棒啦，今天的小目标全部搞定！</strong>
                <span>给自己倒杯热茶休息一下吧</span>
              </div>
            </div>
          )}

          {incomplete.length > 0 && (
            <div class="task-active-list">
              {incomplete.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          )}

          {complete.length > 0 && (
            <div class="completed-drawer">
              <div class="completed-drawer-bar">
                <button
                  type="button"
                  class="completed-toggle-btn"
                  onClick={() => setShowCompleted((v) => !v)}
                >
                  <svg
                    class={`completed-chevron ${showCompleted ? 'open' : ''}`}
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                  <span>已完成 ({complete.length})</span>
                </button>

                <button
                  type="button"
                  class="clear-completed-btn"
                  onClick={() => dispatch({ type: 'CLEAR_COMPLETED' })}
                  title="清理今日已完成项"
                >
                  清理
                </button>
              </div>

              {showCompleted && (
                <div class="completed-items-list">
                  {complete.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
