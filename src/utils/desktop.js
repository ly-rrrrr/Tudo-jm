export function isTauri() {
  return typeof window !== 'undefined' && Boolean(window.__TAURI_INTERNALS__ || window.__TAURI__);
}

async function invoke(cmd, args = {}) {
  if (!isTauri()) return null;
  try {
    if (window.__TAURI__?.core?.invoke) {
      return await window.__TAURI__.core.invoke(cmd, args);
    }
    if (window.__TAURI_INTERNALS__?.invoke) {
      return await window.__TAURI_INTERNALS__.invoke(cmd, args);
    }
  } catch (err) {
    console.warn(`[Tudo desktop] ${cmd} failed:`, err);
  }
  return null;
}

export async function setWindowPinned(pinned) {
  return invoke('set_pinned', { pinned });
}

export async function setWindowAutoHide(enabled) {
  return invoke('set_auto_hide', { enabled });
}

export async function setWindowMiniMode(mini, normalHeight = 584) {
  return invoke('set_mini_mode', { mini, normalHeight });
}

export async function hideDesktopWindow() {
  return invoke('hide_window');
}

export async function startWindowDrag() {
  return invoke('start_drag');
}
