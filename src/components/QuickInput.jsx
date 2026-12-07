import { useState, useRef, useEffect } from 'preact/hooks';
import { useApp, parseQuickTaskInput } from '../context/AppContext.jsx';
import './QuickInput.css';

const PRIORITY_META = {
  medium: { label: '日常', next: 'high', cls: 'prio-medium' },
  high: { label: '重要', next: 'low', cls: 'prio-high' },
  low: { label: '轻松', next: 'medium', cls: 'prio-low' },
};

export default function QuickInput() {
  const { state, dispatch } = useApp();
  const [text, setText] = useState('');
  const [priority, setPriority] = useState('medium');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [state.focusSeq]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const parsed = parseQuickTaskInput(text, priority);
    if (!parsed) return;

    dispatch({
      type: 'ADD_TASK',
      task: parsed,
    });
    setText('');
    inputRef.current?.focus();
  };

  const cyclePriority = () => {
    setPriority((prev) => PRIORITY_META[prev]?.next || 'medium');
    inputRef.current?.focus();
  };

  const meta = PRIORITY_META[priority] || PRIORITY_META.medium;

  return (
    <form
      class={`quick-input-bar ${focused ? 'focused' : ''} ${state.isMiniMode ? 'mini' : ''}`}
      onSubmit={handleSubmit}
    >
      <span class="quick-plus-icon" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </span>

      <input
        ref={inputRef}
        type="text"
        class="quick-input-field"
        value={text}
        onInput={(e) => setText(e.currentTarget.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && text) {
            e.stopPropagation();
            setText('');
          }
        }}
        placeholder={
          state.isMiniMode
            ? '顺手记一笔，回车添加…'
            : '写件小事，回车即记… (支持 14:30 或 !! 重要)'
        }
      />

      <div class="quick-input-actions">
        <button
          type="button"
          class={`prio-selector ${meta.cls}`}
          onClick={cyclePriority}
          title="点击切换优先级（日常 / 重要 / 轻松）"
        >
          <span class="prio-dot" />
          {!state.isMiniMode && <span class="prio-text">{meta.label}</span>}
        </button>

        {text.trim() && (
          <button type="submit" class="quick-submit-btn" title="回车添加">
            ↵
          </button>
        )}
      </div>
    </form>
  );
}
