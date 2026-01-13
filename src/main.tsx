import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// Global error logger
window.addEventListener('error', (event) => {
  console.error('Global Error:', event.error);
  document.body.innerHTML += `<div style="color: red; padding: 20px; z-index: 9999; position: fixed; top: 0; left: 0; background: white;">
    <h1>Runtime Error</h1>
    <pre>${event.error?.message || event.message}</pre>
    <pre>${event.error?.stack}</pre>
  </div>`;
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled Rejection:', event.reason);
  document.body.innerHTML += `<div style="color: red; padding: 20px; z-index: 9999; position: fixed; bottom: 0; left: 0; background: white;">
    <h1>Unhandled Promise Rejection</h1>
    <pre>${event.reason}</pre>
  </div>`;
});

createRoot(document.getElementById('root')!).render(
  <App />
)
