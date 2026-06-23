import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import WorkspacePage from './pages/WorkspacePage';
import FiringPage from './pages/FiringPage';
import FinishedPage from './pages/FinishedPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/workspace" element={<WorkspacePage />} />
      <Route path="/firing" element={<FiringPage />} />
      <Route path="/finished" element={<FinishedPage />} />
    </Routes>
  );
}

export default App;