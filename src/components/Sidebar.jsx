import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { icon: 'ti-layout-dashboard', label: 'Tableau de bord', path: '/dashboard' },
  { icon: 'ti-book', label: 'Matières', path: '/matieres' },
  { icon: 'ti-brain', label: 'Quiz IA', path: '/quiz' },
  { icon: 'ti-calendar', label: 'Planning', path: '/planning' },
  { icon: 'ti-users', label: 'Groupes', path: '/groupes' },
  { icon: 'ti-chart-bar', label: 'Notes', path: '/notes' },
  { icon: 'ti-file-text', label: 'Bulletin PDF', path: '/bulletin' },
  { icon: 'ti-trophy', label: 'Classement', path: '/classement' },
  { icon: 'ti-upload', label: 'Mes cours PDF', path: '/cours' },
];

export default function Sidebar({ active }) {
  const { etudiant, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ width: 220, background: '#0F2318', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 20px 24px' }}>
        <div style={{ width: 34, height: 34, background: '#1D9E75', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <i className="ti ti-school" style={{ color: 'white', fontSize: 18 }} />
        </div>
        <span style={{ color: 'white', fontSize: 16, fontWeight: 500 }}>Karlora</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px', margin: '0 12px 16px', background: 'rgba(255,255,255,0.06)', borderRadius: 8 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#1D9E75', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
          {etudiant?.photo_url
            ? <img src={etudiant.photo_url} alt="profil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span style={{ color: 'white', fontSize: 14, fontWeight: 500 }}>{etudiant?.nom?.charAt(0)}</span>
          }
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={{ color: 'white', fontSize: 13, fontWeight: 500, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{etudiant?.nom}</p>
          <p style={{ color: '#5DCAA5', fontSize: 11, margin: 0 }}>{etudiant?.classe || 'Classe'}</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 12px', flex: 1 }}>
        {navItems.map(item => (
          <div
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer', background: item.path === active ? '#1D9E75' : 'transparent' }}
          >
            <i className={`ti ${item.icon}`} style={{ color: item.path === active ? 'white' : '#5DCAA5', fontSize: 17 }} />
            <span style={{ color: item.path === active ? 'white' : '#9FE1CB', fontSize: 13, fontWeight: item.path === active ? 500 : 400 }}>{item.label}</span>
          </div>
        ))}
      </div>

      <div style={{ padding: 12 }}>
        <div
          onClick={() => { logout(); navigate('/connexion'); }}
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer' }}
        >
          <i className="ti ti-logout" style={{ color: '#5DCAA5', fontSize: 17 }} />
          <span style={{ color: '#9FE1CB', fontSize: 13 }}>Déconnexion</span>
        </div>
      </div>
    </div>
  );
}
