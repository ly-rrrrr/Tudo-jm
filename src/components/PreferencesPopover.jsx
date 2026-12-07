import { useRef } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import './PreferencesPopover.css';

export default function PreferencesPopover() {
  const { state, dispatch } = useApp();
  const fileInputRef = useRef(null);

  if (!state.showSettings || state.isMiniMode) return null;

  const { settings } = state;

  const toggleSetting = (key) => {
    dispatch({
      type: 'UPDATE_SETTINGS',
      settings: { [key]: !settings[key] },
    });
  };

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'Tudo',
      version: 2,
      tasks: state.tasks,
      dayPlans: state.dayPlans,
      settings: state.settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tudo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && typeof parsed.tasks === 'object' && typeof parsed.dayPlans === 'object') {
          dispatch({
            type: 'HYDRATE',
            tasks: parsed.tasks,
            dayPlans: parsed.dayPlans,
            settings: parsed.settings || state.settings,
            uiState: { isPinned: state.isPinned },
          });
          dispatch({ type: 'CLOSE_SETTINGS' });
        }
      } catch {
        // Ignore invalid file
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      class="popover-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) dispatch({ type: 'CLOSE_SETTINGS' });
      }}
    >
      <div class="prefs-card">
        <div class="prefs-title-row">
          <span class="prefs-title">轻甜偏好</span>
          <button
            type="button"
            class="prefs-close-btn"
            onClick={() => dispatch({ type: 'CLOSE_SETTINGS' })}
          >
            ✕
          </button>
        </div>

        <div class="prefs-list">
          <label class="pref-row" onClick={() => toggleSetting('autoJumpTodayOnWake')}>
            <div class="pref-copy">
              <span class="pref-name">唤醒时自动回到今天</span>
              <span class="pref-desc">按快捷键呼出时始终定位今日清单</span>
            </div>
            <button
              type="button"
              class={`sweet-switch ${settings.autoJumpTodayOnWake ? 'on' : ''}`}
              aria-pressed={settings.autoJumpTodayOnWake}
            >
              <span class="switch-knob" />
            </button>
          </label>

          <label class="pref-row" onClick={() => toggleSetting('autoHideOnBlur')}>
            <div class="pref-copy">
              <span class="pref-name">未置顶时失焦自动收起</span>
              <span class="pref-desc">像快捷浮窗一样用完点外部即隐藏</span>
            </div>
            <button
              type="button"
              class={`sweet-switch ${settings.autoHideOnBlur ? 'on' : ''}`}
              aria-pressed={settings.autoHideOnBlur}
            >
              <span class="switch-knob" />
            </button>
          </label>

          <label class="pref-row" onClick={() => toggleSetting('celebrationSparkles')}>
            <div class="pref-copy">
              <span class="pref-name">完成任务微彩带庆祝</span>
              <span class="pref-desc">勾选复选框时绽放马卡龙微粒子</span>
            </div>
            <button
              type="button"
              class={`sweet-switch ${settings.celebrationSparkles ? 'on' : ''}`}
              aria-pressed={settings.celebrationSparkles}
            >
              <span class="switch-knob" />
            </button>
          </label>

          <div class="pref-row">
            <span class="pref-name">每周起始日</span>
            <div class="pref-seg">
              <button
                type="button"
                class={settings.firstDayOfWeek === 1 ? 'active' : ''}
                onClick={() =>
                  dispatch({ type: 'UPDATE_SETTINGS', settings: { firstDayOfWeek: 1 } })
                }
              >
                周一
              </button>
              <button
                type="button"
                class={settings.firstDayOfWeek === 0 ? 'active' : ''}
                onClick={() =>
                  dispatch({ type: 'UPDATE_SETTINGS', settings: { firstDayOfWeek: 0 } })
                }
              >
                周日
              </button>
            </div>
          </div>
        </div>

        <div class="prefs-backup-row">
          <button type="button" class="backup-btn" onClick={handleExport}>
            导出备份 JSON
          </button>
          <button
            type="button"
            class="backup-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            恢复备份
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImport}
          />
        </div>

        <div class="prefs-shortcuts">
          <span>呼出 <kbd>Ctrl+Shift+T</kbd></span>
          <span>置顶 <kbd>Ctrl+P</kbd></span>
          <span>迷你 <kbd>Ctrl+M</kbd></span>
        </div>
      </div>
    </div>
  );
}
