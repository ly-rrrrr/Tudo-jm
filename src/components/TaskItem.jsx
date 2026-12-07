import { useState, useRef, useEffect } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import './TaskItem.css';

const CONFETTI_PARTICLES = [
  { tx: '-18px', ty: '-16px', color: '#FF6B8B' },
  { tx: '0px', ty: '-22px', color: '#FFA94D' },
  { tx: '18px', ty: '-16px', color: '#4CC38A' },
  { tx: '22px', ty: '0px', color: '#9775FA' },
  { tx: '16px', ty: '16px', color: '#FFD43B' },
  { tx: '-2px', ty: '21px', color: '#FF8577' },
  { tx: '-17px', ty: '15px', color: '#4CC38A' },
  { tx: '-21px', ty: '-1px', color: '#FFA94D' },
];

const PRIO_LABELS = {
  high: '重要（点击切换）',
  medium: '日常（点击切换）',
  low: '轻松（点击切换）',
};

export default function TaskItem({ task, compact = false, extraCount = 0 }) {
  const { state, dispatch } = useApp();
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [bursting, setBursting] = useState(false);
  const editRef = useRef(null);

  useEffect(() => {
    setDraftTitle(task.title);
  }, [task.title]);

  useEffect(() => {
    if (editing && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
    }
  }, [editing]);

  const handleToggle = (e) => {
    e.stopPropagation();
    const willComplete = !task.completed;
    if (willComplete && state.settings.celebrationSparkles) {
      setBursting(true);
      setTimeout(() => setBursting(false), 620);
    }
    dispatch({ type: 'TOGGLE_COMPLETE', taskId: task.id });
  };

  const commitEdit = () => {
    const trimmed = draftTitle.trim();
    setEditing(false);
    if (!trimmed) {
      setDraftTitle(task.title);
      return;
    }
    if (trimmed !== task.title) {
      dispatch({
        type: 'UPDATE_TASK',
        taskId: task.id,
        updates: { title: trimmed },
      });
    }
  };

  const prio = task.priority || 'medium';

  return (
    <div
      class={`sweet-task-item ${task.completed ? 'is-done' : ''} prio-${prio} ${compact ? 'compact' : ''}`}
    >
      <div class="checkbox-wrap">
        <button
          type="button"
          class={`sweet-checkbox ${bursting ? 'popping' : ''}`}
          onClick={handleToggle}
          aria-label={task.completed ? '标记为未完成' : '完成任务'}
        >
          {task.completed && (
            <svg
              class="check-svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </button>

        {bursting && (
          <div class="confetti-ring" aria-hidden="true">
            {CONFETTI_PARTICLES.map((p, i) => (
              <span
                key={i}
                class="confetti-dot"
                style={{
                  '--tx': p.tx,
                  '--ty': p.ty,
                  background: p.color,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div class="sweet-task-body">
        {editing ? (
          <input
            ref={editRef}
            type="text"
            class="sweet-task-edit-input"
            value={draftTitle}
            onInput={(e) => setDraftTitle(e.currentTarget.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitEdit();
              } else if (e.key === 'Escape') {
                e.stopPropagation();
                setDraftTitle(task.title);
                setEditing(false);
              }
            }}
          />
        ) : (
          <div
            class="sweet-task-text-row"
            onClick={() => !compact && setEditing(true)}
            title={compact ? task.title : '点击原地修改内容'}
          >
            {task.startTime && (
              <span class="sweet-time-tag">
                {task.startTime}
                {task.endTime ? `-${task.endTime}` : ''}
              </span>
            )}
            <span class="sweet-task-title">{task.title}</span>
          </div>
        )}
      </div>

      <div class="sweet-task-tail">
        {compact && extraCount > 0 && (
          <span class="mini-more-badge" title={`还有 ${extraCount} 项待办`}>
            +{extraCount}
          </span>
        )}

        <button
          type="button"
          class={`prio-bean prio-${prio}`}
          onClick={(e) => {
            e.stopPropagation();
            dispatch({ type: 'CYCLE_PRIORITY', taskId: task.id });
          }}
          title={PRIO_LABELS[prio] || '切换优先级'}
        />

        {!compact && (
          <button
            type="button"
            class="sweet-del-btn"
            onClick={(e) => {
              e.stopPropagation();
              dispatch({ type: 'DELETE_TASK', taskId: task.id });
            }}
            title="移除"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
