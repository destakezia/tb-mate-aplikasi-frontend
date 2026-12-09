import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
// global.css harus di-import SEBELUM App supaya CSS tiap halaman bisa menimpanya
import './styles/global.css';
import App from './App.jsx';

// Hosting statis seperti GitHub Pages tidak bisa membuka /pasien/beranda langsung (404 saat refresh),
// jadi build untuk Pages memakai hash router (VITE_ROUTER=hash) -> alamatnya jadi /#/pasien/beranda.
const pakaiHash = import.meta.env.VITE_ROUTER === 'hash';
const Router = pakaiHash ? HashRouter : BrowserRouter;
const basename = pakaiHash ? undefined : import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router basename={basename}>
      <App />
    </Router>
  </React.StrictMode>
);
