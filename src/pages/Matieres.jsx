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

const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#1a1a2e' };
const labelStyle = { fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 6 };

const COULEURS = ['#1D9E75', '#6C63FF', '#EF9F27', '#E24B4A', '#D4537E', '#3B82F6'];

export default function Matieres() {
  const { etudiant, logout } = useAuth();
  const navigate = useNavigate();
  const [matieres, setMatieres] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [form, setForm] = useState({ nom: '', description: '' });

  useEffect(() => { chargerMatieres(); }, []);

  const chargerMatieres = async () => {
    try {
      const res = await API.get('/matieres');
      setMatieres(res.data);
    } catch (err) { console.error(err); }
  };

  const ajouterMatiere = async () => {
    setChargement(true);
    try {
      await API.post('/matieres', form);
      setShowModal(false);
      setForm({ nom: '', description: '' });
      chargerMatieres();
    } catch (err) { alert('Erreur ajout matière'); }
    finally { setChargement(false); }
  };

  const supprimerMatiere = async (id) => {
    if (!window.confirm('Supprimer cette matière ?')) return;
    try {
      await API.delete(`/matieres/${id}`);
      chargerMatieres();
    } catch (err) { alert('Erreur suppression'); }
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
          {navItems.map(item => (
            <div key={item.path} onClick={() => navigate(item.path)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer', background: item.path === '/matieres' ? '#1D9E75' : 'transparent' }}>
              <i className={`ti ${item.icon}`} style={{ color: item.path === '/matieres' ? 'white' : '#5DCAA5', fontSize: 17 }} />
              <span style={{ color: item.path === '/matieres' ? 'white' : '#9FE1CB', fontSize: 13, fontWeight: item.path === '/matieres' ? 500 : 400 }}>{item.label}</span>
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
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Matières</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>{matieres.length} matières disponibles</p>
          </div>
          <button onClick={() => setShowModal(true)} style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
            + Nouvelle matière
          </button>
        </div>

        <div style={{ padding: 24 }}>
          {matieres.length === 0 ? (
            <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: '64px 24px', textAlign: 'center' }}>
              <i className="ti ti-book" style={{ fontSize: 48, color: '#D1D5DB', display: 'block', marginBottom: 12 }} />
              <p style={{ fontSize: 15, fontWeight: 500, color: '#1a1a2e', margin: '0 0 8px' }}>Aucune matière</p>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 20px' }}>Crée ta première matière pour commencer !</p>
              <button onClick={() => setShowModal(true)} style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                + Créer une matière
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
              {matieres.map((m, i) => (
                <div key={m.id} style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: COULEURS[i % COULEURS.length] + '20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="ti ti-book" style={{ color: COULEURS[i % COULEURS.length], fontSize: 20 }} />
                    </div>
                    <button onClick={() => supprimerMatiere(m.id)} style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 6, padding: '4px 8px', fontSize: 12, cursor: 'pointer' }}>
                      <i className="ti ti-trash" style={{ fontSize: 13 }} />
                    </button>
                  </div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 500, color: '#1a1a2e', margin: '0 0 4px' }}>{m.nom}</p>
                    <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>{m.description || 'Aucune description'}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                    <button onClick={() => navigate(`/quiz?matiere_id=${m.id}`)} style={{ flex: 1, background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 8, padding: '7px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
                      Quiz IA
                    </button>
                    <button onClick={() => navigate('/notes')} style={{ flex: 1, background: '#F8F9FC', color: '#6b7280', border: '0.5px solid #F0F0F0', borderRadius: 8, padding: '7px', fontSize: 12, cursor: 'pointer' }}>
                      Notes
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 420, maxWidth: '90vw' }}>
            <h3 style={{ fontSize: 16, fontWeight: 500, margin: '0 0 20px', color: '#1a1a2e' }}>Nouvelle matière</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={labelStyle}>Nom de la matière</label>
                <input type="text" placeholder="Ex: Algorithmique" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Description (optionnel)</label>
                <textarea placeholder="Description du cours..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ ...inputStyle, height: 80, resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button onClick={() => setShowModal(false)} style={{ flex: 1, background: '#F3F4F6', color: '#6b7280', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer' }}>Annuler</button>
                <button onClick={ajouterMatiere} disabled={chargement} style={{ flex: 1, background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                  {chargement ? 'Ajout...' : 'Créer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
