import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

// Note: React.StrictMode is intentionally disabled here.
// StrictMode double-invokes effects in development, which destroys and recreates
// the Yjs Y.Doc. Since child effects run before parent effects during remount,
// the Editor component would create a CodeMirror EditorView with a destroyed
// Y.Text, leading to a non-functional editor.
ReactDOM.createRoot(document.getElementById('root')!).render(<App />);