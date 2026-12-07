import { useState } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import { formatShortDateZh, isTodayStr } from '../utils/dateUtils.js';
import './OverdueBanner.css';

export default function OverdueBanner() {
  const { state, dispatch, getOverdueTasks } = useApp();
  const [expanded, setExpanded] = useState(false);

  if (state.isMiniMode || !isTodayStr(state.selectedDate)) return null;

  const overdue = getOverdueTasks();
  if (overdue.length === 0) return null;

  return (
    <div class="overdue-card">
      <div class="overdue-top">
        <button
          type="button"
          class="overdue-toggle-info"
          onClick={() => setExpanded((v) => !v)}
          title="点击展开查看明细"
        >
          <span class="overdue-icon">🌤️</span>
          <span class="overdue-summary">
            前几天有 <strong>{overdue.length}</strong> 件小事未完成
          </span>
          <svg
            class={`overdue-chevron ${expanded ? 'open' : ''}`}
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        <button
          type="button"
          class="rollover-all-btn"
          onClick={() => dispatch({ type: 'ROLLOVER_OVERDUE' })}
          title="把未完成的任务全部移到今天，告别逾期焦虑"
        >
          ✨ 顺延到今天
        </button>
      </div>

      {expanded && (
        <div class="overdue-detail-list">
          {overdue.map((task) => (
            <div key={task.id} class="overdue-detail-item">
              <button
                type="button"
                class="overdue-quick-check"
                onClick={() => dispatch({ type: 'TOGGLE_COMPLETE', taskId: task.id })}
                title="直接标记完成"
              />
              <span class="overdue-item-date">{formatShortDateZh(task.date)}</span>
              <span class="overdue-item-title">{task.title}</span>
              <button
                type="button"
                class="overdue-single-roll"
                onClick={() => dispatch({ type: 'ROLLOVER_OVERDUE', taskId: task.id })}
                title="将此项顺延到今天"
              >
                移到今天
              </button>
              <button
                type="button"
                class="overdue-single-del"
                onClick={() => dispatch({ type: 'DELETE_TASK', taskId: task.id })}
                title="移除此项"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
