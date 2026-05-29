import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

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

export default function Bulletin() {
  const { etudiant, logout } = useAuth();
  const navigate = useNavigate();
  const [moyennes, setMoyennes] = useState([]);
  const [moyenneGenerale, setMoyenneGenerale] = useState(null);
  const [chargement, setChargement] = useState(false);

  useEffect(() => { chargerDonnees(); }, []);

  const chargerDonnees = async () => {
    try {
      const [moyRes, moyGenRes] = await Promise.all([
        API.get('/notes/moyennes'),
        API.get('/notes/moyenne-generale'),
      ]);
      setMoyennes(moyRes.data);
      setMoyenneGenerale(moyGenRes.data);
    } catch (err) { console.error(err); }
  };

  const telechargerBulletin = async () => {
    setChargement(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3000/api/bulletin/generer', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bulletin_${etudiant?.nom}.pdf`;
      a.click();
    } catch (err) { alert('Erreur téléchargement bulletin'); }
    finally { setChargement(false); }
  };

  const getMoyenneColor = (m) => m >= 14 ? '#1D9E75' : m >= 10 ? '#EF9F27' : '#E24B4A';
  const getMention = (m) => m >= 16 ? 'Très Bien' : m >= 14 ? 'Bien' : m >= 12 ? 'Assez Bien' : m >= 10 ? 'Passable' : 'Insuffisant';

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
          {navItems.map(item => (
            <div key={item.path} onClick={() => navigate(item.path)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer', background: item.path === '/bulletin' ? '#1D9E75' : 'transparent' }}>
              <i className={`ti ${item.icon}`} style={{ color: item.path === '/bulletin' ? 'white' : '#5DCAA5', fontSize: 17 }} />
              <span style={{ color: item.path === '/bulletin' ? 'white' : '#9FE1CB', fontSize: 13, fontWeight: item.path === '/bulletin' ? 500 : 400 }}>{item.label}</span>
            </div>
          ))}
        </div>
        <div style={{ padding: 12 }}>
          <div onClick={() => { logout(); navigate('/connexion'); }} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer' }}>
            <i className="ti ti-logout" style={{ color: '#5DCAA5', fontSize: 17 }} />
            <span style={{ color: '#9FE1CB', fontSize: 13 }}>Déconnexion</span>
          </div>
        </div>
      </div>

      <div style={{ marginLeft: 220, flex: 1, background: '#F8F9FC', minHeight: '100vh' }}>
        <div style={{ background: 'white', borderBottom: '0.5px solid #F0F0F0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Bulletin scolaire</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Basé sur tes notes réelles</p>
          </div>
          <button onClick={telechargerBulletin} disabled={chargement || moyennes.length === 0} style={{ background: chargement || moyennes.length === 0 ? '#9CA3AF' : '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: chargement || moyennes.length === 0 ? 'not-allowed' : 'pointer', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="ti ti-download" style={{ fontSize: 15 }} />
            {chargement ? 'Génération...' : 'Télécharger PDF'}
          </button>
        </div>

        <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>

          {/* APERÇU BULLETIN */}
          <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, overflow: 'hidden', marginBottom: 20 }}>

            {/* EN-TÊTE */}
            <div style={{ background: '#0F2318', padding: '28px 32px', textAlign: 'center' }}>
              <p style={{ color: '#5DCAA5', fontSize: 13, margin: '0 0 4px' }}>KARLORA</p>
              <h2 style={{ color: 'white', fontSize: 20, fontWeight: 500, margin: '0 0 4px' }}>Bulletin Scolaire</h2>
              <p style={{ color: '#9FE1CB', fontSize: 13, margin: 0 }}>Année scolaire 2025-2026</p>
            </div>

            {/* INFOS ÉTUDIANT */}
            <div style={{ padding: '20px 32px', borderBottom: '0.5px solid #F0F0F0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { label: 'Nom', value: etudiant?.nom },
                { label: 'Email', value: etudiant?.email },
                { label: 'Classe', value: etudiant?.classe || 'Non définie' },
                { label: 'Spécialité', value: etudiant?.specialite || 'Non définie' },
                { label: 'Université', value: etudiant?.universite || 'Non définie' },
              ].map((info, i) => (
                <div key={i}>
                  <span style={{ fontSize: 11, color: '#6b7280' }}>{info.label}</span>
                  <p style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e', margin: '2px 0 0' }}>{info.value}</p>
                </div>
              ))}
            </div>

            {/* TABLEAU NOTES */}
            <div style={{ padding: '20px 32px' }}>
              {moyennes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <i className="ti ti-file-text" style={{ fontSize: 40, color: '#D1D5DB', display: 'block', marginBottom: 12 }} />
                  <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Aucune note — ajoute tes résultats dans la section Notes !</p>
                </div>
              ) : (
                <>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8F9FC' }}>
                        {['Matière', 'Moyenne', 'Mention', 'Examens'].map(h => (
                          <th key={h} style={{ padding: '10px 12px', fontSize: 12, fontWeight: 500, color: '#6b7280', textAlign: 'left', borderBottom: '0.5px solid #F0F0F0' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {moyennes.map((m, i) => (
                        <tr key={i} style={{ borderBottom: '0.5px solid #F0F0F0' }}>
                          <td style={{ padding: '12px', fontSize: 13, color: '#1a1a2e', fontWeight: 500 }}>{m.matiere}</td>
                          <td style={{ padding: '12px', fontSize: 14, fontWeight: 500, color: getMoyenneColor(m.moyenne) }}>{m.moyenne}/20</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{ background: getMoyenneColor(m.moyenne) + '20', color: getMoyenneColor(m.moyenne), fontSize: 11, padding: '3px 10px', borderRadius: 20 }}>
                              {getMention(m.moyenne)}
                            </span>
                          </td>
                          <td style={{ padding: '12px', fontSize: 12, color: '#6b7280' }}>{m.nombre_examens}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* MOYENNE GÉNÉRALE */}
                  {moyenneGenerale?.moyenne_generale && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, padding: '14px 12px', background: '#F8F9FC', borderRadius: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 500, color: '#1a1a2e' }}>Moyenne générale</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontSize: 18, fontWeight: 500, color: getMoyenneColor(moyenneGenerale.moyenne_generale) }}>
                          {moyenneGenerale.moyenne_generale}/20
                        </span>
                        <span style={{ background: getMoyenneColor(moyenneGenerale.moyenne_generale) + '20', color: getMoyenneColor(moyenneGenerale.moyenne_generale), fontSize: 12, padding: '4px 12px', borderRadius: 20, fontWeight: 500 }}>
                          {getMention(moyenneGenerale.moyenne_generale)}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* NOTE INFO */}
          <div style={{ background: '#EAF3DE', border: '0.5px solid #1D9E7530', borderRadius: 10, padding: '14px 16px', display: 'flex', gap: 10 }}>
            <i className="ti ti-info-circle" style={{ color: '#1D9E75', fontSize: 18, flexShrink: 0 }} />
            <p style={{ fontSize: 13, color: '#3B6D11', margin: 0, lineHeight: 1.6 }}>
              Le bulletin contient uniquement tes notes réelles saisies manuellement. Les appréciations sont générées automatiquement par l'IA. Clique sur "Télécharger PDF" pour obtenir ton bulletin complet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
