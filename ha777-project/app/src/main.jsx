import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ComplaintsProvider } from './context/ComplaintsContext.jsx';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ComplaintsProvider>
        <App />
      </ComplaintsProvider>
    </BrowserRouter>
  </React.StrictMode>
);
