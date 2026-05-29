import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

const navItems = [
  { icon: 'ti-layout-dashboard', label: 'Tableau de bord', path: '/dashboard' },
  { icon: 'ti-book', label: 'Matières', path: '/matieres' },
  { icon: 'ti-brain', label: 'Quiz IA', path: '/quiz' },
  { icon: 'ti-users', label: 'Groupes', path: '/groupes' },
  { icon: 'ti-chart-bar', label: 'Notes', path: '/notes' },
  { icon: 'ti-file-text', label: 'Bulletin PDF', path: '/bulletin' },
  { icon: 'ti-trophy', label: 'Classement', path: '/classement' },
  { icon: 'ti-upload', label: 'Mes cours PDF', path: '/cours' },
];

export default function IA() {
  const { etudiant, logout } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [chargement, setChargement] = useState(false);

  const handleLogout = () => { logout(); navigate('/connexion'); };

  const genererPlan = async () => {
    setChargement(true);
    try {
      const res = await API.post('/ia/plan-revision');
      setPlan(res.data.plan);
    } catch (err) {
      alert('Erreur génération plan — vérifie ta clé Gemini');
    } finally {
      setChargement(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>

      {/* SIDEBAR */}
      <div style={{ width: 220, background: '#0F2318', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 20px 24px' }}>
          <div style={{ width: 34, height: 34, background: '#1D9E75', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="ti ti-school" style={{ color: 'white', fontSize: 18 }} />
          </div>
          <span style={{ color: 'white', fontSize: 16, fontWeight: 500 }}>Karlora</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px', margin: '0 12px 16px', background: 'rgba(255,255,255,0.06)', borderRadius: 8 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#1D9E75', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ color: 'white', fontSize: 14, fontWeight: 500 }}>{etudiant?.nom?.charAt(0)}</span>
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ color: 'white', fontSize: 13, fontWeight: 500, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{etudiant?.nom}</p>
            <p style={{ color: '#5DCAA5', fontSize: 11, margin: 0 }}>{etudiant?.classe || 'Classe'}</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 12px', flex: 1 }}>
          {navItems.map((item) => (
            <div key={item.path} onClick={() => navigate(item.path)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer', background: item.path === '/ia' ? '#1D9E75' : 'transparent' }}>
              <i className={`ti ${item.icon}`} style={{ color: item.path === '/ia' ? 'white' : '#5DCAA5', fontSize: 17 }} />
              <span style={{ color: item.path === '/ia' ? 'white' : '#9FE1CB', fontSize: 13, fontWeight: item.path === '/ia' ? 500 : 400 }}>{item.label}</span>
            </div>
          ))}
        </div>

        <div style={{ padding: 12 }}>
          <div onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer' }}>
            <i className="ti ti-logout" style={{ color: '#5DCAA5', fontSize: 17 }} />
            <span style={{ color: '#9FE1CB', fontSize: 13 }}>Déconnexion</span>
          </div>
        </div>
      </div>

      {/* CONTENU */}
      <div style={{ marginLeft: 220, flex: 1, background: '#F8F9FC', minHeight: '100vh' }}>

        {/* TOP BAR */}
        <div style={{ background: 'white', borderBottom: '0.5px solid #F0F0F0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', position: 'sticky', top: 0, zIndex: 50 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Plan de révision IA</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Personnalisé selon tes résultats et ton profil</p>
          </div>
        </div>

        <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>

          {/* INTRO */}
          <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 32, marginBottom: 20, textAlign: 'center' }}>
            <div style={{ width: 60, height: 60, background: '#EAF3DE', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <i className="ti ti-brain" style={{ color: '#1D9E75', fontSize: 28 }} />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 500, margin: '0 0 8px', color: '#1a1a2e' }}>Plan de révision IA</h2>
            <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 24px', lineHeight: 1.6 }}>
              L'IA analyse tes résultats par matière et génère un plan de révision personnalisé adapté à ta classe et ta spécialité.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
              {[
                { icon: 'ti-chart-bar', text: 'Analyse tes notes' },
                { icon: 'ti-target', text: 'Identifie les priorités' },
                { icon: 'ti-calendar', text: 'Planifie ta révision' },
              ].map((item, i) => (
                <div key={i} style={{ background: '#F8F9FC', borderRadius: 10, padding: '14px', textAlign: 'center' }}>
                  <i className={`ti ${item.icon}`} style={{ color: '#1D9E75', fontSize: 22, display: 'block', marginBottom: 8 }} />
                  <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>{item.text}</p>
                </div>
              ))}
            </div>

            <button
              onClick={genererPlan}
              disabled={chargement}
              style={{
                background: chargement ? '#9CA3AF' : '#1D9E75',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                padding: '12px 32px',
                fontSize: 14,
                fontWeight: 500,
                cursor: chargement ? 'not-allowed' : 'pointer',
              }}
            >
              {chargement ? '⏳ Génération en cours...' : '🧠 Générer mon plan de révision'}
            </button>
          </div>

          {/* PLAN GÉNÉRÉ */}
          {plan && (
            <div style={{ background: '#0F2318', borderRadius: 12, padding: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <div style={{ width: 36, height: 36, background: '#1D9E75', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="ti ti-brain" style={{ color: 'white', fontSize: 18 }} />
                </div>
                <div>
                  <p style={{ color: 'white', fontSize: 14, fontWeight: 500, margin: 0 }}>Ton plan personnalisé</p>
                  <p style={{ color: '#5DCAA5', fontSize: 12, margin: 0 }}>Généré par Karlora IA</p>
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: 20 }}>
                <p style={{ color: '#9FE1CB', fontSize: 13, margin: 0, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{plan}</p>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button
                  onClick={genererPlan}
                  style={{ flex: 1, background: 'rgba(255,255,255,0.1)', color: '#9FE1CB', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer' }}
                >
                  🔄 Régénérer
                </button>
                <button
                  onClick={() => navigate('/quiz')}
                  style={{ flex: 1, background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}
                >
                  Faire un quiz maintenant
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
