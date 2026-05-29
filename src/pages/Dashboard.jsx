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

const getMoyenneColor = (moyenne) => {
  if (moyenne >= 14) return '#1D9E75';
  if (moyenne >= 10) return '#EF9F27';
  return '#E24B4A';
};

const getMention = (moyenne) => {
  if (moyenne >= 16) return 'Très Bien';
  if (moyenne >= 14) return 'Bien';
  if (moyenne >= 12) return 'Assez Bien';
  if (moyenne >= 10) return 'Passable';
  return 'Insuffisant';
};

export default function Dashboard() {
  const { etudiant, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [matieres, setMatieres] = useState([]);
  const [classement, setClassement] = useState([]);
  const [moyennes, setMoyennes] = useState([]);
  const [moyenneGenerale, setMoyenneGenerale] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [activeNav, setActiveNav] = useState('/dashboard');

  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        const [profilRes, matieresRes, classementRes, moyennesRes, moyGenRes] = await Promise.all([
          API.get('/auth/profil'),
          API.get('/matieres'),
          API.get('/quiz/classement'),
          API.get('/notes/moyennes'),
          API.get('/notes/moyenne-generale'),
        ]);
        setStats(profilRes.data);
        setMatieres(matieresRes.data);
        setClassement(classementRes.data);
        setMoyennes(moyennesRes.data);
        setMoyenneGenerale(moyGenRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setChargement(false);
      }
    };
    chargerDonnees();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/connexion');
  };

  const rang = classement.findIndex(e => e.id === etudiant?.id) + 1;

  if (chargement) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#F8F9FC' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 40, height: 40, border: '3px solid #EAF3DE', borderTop: '3px solid #1D9E75', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
          <p style={{ color: '#1D9E75', fontSize: 14 }}>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>

      {/* SIDEBAR */}
      <div style={{
        width: 220,
        background: '#0F2318',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 20px 24px' }}>
          <div style={{ width: 34, height: 34, background: '#1D9E75', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="ti ti-school" style={{ color: 'white', fontSize: 18 }} />
          </div>
          <span style={{ color: 'white', fontSize: 16, fontWeight: 500 }}>Karlora</span>
        </div>

        {/* Profil */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px', margin: '0 12px 16px', background: 'rgba(255,255,255,0.06)', borderRadius: 8 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#1D9E75', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
            {stats?.photo_url
              ? <img src={stats.photo_url} alt="profil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ color: 'white', fontSize: 14, fontWeight: 500 }}>{etudiant?.nom?.charAt(0)}</span>
            }
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ color: 'white', fontSize: 13, fontWeight: 500, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{etudiant?.nom}</p>
            <p style={{ color: '#5DCAA5', fontSize: 11, margin: 0 }}>{etudiant?.classe || 'Classe'} · {etudiant?.specialite?.substring(0, 8) || 'Spécialité'}</p>
          </div>
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 12px', flex: 1 }}>
          {navItems.map((item) => (
            <div
              key={item.path}
              onClick={() => { setActiveNav(item.path); navigate(item.path); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                cursor: 'pointer',
                background: activeNav === item.path ? '#1D9E75' : 'transparent',
                transition: 'background 0.2s',
              }}
            >
              <i className={`ti ${item.icon}`} style={{ color: activeNav === item.path ? 'white' : '#5DCAA5', fontSize: 17 }} />
              <span style={{ color: activeNav === item.path ? 'white' : '#9FE1CB', fontSize: 13, fontWeight: activeNav === item.path ? 500 : 400 }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Déconnexion */}
        <div style={{ padding: 12 }}>
          <div
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer' }}
          >
            <i className="ti ti-logout" style={{ color: '#5DCAA5', fontSize: 17 }} />
            <span style={{ color: '#9FE1CB', fontSize: 13 }}>Déconnexion</span>
          </div>
        </div>
      </div>

      {/* CONTENU PRINCIPAL */}
      <div style={{ marginLeft: 220, flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#F8F9FC' }}>

        {/* TOP BAR */}
        <div style={{
          background: 'white',
          borderBottom: '0.5px solid #F0F0F0',
          padding: '0 24px',
          height: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Bonjour {etudiant?.nom} 👋</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
              {etudiant?.universite || 'Université'} · {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ background: '#EAF3DE', borderRadius: 20, padding: '5px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <i className="ti ti-trophy" style={{ color: '#3B6D11', fontSize: 14 }} />
              <span style={{ color: '#3B6D11', fontSize: 13, fontWeight: 500 }}>{stats?.points || 0} pts</span>
            </div>
          </div>
        </div>

        {/* CONTENU */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* STATS CARDS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
            {[
              { icon: 'ti-book', label: 'Matières', value: matieres.length, sub: 'disponibles' },
              { icon: 'ti-check', label: 'Quiz passés', value: stats?.statistiques?.quiz_passes || 0, sub: 'au total' },
              { icon: 'ti-chart-bar', label: 'Moyenne générale', value: moyenneGenerale?.moyenne_generale ? `${moyenneGenerale.moyenne_generale}/20` : 'N/A', sub: moyenneGenerale?.moyenne_generale ? getMention(moyenneGenerale.moyenne_generale) : 'Aucune note' },
              { icon: 'ti-trophy', label: 'Classement', value: rang > 0 ? `#${rang}` : 'N/A', sub: `Sur ${classement.length} étudiants` },
            ].map((card, i) => (
              <div key={i} style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: '#6b7280' }}>{card.label}</span>
                  <div style={{ width: 30, height: 30, background: '#EAF3DE', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className={`ti ${card.icon}`} style={{ color: '#3B6D11', fontSize: 15 }} />
                  </div>
                </div>
                <p style={{ fontSize: 26, fontWeight: 500, margin: '0 0 4px', color: '#1a1a2e' }}>{card.value}</p>
                <p style={{ fontSize: 11, color: '#1D9E75', margin: 0 }}>{card.sub}</p>
              </div>
            ))}
          </div>

          {/* MILIEU */}
          <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 16 }}>

            {/* NOTES */}
            <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <p style={{ fontSize: 14, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Notes par matière</p>
                <button
                  onClick={() => navigate('/notes')}
                  style={{ background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 20, padding: '5px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}
                >
                  + Ajouter
                </button>
              </div>
              {moyennes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <i className="ti ti-notes" style={{ fontSize: 36, color: '#D1D5DB', display: 'block', marginBottom: 8 }} />
                  <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Aucune note — ajoute tes résultats d'examens !</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {moyennes.map((m, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 12, color: '#1a1a2e', width: 130, flexShrink: 0 }}>{m.matiere}</span>
                      <div style={{ flex: 1, background: '#F3F4F6', borderRadius: 20, height: 6 }}>
                        <div style={{ background: getMoyenneColor(m.moyenne), borderRadius: 20, height: 6, width: `${(m.moyenne / 20) * 100}%`, transition: 'width 0.5s ease' }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 500, color: getMoyenneColor(m.moyenne), width: 45, textAlign: 'right' }}>{m.moyenne}/20</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* CLASSEMENT */}
            <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 22 }}>
              <p style={{ fontSize: 14, fontWeight: 500, margin: '0 0 18px', color: '#1a1a2e' }}>Classement</p>
              {classement.length === 0 ? (
                <p style={{ color: '#6b7280', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>Aucun classement disponible</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {classement.slice(0, 5).map((e, i) => (
                    <div key={i} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      background: e.id === etudiant?.id ? '#EAF3DE' : 'transparent',
                      borderRadius: 8,
                    }}>
                      <span style={{ fontSize: 14, width: 24 }}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`}
                      </span>
                      <span style={{ fontSize: 13, flex: 1, color: e.id === etudiant?.id ? '#3B6D11' : '#1a1a2e', fontWeight: e.id === etudiant?.id ? 500 : 400 }}>
                        {e.nom} {e.id === etudiant?.id ? '(toi)' : ''}
                      </span>
                      <span style={{ fontSize: 12, color: e.id === etudiant?.id ? '#3B6D11' : '#6b7280', fontWeight: 500 }}>
                        {e.points} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* BAS */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

            {/* PLAN IA */}
            <div style={{ background: '#0F2318', borderRadius: 12, padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <i className="ti ti-brain" style={{ color: '#5DCAA5', fontSize: 20 }} />
                <p style={{ fontSize: 14, fontWeight: 500, color: 'white', margin: 0 }}>Plan de révision IA</p>
              </div>
              <p style={{ fontSize: 13, color: '#9FE1CB', margin: '0 0 18px', lineHeight: 1.6 }}>
                Génère un plan de révision personnalisé basé sur tes résultats et tes cours uploadés.
              </p>
              <button
                onClick={() => navigate('/ia')}
                style={{ width: '100%', background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}
              >
                Générer mon plan
              </button>
            </div>

            {/* QUIZ RAPIDE */}
            <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <i className="ti ti-bolt" style={{ color: '#1D9E75', fontSize: 20 }} />
                <p style={{ fontSize: 14, fontWeight: 500, color: '#1a1a2e', margin: 0 }}>Quiz IA rapide</p>
              </div>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 18px', lineHeight: 1.6 }}>
                Génère un quiz personnalisé basé sur tes cours uploadés et ton niveau actuel.
              </p>
              <button
                onClick={() => navigate('/quiz')}
                style={{ width: '100%', background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}
              >
                Générer un quiz
              </button>
            </div>
          </div>

          {/* MATIÈRES */}
          <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <p style={{ fontSize: 14, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Matières disponibles</p>
              <button
                onClick={() => navigate('/matieres')}
                style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 20, padding: '5px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}
              >
                + Nouvelle matière
              </button>
            </div>
            {matieres.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <i className="ti ti-book" style={{ fontSize: 36, color: '#D1D5DB', display: 'block', marginBottom: 8 }} />
                <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Aucune matière — crée la première !</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
                {matieres.map((m, i) => (
                  <div key={i} style={{ background: '#F8F9FC', borderRadius: 10, padding: '14px 16px', border: '0.5px solid #F0F0F0', cursor: 'pointer' }}>
                    <div style={{ width: 32, height: 32, background: '#EAF3DE', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                      <i className="ti ti-book" style={{ color: '#3B6D11', fontSize: 16 }} />
                    </div>
                    <p style={{ fontSize: 13, fontWeight: 500, margin: '0 0 4px', color: '#1a1a2e' }}>{m.nom}</p>
                    <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>{m.description || 'Aucune description'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
