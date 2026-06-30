import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Navbar from './components/Navbar.jsx';

import Dashboard from './pages/Dashboard.jsx';
import AddTask from './pages/AddTask.jsx';
import Coach from './pages/Coach.jsx';
import Habits from './pages/Habits.jsx';
import VoiceInput from './pages/VoiceInput.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="app-wrapper">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/add" element={<AddTask />} />
              <Route path="/coach" element={<Coach />} />
              <Route path="/habits" element={<Habits />} />
              <Route path="/voice" element={<VoiceInput />} />
            </Routes>
          </main>
        </div>

        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1a35',
              color: '#ffffff',
              border: '1px solid #2a2a5a',
              borderRadius: '12px',
              fontSize: '0.9rem',
              fontWeight: 500
            }
          }}
        />
      </BrowserRouter>
    </ThemeProvider>
  );
}
