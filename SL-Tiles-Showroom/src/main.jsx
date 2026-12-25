import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from './context/AuthContext.jsx';
import { DataProvider } from './context/DataContext.jsx';

// Prerendered head tags are for crawlers; React adds its own for the current page.
if (!window.location.pathname.startsWith('/admin')) {
  document.querySelectorAll('head [data-prerender]').forEach((el) => el.remove());
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <DataProvider>
        <App />
      </DataProvider>
    </AuthProvider>
  </React.StrictMode>
);
