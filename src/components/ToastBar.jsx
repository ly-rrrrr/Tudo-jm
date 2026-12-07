import { useApp } from '../context/AppContext.jsx';
import './ToastBar.css';

export default function ToastBar() {
  const { state, dispatch } = useApp();
  const { toast } = state;

  if (!toast || state.isMiniMode) return null;

  return (
    <div key={toast.id} class="sweet-toast">
      <span class="toast-msg">{toast.text}</span>
      {toast.canUndo && state.undoSnapshot && (
        <button
          type="button"
          class="toast-undo-btn"
          onClick={() => dispatch({ type: 'UNDO' })}
        >
          撤销
        </button>
      )}
    </div>
  );
}
