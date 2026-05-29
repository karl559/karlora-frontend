import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import Sidebar from '../components/Sidebar';

const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#1a1a2e' };
const labelStyle = { fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 6 };

export default function Notes() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [matieres, setMatieres] = useState([]);
  const [notes, setNotes] = useState([]);
  const [moyennes, setMoyennes] = useState([]);
  const [moyenneGenerale, setMoyenneGenerale] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [form, setForm] = useState({ matiere_id: '', note: '', note_max: 20, type_examen: 'Examen final', semestre: 'S1', annee_scolaire: '2025-2026', date_examen: '' });

  useEffect(() => { chargerDonnees(); }, []);

  const chargerDonnees = async () => {
    try {
      const [matRes, notRes, moyRes, moyGenRes] = await Promise.all([
        API.get('/matieres'), API.get('/notes'),
        API.get('/notes/moyennes'), API.get('/notes/moyenne-generale'),
      ]);
      setMatieres(matRes.data); setNotes(notRes.data);
      setMoyennes(moyRes.data); setMoyenneGenerale(moyGenRes.data);
      if (matRes.data.length > 0) setForm(f => ({ ...f, matiere_id: matRes.data[0].id }));
    } catch (err) { console.error(err); }
  };

  const ajouterNote = async () => {
    setChargement(true);
    try { await API.post('/notes', form); setShowModal(false); chargerDonnees(); }
    catch (err) { alert('Erreur ajout note'); }
    finally { setChargement(false); }
  };

  const getMoyenneColor = (m) => m >= 14 ? '#1D9E75' : m >= 10 ? '#EF9F27' : '#E24B4A';
  const getMention = (m) => m >= 16 ? 'Très Bien' : m >= 14 ? 'Bien' : m >= 12 ? 'Assez Bien' : m >= 10 ? 'Passable' : 'Insuffisant';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <Sidebar active="/notes" />
      <div style={{ marginLeft: 220, flex: 1, background: '#F8F9FC', minHeight: '100vh' }}>
        <div style={{ background: 'white', borderBottom: '0.5px solid #F0F0F0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Mes Notes</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Suivi de tes résultats scolaires</p>
          </div>
          <button onClick={() => setShowModal(true)} style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>+ Ajouter une note</button>
        </div>
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {moyenneGenerale?.moyenne_generale && (
            <div style={{ background: '#0F2318', borderRadius: 12, padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: '#5DCAA5', fontSize: 13, margin: '0 0 4px' }}>Moyenne générale</p>
                <p style={{ color: 'white', fontSize: 32, fontWeight: 500, margin: '0 0 4px' }}>{moyenneGenerale.moyenne_generale}/20</p>
                <p style={{ color: '#9FE1CB', fontSize: 13, margin: 0 }}>{getMention(moyenneGenerale.moyenne_generale)} · {moyenneGenerale.nombre_matieres} matières</p>
              </div>
              <div style={{ width: 80, height: 80, borderRadius: '50%', border: `4px solid ${getMoyenneColor(moyenneGenerale.moyenne_generale)}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'white', fontSize: 20, fontWeight: 500 }}>{moyenneGenerale.moyenne_generale}</span>
              </div>
            </div>
          )}
          <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 22 }}>
            <p style={{ fontSize: 14, fontWeight: 500, margin: '0 0 18px', color: '#1a1a2e' }}>Moyennes par matière</p>
            {moyennes.length === 0 ? (
              <p style={{ color: '#6b7280', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>Aucune note — ajoute tes résultats !</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {moyennes.map((m, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontSize: 13, color: '#1a1a2e', width: 160, flexShrink: 0 }}>{m.matiere}</span>
                    <div style={{ flex: 1, background: '#F3F4F6', borderRadius: 20, height: 8 }}>
                      <div style={{ background: getMoyenneColor(m.moyenne), borderRadius: 20, height: 8, width: `${(m.moyenne / 20) * 100}%` }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 500, color: getMoyenneColor(m.moyenne), width: 50, textAlign: 'right' }}>{m.moyenne}/20</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 22 }}>
            <p style={{ fontSize: 14, fontWeight: 500, margin: '0 0 18px', color: '#1a1a2e' }}>Toutes les notes</p>
            {notes.length === 0 ? (
              <p style={{ color: '#6b7280', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>Aucune note enregistrée</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                {notes.map((n, i) => (
                  <div key={i} style={{ background: '#F8F9FC', border: '0.5px solid #F0F0F0', borderRadius: 10, padding: '14px 16px', borderLeft: `3px solid ${getMoyenneColor(n.note_sur_20)}` }}>
                    <p style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e', margin: '0 0 4px' }}>{n.matiere}</p>
                    <p style={{ fontSize: 22, fontWeight: 500, color: getMoyenneColor(n.note_sur_20), margin: '0 0 4px' }}>{n.note_sur_20}/20</p>
                    <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>{n.type_examen} · {n.semestre}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 440, maxWidth: '90vw' }}>
            <h3 style={{ fontSize: 16, fontWeight: 500, margin: '0 0 20px', color: '#1a1a2e' }}>Ajouter une note</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label style={labelStyle}>Matière</label>
                <select value={form.matiere_id} onChange={e => setForm({ ...form, matiere_id: e.target.value })} style={inputStyle}>
                  {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label style={labelStyle}>Note obtenue</label>
                  <input type="number" min="0" max="20" step="0.5" placeholder="15" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} style={inputStyle} />
                </div>
                <div><label style={labelStyle}>Note maximale</label>
                  <input type="number" value={form.note_max} onChange={e => setForm({ ...form, note_max: e.target.value })} style={inputStyle} />
                </div>
              </div>
              <div><label style={labelStyle}>Type d'examen</label>
                <select value={form.type_examen} onChange={e => setForm({ ...form, type_examen: e.target.value })} style={inputStyle}>
                  {['Examen final', 'Contrôle continu', 'TP', 'Partiel', 'Rattrapage', 'Devoir maison'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label style={labelStyle}>Semestre</label>
                  <select value={form.semestre} onChange={e => setForm({ ...form, semestre: e.target.value })} style={inputStyle}>
                    {['S1', 'S2'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div><label style={labelStyle}>Date</label>
                  <input type="date" value={form.date_examen} onChange={e => setForm({ ...form, date_examen: e.target.value })} style={inputStyle} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setShowModal(false)} style={{ flex: 1, background: '#F3F4F6', color: '#6b7280', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer' }}>Annuler</button>
                <button onClick={ajouterNote} disabled={chargement} style={{ flex: 1, background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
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
