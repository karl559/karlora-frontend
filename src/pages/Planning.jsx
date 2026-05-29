import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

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

const Sidebar = ({ active }) => {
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
          <div key={item.path} onClick={() => navigate(item.path)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer', background: item.path === active ? '#1D9E75' : 'transparent' }}>
            <i className={`ti ${item.icon}`} style={{ color: item.path === active ? 'white' : '#5DCAA5', fontSize: 17 }} />
            <span style={{ color: item.path === active ? 'white' : '#9FE1CB', fontSize: 13, fontWeight: item.path === active ? 500 : 400 }}>{item.label}</span>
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
  );
};

export default function Planning() {
  const navigate = useNavigate();
  const [matieres, setMatieres] = useState([]);
  const [emploi, setEmploi] = useState([]);
  const [devoirs, setDevoirs] = useState([]);
  const [onglet, setOnglet] = useState('emploi');
  const [showModal, setShowModal] = useState(false);
  const [showModalDevoir, setShowModalDevoir] = useState(false);
  const [formCours, setFormCours] = useState({ matiere_id: '', jour: 'Lundi', heure_debut: '', heure_fin: '', salle: '' });
  const [formDevoir, setFormDevoir] = useState({ matiere_id: '', titre: '', description: '', date_limite: '' });
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      const [matRes, empRes, devRes] = await Promise.all([
        API.get('/matieres'),
        API.get('/emploi'),
        API.get('/devoirs'),
      ]);
      setMatieres(matRes.data);
      setEmploi(empRes.data);
      setDevoirs(devRes.data);
      if (matRes.data.length > 0) {
        setFormCours(f => ({ ...f, matiere_id: matRes.data[0].id }));
        setFormDevoir(f => ({ ...f, matiere_id: matRes.data[0].id }));
      }
    } catch (err) { console.error(err); }
  };

  const ajouterCours = async () => {
    setChargement(true);
    try {
      await API.post('/emploi', formCours);
      setShowModal(false);
      chargerDonnees();
    } catch (err) { alert('Erreur ajout cours'); }
    finally { setChargement(false); }
  };

  const ajouterDevoir = async () => {
    setChargement(true);
    try {
      await API.post('/devoirs', formDevoir);
      setShowModalDevoir(false);
      chargerDonnees();
    } catch (err) { alert('Erreur ajout devoir'); }
    finally { setChargement(false); }
  };

  const supprimerCours = async (id) => {
    await API.delete(`/emploi/${id}`);
    chargerDonnees();
  };

  const completerDevoir = async (id) => {
    await API.put(`/devoirs/${id}/complete`);
    chargerDonnees();
  };

  const genererQuizDevoir = async (devoir) => {
    navigate(`/quiz?matiere_id=${devoir.matiere_id}&titre=${devoir.titre}`);
  };

  const getAlertColor = (jours) => {
    if (jours <= 1) return { bg: '#FEE2E2', color: '#DC2626', label: '⚠️ Demain !' };
    if (jours <= 2) return { bg: '#FFF4E6', color: '#EF9F27', label: '📅 Dans 2 jours' };
    return { bg: '#EAF3DE', color: '#3B6D11', label: `Dans ${jours} jours` };
  };

  const coursParJour = (jour) => emploi.filter(c => c.jour === jour);

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#1a1a2e' };
  const labelStyle = { fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 6 };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <Sidebar active="/planning" />

      <div style={{ marginLeft: 220, flex: 1, background: '#F8F9FC', minHeight: '100vh' }}>

        {/* TOP BAR */}
        <div style={{ background: 'white', borderBottom: '0.5px solid #F0F0F0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Planning</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Emploi du temps & Devoirs à venir</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setShowModal(true)} style={{ background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
              + Ajouter un cours
            </button>
            <button onClick={() => setShowModalDevoir(true)} style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
              + Ajouter un devoir
            </button>
          </div>
        </div>

        <div style={{ padding: 24 }}>

          {/* ALERTES DEVOIRS */}
          {devoirs.filter(d => d.jours_restants <= 2).length > 0 && (
            <div style={{ marginBottom: 20 }}>
              {devoirs.filter(d => d.jours_restants <= 2).map(d => {
                const alert = getAlertColor(d.jours_restants);
                return (
                  <div key={d.id} style={{ background: alert.bg, border: `1px solid ${alert.color}30`, borderRadius: 10, padding: '12px 16px', marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <i className="ti ti-bell-ringing" style={{ color: alert.color, fontSize: 18 }} />
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 500, color: alert.color, margin: 0 }}>
                          {alert.label} — {d.titre}
                        </p>
                        <p style={{ fontSize: 12, color: alert.color, margin: 0, opacity: 0.8 }}>
                          Matière : {d.matiere} — Révise maintenant !
                        </p>
                      </div>
                    </div>
                    <button onClick={() => genererQuizDevoir(d)} style={{ background: alert.color, color: 'white', border: 'none', borderRadius: 8, padding: '6px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
                      Quiz de révision
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* ONGLETS */}
          <div style={{ display: 'flex', gap: 4, background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 10, padding: 4, marginBottom: 20, width: 'fit-content' }}>
            {[{ id: 'emploi', label: 'Emploi du temps', icon: 'ti-calendar' }, { id: 'devoirs', label: 'Devoirs', icon: 'ti-clipboard-list' }].map(o => (
              <button key={o.id} onClick={() => setOnglet(o.id)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: onglet === o.id ? '#1D9E75' : 'transparent', color: onglet === o.id ? 'white' : '#6b7280', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer', fontWeight: onglet === o.id ? 500 : 400 }}>
                <i className={`ti ${o.icon}`} style={{ fontSize: 15 }} />
                {o.label}
              </button>
            ))}
          </div>

          {/* EMPLOI DU TEMPS */}
          {onglet === 'emploi' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
              {JOURS.map(jour => (
                <div key={jour} style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, overflow: 'hidden' }}>
                  <div style={{ background: '#0F2318', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <p style={{ color: 'white', fontSize: 13, fontWeight: 500, margin: 0 }}>{jour}</p>
                    <span style={{ background: '#1D9E75', color: 'white', fontSize: 11, padding: '2px 8px', borderRadius: 20 }}>
                      {coursParJour(jour).length} cours
                    </span>
                  </div>
                  <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 80 }}>
                    {coursParJour(jour).length === 0 ? (
                      <p style={{ fontSize: 12, color: '#9CA3AF', textAlign: 'center', padding: '16px 0', margin: 0 }}>Aucun cours</p>
                    ) : (
                      coursParJour(jour).map(cours => (
                        <div key={cours.id} style={{ background: '#EAF3DE', borderRadius: 8, padding: '10px 12px', borderLeft: '3px solid #1D9E75' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                              <p style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e', margin: '0 0 3px' }}>{cours.matiere}</p>
                              <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>
                                {cours.heure_debut?.substring(0, 5)} — {cours.heure_fin?.substring(0, 5)}
                                {cours.salle && ` · ${cours.salle}`}
                              </p>
                            </div>
                            <button onClick={() => supprimerCours(cours.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2 }}>
                              <i className="ti ti-trash" style={{ color: '#E24B4A', fontSize: 14 }} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* DEVOIRS */}
          {onglet === 'devoirs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {devoirs.length === 0 ? (
                <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: '48px 24px', textAlign: 'center' }}>
                  <i className="ti ti-clipboard-list" style={{ fontSize: 40, color: '#D1D5DB', display: 'block', marginBottom: 12 }} />
                  <p style={{ fontSize: 14, color: '#6b7280', margin: 0 }}>Aucun devoir à venir — profites-en pour réviser !</p>
                </div>
              ) : (
                devoirs.map(d => {
                  const alert = getAlertColor(d.jours_restants);
                  return (
                    <div key={d.id} style={{ background: 'white', border: `0.5px solid ${d.jours_restants <= 2 ? alert.color + '40' : '#F0F0F0'}`, borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: alert.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <i className="ti ti-clipboard-list" style={{ color: alert.color, fontSize: 20 }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <p style={{ fontSize: 14, fontWeight: 500, color: '#1a1a2e', margin: 0 }}>{d.titre}</p>
                          <span style={{ background: alert.bg, color: alert.color, fontSize: 11, padding: '2px 8px', borderRadius: 20, whiteSpace: 'nowrap' }}>
                            {alert.label}
                          </span>
                        </div>
                        <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
                          {d.matiere} · Avant le {new Date(d.date_limite).toLocaleDateString('fr-FR')}
                        </p>
                        {d.description && <p style={{ fontSize: 12, color: '#9CA3AF', margin: '4px 0 0' }}>{d.description}</p>}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <button onClick={() => genererQuizDevoir(d)} style={{ background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
                          Quiz IA
                        </button>
                        <button onClick={() => completerDevoir(d.id)} style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
                          ✓ Fait
                        </button>
                        <button onClick={() => API.delete(`/devoirs/${d.id}`).then(chargerDonnees)} style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 8, padding: '7px 10px', fontSize: 12, cursor: 'pointer' }}>
                          <i className="ti ti-trash" style={{ fontSize: 14 }} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* MODAL COURS */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 440, maxWidth: '90vw' }}>
            <h3 style={{ fontSize: 16, fontWeight: 500, margin: '0 0 20px', color: '#1a1a2e' }}>Ajouter un cours</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={labelStyle}>Matière</label>
                <select value={formCours.matiere_id} onChange={e => setFormCours({ ...formCours, matiere_id: e.target.value })} style={inputStyle}>
                  {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Jour</label>
                <select value={formCours.jour} onChange={e => setFormCours({ ...formCours, jour: e.target.value })} style={inputStyle}>
                  {JOURS.map(j => <option key={j}>{j}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>Heure début</label>
                  <input type="time" value={formCours.heure_debut} onChange={e => setFormCours({ ...formCours, heure_debut: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Heure fin</label>
                  <input type="time" value={formCours.heure_fin} onChange={e => setFormCours({ ...formCours, heure_fin: e.target.value })} style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Salle (optionnel)</label>
                <input type="text" placeholder="Ex: Amphi A" value={formCours.salle} onChange={e => setFormCours({ ...formCours, salle: e.target.value })} style={inputStyle} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button onClick={() => setShowModal(false)} style={{ flex: 1, background: '#F3F4F6', color: '#6b7280', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer' }}>Annuler</button>
                <button onClick={ajouterCours} disabled={chargement} style={{ flex: 1, background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                  {chargement ? 'Ajout...' : 'Ajouter'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DEVOIR */}
      {showModalDevoir && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 440, maxWidth: '90vw' }}>
            <h3 style={{ fontSize: 16, fontWeight: 500, margin: '0 0 20px', color: '#1a1a2e' }}>Ajouter un devoir</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={labelStyle}>Matière</label>
                <select value={formDevoir.matiere_id} onChange={e => setFormDevoir({ ...formDevoir, matiere_id: e.target.value })} style={inputStyle}>
                  {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Titre du devoir</label>
                <input type="text" placeholder="Ex: Examen de Base de données" value={formDevoir.titre} onChange={e => setFormDevoir({ ...formDevoir, titre: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Description (optionnel)</label>
                <textarea placeholder="Chapitres concernés, consignes..." value={formDevoir.description} onChange={e => setFormDevoir({ ...formDevoir, description: e.target.value })} style={{ ...inputStyle, height: 80, resize: 'vertical' }} />
              </div>
              <div>
                <label style={labelStyle}>Date limite</label>
                <input type="date" value={formDevoir.date_limite} onChange={e => setFormDevoir({ ...formDevoir, date_limite: e.target.value })} style={inputStyle} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button onClick={() => setShowModalDevoir(false)} style={{ flex: 1, background: '#F3F4F6', color: '#6b7280', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer' }}>Annuler</button>
                <button onClick={ajouterDevoir} disabled={chargement} style={{ flex: 1, background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                  {chargement ? 'Ajout...' : 'Ajouter'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
