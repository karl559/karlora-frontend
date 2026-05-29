import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import Sidebar from '../components/Sidebar';

const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#1a1a2e' };
const labelStyle = { fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 6 };
const COULEURS = ['#1D9E75', '#6C63FF', '#EF9F27', '#E24B4A', '#D4537E', '#3B82F6'];

export default function Groupes() {
  const navigate = useNavigate();
  const [groupes, setGroupes] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [form, setForm] = useState({ nom: '', matiere_id: '' });

  useEffect(() => { chargerDonnees(); }, []);

  const chargerDonnees = async () => {
    try {
      const [grpRes, matRes] = await Promise.all([API.get('/groupes'), API.get('/matieres')]);
      setGroupes(grpRes.data); setMatieres(matRes.data);
      if (matRes.data.length > 0) setForm(f => ({ ...f, matiere_id: matRes.data[0].id }));
    } catch (err) { console.error(err); }
  };

  const creerGroupe = async () => {
    setChargement(true);
    try { await API.post('/groupes', form); setShowModal(false); chargerDonnees(); }
    catch (err) { alert('Erreur création groupe'); }
    finally { setChargement(false); }
  };

  const rejoindreGroupe = async (id) => {
    try { await API.post(`/groupes/${id}/rejoindre`); chargerDonnees(); }
    catch (err) { alert(err.response?.data?.message || 'Erreur'); }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <Sidebar active="/groupes" />
      <div style={{ marginLeft: 220, flex: 1, background: '#F8F9FC', minHeight: '100vh' }}>
        <div style={{ background: 'white', borderBottom: '0.5px solid #F0F0F0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Groupes d'étude</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Collabore avec d'autres étudiants</p>
          </div>
          <button onClick={() => setShowModal(true)} style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>+ Créer un groupe</button>
        </div>
        <div style={{ padding: 24 }}>
          {groupes.length === 0 ? (
            <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: '64px 24px', textAlign: 'center' }}>
              <i className="ti ti-users" style={{ fontSize: 48, color: '#D1D5DB', display: 'block', marginBottom: 12 }} />
              <p style={{ fontSize: 15, fontWeight: 500, color: '#1a1a2e', margin: '0 0 8px' }}>Aucun groupe</p>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 20px' }}>Crée un groupe ou rejoins-en un !</p>
              <button onClick={() => setShowModal(true)} style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>+ Créer un groupe</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
              {groupes.map((g, i) => (
                <div key={g.id} style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 20 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: COULEURS[i % COULEURS.length] + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                    <i className="ti ti-users" style={{ color: COULEURS[i % COULEURS.length], fontSize: 20 }} />
                  </div>
                  <p style={{ fontSize: 14, fontWeight: 500, color: '#1a1a2e', margin: '0 0 4px' }}>{g.nom}</p>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 4px' }}>Matière : {g.matiere}</p>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 16px' }}>{g.nombre_membres} membre(s) · Créé par {g.createur}</p>
                  <button onClick={() => rejoindreGroupe(g.id)} style={{ width: '100%', background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 8, padding: '8px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>Rejoindre</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 420, maxWidth: '90vw' }}>
            <h3 style={{ fontSize: 16, fontWeight: 500, margin: '0 0 20px', color: '#1a1a2e' }}>Créer un groupe</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label style={labelStyle}>Nom du groupe</label>
                <input type="text" placeholder="Ex: Groupe Algo L2" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} style={inputStyle} />
              </div>
              <div><label style={labelStyle}>Matière</label>
                <select value={form.matiere_id} onChange={e => setForm({ ...form, matiere_id: e.target.value })} style={inputStyle}>
                  {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setShowModal(false)} style={{ flex: 1, background: '#F3F4F6', color: '#6b7280', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer' }}>Annuler</button>
                <button onClick={creerGroupe} disabled={chargement} style={{ flex: 1, background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                  {chargement ? 'Création...' : 'Créer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
