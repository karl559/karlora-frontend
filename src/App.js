import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Inscription from './pages/Inscription';
import Connexion from './pages/Connexion';
import Dashboard from './pages/Dashboard';
import Quiz from './pages/Quiz';
import IA from './pages/IA';
import Planning from './pages/Planning';
import Notes from './pages/Notes';
import Matieres from './pages/Matieres';
import Bulletin from './pages/Bulletin';
import Groupes from './pages/Groupes';
import Classement from './pages/Classement';
import Cours from './pages/Cours';

const RoutesApp = () => {
  const { loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}><p style={{ color: '#1D9E75' }}>Chargement...</p></div>;
  return (
    <Routes>
      <Route path="/inscription" element={<Inscription />} />
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/quiz" element={<Quiz />} />
      <Route path="/ia" element={<IA />} />
      <Route path="/planning" element={<Planning />} />
      <Route path="/notes" element={<Notes />} />
      <Route path="/matieres" element={<Matieres />} />
      <Route path="/bulletin" element={<Bulletin />} />
      <Route path="/groupes" element={<Groupes />} />
      <Route path="/classement" element={<Classement />} />
      <Route path="/cours" element={<Cours />} />
      <Route path="/" element={<Inscription />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RoutesApp />
      </BrowserRouter>
    </AuthProvider>
  );
}
