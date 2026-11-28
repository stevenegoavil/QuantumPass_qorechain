// src/App.jsx
import { Routes, Route } from 'react-router-dom';
import WindowPage from '@/pages/WindowPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<WindowPage />} />
    </Routes>
  );
}
