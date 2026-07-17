import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import WikiPage from './pages/WikiPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import StaffPage from './pages/StaffPage.jsx';
import PropositionsPage from './pages/PropositionsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/"                 element={<HomePage />} />
      <Route path="/wiki"             element={<WikiPage />} />
      <Route path="/sur-nous"         element={<AboutPage />} />
      <Route path="/reglement-staff"  element={<StaffPage />} />
      <Route path="/propositions"     element={<PropositionsPage />} />
      <Route path="/connexion"        element={<LoginPage />} />
      <Route path="/admin"            element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
    </Routes>
  );
}
