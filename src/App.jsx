import { AppProvider, useApp } from './context/AppContext.jsx';
import { isTauri } from './utils/desktop.js';
import TitleBar from './components/TitleBar.jsx';
import QuickInput from './components/QuickInput.jsx';
import OverdueBanner from './components/OverdueBanner.jsx';
import TaskSection from './components/TaskSection.jsx';
import SweetNote from './components/SweetNote.jsx';
import MiniCalendarPopover from './components/MiniCalendarPopover.jsx';
import PreferencesPopover from './components/PreferencesPopover.jsx';
import ToastBar from './components/ToastBar.jsx';
import './styles/variables.css';
import './styles/reset.css';
import './styles/animations.css';
import './App.css';

function AppShell() {
  const { state } = useApp();
  const desktopMode = isTauri();

  return (
    <div class={`tudo-viewport ${desktopMode ? 'is-tauri' : 'is-web'} ${state.isMiniMode ? 'is-mini' : ''}`}>
      <div class={`tudo-window ${state.isPinned ? 'is-pinned' : ''} ${state.isMiniMode ? 'is-mini' : ''}`}>
        <TitleBar />
        <QuickInput />
        <OverdueBanner />
        <TaskSection />
        <SweetNote />
        <MiniCalendarPopover />
        <PreferencesPopover />
        <ToastBar />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
