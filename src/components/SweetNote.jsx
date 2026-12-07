import { useState, useRef, useEffect } from 'preact/hooks';
import { useApp, parseQuickTaskInput } from '../context/AppContext.jsx';
import './SweetNote.css';

export default function SweetNote() {
  const { state, dispatch } = useApp();
  const [maximized, setMaximized] = useState(false);
  const [savingHint, setSavingHint] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const textareaRef = useRef(null);
  const saveTimerRef = useRef(null);

  if (state.isMiniMode) return null;

  const plan = state.dayPlans[state.selectedDate];
  const notes = plan?.notes || '';
  const expanded = state.settings.noteExpanded !== false;

  useEffect(() => {
    setSelectedText('');
  }, [state.selectedDate]);

  const toggleExpanded = () => {
    const next = !expanded;
    if (!next) setMaximized(false);
    dispatch({
      type: 'UPDATE_SETTINGS',
      settings: { noteExpanded: next },
    });
  };

  const handleInput = (e) => {
    const val = e.currentTarget.value;
    dispatch({
      type: 'SAVE_NOTE',
      dateStr: state.selectedDate,
      notes: val,
    });
    setSavingHint(true);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => setSavingHint(false), 1200);
  };

  // Smart bullet continuation for "- " or "• "
  const handleKeyDown = (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    const el = e.currentTarget;
    const pos = el.selectionStart;
    if (pos !== el.selectionEnd) return;

    const before = el.value.slice(0, pos);
    const after = el.value.slice(pos);
    const lineStart = before.lastIndexOf('\n') + 1;
    const currentLine = before.slice(lineStart);

    const bulletMatch = currentLine.match(/^(\s*[-•]\s+)(.*)$/);
    if (!bulletMatch) return;

    e.preventDefault();
    const [, prefix, content] = bulletMatch;
    let nextVal;
    let nextCursor;

    if (!content.trim()) {
      // Empty bullet line -> exit bullet list cleanly
      nextVal = el.value.slice(0, lineStart) + after;
      nextCursor = lineStart;
    } else {
      nextVal = `${before}\n${prefix}${after}`;
      nextCursor = pos + 1 + prefix.length;
    }

    dispatch({
      type: 'SAVE_NOTE',
      dateStr: state.selectedDate,
      notes: nextVal,
    });
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.selectionStart = nextCursor;
        textareaRef.current.selectionEnd = nextCursor;
      }
    });
  };

  const checkSelection = () => {
    const el = textareaRef.current;
    if (!el) return;
    const sel = el.value.slice(el.selectionStart, el.selectionEnd).trim();
    setSelectedText(sel);
  };

  const convertSelectionToTask = () => {
    if (!selectedText) return;
    const lines = selectedText
      .split('\n')
      .map((l) => l.replace(/^\s*[-•*]\s*/, '').trim())
      .filter(Boolean);
    lines.forEach((line) => {
      const parsed = parseQuickTaskInput(line, 'medium');
      if (parsed) {
        dispatch({ type: 'ADD_TASK', task: parsed });
      }
    });
    setSelectedText('');
  };

  const previewLine = notes.trim().split('\n')[0] || '点击展开记录灵感、草稿或临时备忘…';

  return (
    <section class={`sweet-note-card ${expanded ? 'expanded' : 'collapsed'} ${maximized ? 'maximized' : ''}`}>
      <div class="sweet-note-header" onClick={toggleExpanded}>
        <div class="sweet-note-title-wrap">
          <span class="note-badge-dot" />
          <span class="sweet-note-title">随手便签</span>
          {!expanded && (
            <span class="sweet-note-preview">{previewLine}</span>
          )}
        </div>

        <div class="sweet-note-tools" onClick={(e) => e.stopPropagation()}>
          {expanded && selectedText && (
            <button
              type="button"
              class="sel-to-task-chip"
              onClick={convertSelectionToTask}
              title="将选中的便签文字一键加入今日待办"
            >
              + 转为待办
            </button>
          )}

          {expanded && savingHint && (
            <span class="note-saved-hint">已存 ✨</span>
          )}

          {expanded && (
            <button
              type="button"
              class="note-tool-icon"
              onClick={() => setMaximized((v) => !v)}
              title={maximized ? '恢复双栏高度' : '放大便签空间'}
            >
              {maximized ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="4 14 10 14 10 20" />
                  <polyline points="20 10 14 10 14 4" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                </svg>
              )}
            </button>
          )}

          <button
            type="button"
            class="note-tool-icon"
            onClick={toggleExpanded}
            title={expanded ? '收起便签' : '展开便签'}
          >
            <svg
              class={`note-fold-chevron ${expanded ? 'open' : ''}`}
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.3"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </button>
        </div>
      </div>

      {expanded && (
        <textarea
          ref={textareaRef}
          class="sweet-note-textarea"
          value={notes}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onSelect={checkSelection}
          onKeyUp={checkSelection}
          onMouseUp={checkSelection}
          placeholder="随手记点灵感、链接或会议草稿…（输入 - 空格可自动续行列表）"
        />
      )}
    </section>
  );
}
