import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import Sidebar from '../components/Sidebar';

const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#1a1a2e' };
const labelStyle = { fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 6 };

export default function Cours() {
  const navigate = useNavigate();
  const [matieres, setMatieres] = useState([]);
  const [cours, setCours] = useState([]);
  const [coursSelectionne, setCoursSelectionne] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [form, setForm] = useState({ matiere_id: '', titre: '' });
  const [fichier, setFichier] = useState(null);

  useEffect(() => { chargerDonnees(); }, []);

  const chargerDonnees = async () => {
    try {
      const [matRes, coursRes] = await Promise.all([
        API.get('/matieres'),
        API.get('/ia/cours'),
      ]);
      setMatieres(matRes.data);
      setCours(coursRes.data);
      if (matRes.data.length > 0) setForm(f => ({ ...f, matiere_id: matRes.data[0].id }));
    } catch (err) { console.error(err); }
  };

  const supprimerCours = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Supprimer ce cours ?')) return;
    try {
      await API.delete(`/ia/cours/${id}`);
      if (coursSelectionne?.id === id) setCoursSelectionne(null);
      chargerDonnees();
    } catch (err) { alert('Erreur suppression'); }
  };

  const uploaderCours = async () => {
    if (!fichier) return alert('Sélectionne un fichier PDF');
    if (!form.titre) return alert('Ajoute un titre');
    setChargement(true);
    try {
      const formData = new FormData();
      formData.append('pdf', fichier);
      formData.append('matiere_id', form.matiere_id);
      formData.append('titre', form.titre);
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3000/api/ia/cours/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (data.cours) {
        if (data.dejaExistant) {
          alert('Ce cours existe déjà dans ta bibliothèque !');
        }
        setShowModal(false);
        setFichier(null);
        setForm(f => ({ ...f, titre: '' }));
        chargerDonnees();
      } else {
        alert(data.message || 'Erreur upload');
      }
    } catch (err) { alert('Erreur upload PDF'); }
    finally { setChargement(false); }
  };

  const getPointsCles = (c) => {
    try { return c.points_cles ? JSON.parse(c.points_cles) : []; }
    catch { return []; }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <Sidebar active="/cours" />
      <div style={{ marginLeft: 220, flex: 1, background: '#F8F9FC', minHeight: '100vh' }}>

        {/* TOP BAR */}
        <div style={{ background: 'white', borderBottom: '0.5px solid #F0F0F0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>
              {coursSelectionne ? `📄 ${coursSelectionne.titre}` : 'Mes cours PDF'}
            </p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
              {coursSelectionne ? coursSelectionne.matiere : "L'IA analyse tes cours pour générer des quiz personnalisés"}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {coursSelectionne && (
              <button onClick={() => setCoursSelectionne(null)} style={{ background: '#F3F4F6', color: '#6b7280', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer' }}>
                ← Retour
              </button>
            )}
            <button onClick={() => setShowModal(true)} style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
              + Uploader un cours
            </button>
          </div>
        </div>

        <div style={{ padding: 24 }}>

          {/* VUE SYNTHÈSE */}
          {coursSelectionne ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* POINTS CLÉS */}
              {getPointsCles(coursSelectionne).length > 0 && (
                <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <div style={{ width: 36, height: 36, background: '#FEE2E2', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="ti ti-key" style={{ color: '#DC2626', fontSize: 18 }} />
                    </div>
                    <p style={{ fontSize: 15, fontWeight: 500, color: '#1a1a2e', margin: 0 }}>🔴 Points clés à retenir</p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {getPointsCles(coursSelectionne).map((point, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 16px', background: '#FFF5F5', border: '0.5px solid #FECACA', borderRadius: 10, borderLeft: '3px solid #DC2626' }}>
                        <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                          <span style={{ color: 'white', fontSize: 11, fontWeight: 500 }}>{i + 1}</span>
                        </div>
                        <p style={{ fontSize: 13, color: '#DC2626', margin: 0, lineHeight: 1.6, fontWeight: 500 }}>{point}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SYNTHÈSE */}
              {coursSelectionne.synthese && (
                <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <div style={{ width: 36, height: 36, background: '#EAF3DE', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="ti ti-file-text" style={{ color: '#1D9E75', fontSize: 18 }} />
                    </div>
                    <p style={{ fontSize: 15, fontWeight: 500, color: '#1a1a2e', margin: 0 }}>Synthèse du cours</p>
                  </div>
                  <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap' }}>
                    {coursSelectionne.synthese}
                  </p>
                </div>
              )}

              {/* PAS DE SYNTHÈSE */}
              {!coursSelectionne.synthese && getPointsCles(coursSelectionne).length === 0 && (
                <div style={{ background: '#FFF9E6', border: '0.5px solid #FCD34D', borderRadius: 12, padding: 20, textAlign: 'center' }}>
                  <i className="ti ti-info-circle" style={{ fontSize: 32, color: '#EF9F27', display: 'block', marginBottom: 8 }} />
                  <p style={{ fontSize: 13, color: '#92400E', margin: 0 }}>
                    Ce cours a été uploadé avant la fonctionnalité de synthèse. Supprime-le et re-uploade-le !
                  </p>
                </div>
              )}

              {/* ACTIONS */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ background: '#0F2318', borderRadius: 12, padding: 20 }}>
                  <p style={{ color: 'white', fontSize: 14, fontWeight: 500, margin: '0 0 4px' }}>Prêt à te tester ?</p>
                  <p style={{ color: '#9FE1CB', fontSize: 13, margin: '0 0 16px' }}>Génère un quiz basé sur ce cours</p>
                  <button
                    onClick={() => navigate(`/quiz?matiere_id=${coursSelectionne.matiere_id}`)}
                    style={{ width: '100%', background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}
                  >
                    Générer un quiz
                  </button>
                </div>
                <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 20 }}>
                  <p style={{ color: '#1a1a2e', fontSize: 14, fontWeight: 500, margin: '0 0 4px' }}>Fichier PDF</p>
                  <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 16px' }}>Télécharger le cours original</p>
                  {coursSelectionne.fichier_url && coursSelectionne.fichier_url !== 'local' ? (
                    <a
                      href={coursSelectionne.fichier_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ display: 'block', width: '100%', background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer', fontWeight: 500, textAlign: 'center', textDecoration: 'none', boxSizing: 'border-box' }}
                    >
                      <i className="ti ti-download" style={{ fontSize: 14, marginRight: 6 }} />
                      Télécharger PDF
                    </a>
                  ) : (
                    <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>PDF non disponible au téléchargement</p>
                  )}
                </div>
              </div>
            </div>

          ) : (

            /* VUE LISTE */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              <div style={{ background: '#0F2318', borderRadius: 12, padding: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 44, height: 44, background: '#1D9E75', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="ti ti-brain" style={{ color: 'white', fontSize: 22 }} />
                </div>
                <div>
                  <p style={{ color: 'white', fontSize: 14, fontWeight: 500, margin: '0 0 4px' }}>Comment ça fonctionne ?</p>
                  <p style={{ color: '#9FE1CB', fontSize: 13, margin: 0, lineHeight: 1.6 }}>
                    Upload ton PDF → L'IA génère une synthèse + les points clés en rouge → Quiz basé exactement sur ton cours !
                  </p>
                </div>
              </div>

              {cours.length === 0 ? (
                <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: '64px 24px', textAlign: 'center' }}>
                  <i className="ti ti-file-text" style={{ fontSize: 48, color: '#D1D5DB', display: 'block', marginBottom: 12 }} />
                  <p style={{ fontSize: 15, fontWeight: 500, color: '#1a1a2e', margin: '0 0 8px' }}>Aucun cours uploadé</p>
                  <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 20px' }}>Upload tes PDFs pour que l'IA les analyse !</p>
                  <button onClick={() => setShowModal(true)} style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                    + Uploader un cours
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
                  {cours.map((c, i) => (
                    <div
                      key={i}
                      onClick={() => setCoursSelectionne(c)}
                      style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 20, cursor: 'pointer' }}
                    >
                      {/* Header carte */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div style={{ width: 42, height: 42, background: '#FEE2E2', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <i className="ti ti-file-text" style={{ color: '#DC2626', fontSize: 20 }} />
                        </div>
                        <button
                          onClick={e => supprimerCours(c.id, e)}
                          style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 6, padding: '4px 8px', fontSize: 12, cursor: 'pointer' }}
                        >
                          <i className="ti ti-trash" style={{ fontSize: 13 }} />
                        </button>
                      </div>

                      <p style={{ fontSize: 14, fontWeight: 500, color: '#1a1a2e', margin: '0 0 4px' }}>{c.titre}</p>
                      <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 10px' }}>{c.matiere}</p>

                      {/* Badges */}
                      <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                        {c.synthese && (
                          <span style={{ background: '#EAF3DE', color: '#3B6D11', fontSize: 11, padding: '3px 8px', borderRadius: 20 }}>✅ Synthèse</span>
                        )}
                        {c.points_cles && (
                          <span style={{ background: '#FEE2E2', color: '#DC2626', fontSize: 11, padding: '3px 8px', borderRadius: 20 }}>🔴 Points clés</span>
                        )}
                        {c.fichier_url && c.fichier_url !== 'local' && (
                          <span style={{ background: '#EEF0FF', color: '#4F46E5', fontSize: 11, padding: '3px 8px', borderRadius: 20 }}>📥 PDF sauvegardé</span>
                        )}
                      </div>

                      {/* Boutons */}
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={e => { e.stopPropagation(); setCoursSelectionne(c); }}
                          style={{ flex: 1, background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 8, padding: '8px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}
                        >
                          Voir synthèse
                        </button>
                        {c.fichier_url && c.fichier_url !== 'local' && (
                          <a
                            href={c.fichier_url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={e => e.stopPropagation()}
                            style={{ background: '#F8F9FC', color: '#6b7280', border: '0.5px solid #F0F0F0', borderRadius: 8, padding: '8px 10px', fontSize: 12, cursor: 'pointer', textDecoration: 'none', display: 'flex', alignItems: 'center' }}
                          >
                            <i className="ti ti-download" style={{ fontSize: 14 }} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* MODAL UPLOAD */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 440, maxWidth: '90vw' }}>
            <h3 style={{ fontSize: 16, fontWeight: 500, margin: '0 0 20px', color: '#1a1a2e' }}>Uploader un cours PDF</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={labelStyle}>Matière</label>
                <select value={form.matiere_id} onChange={e => setForm({ ...form, matiere_id: e.target.value })} style={inputStyle}>
                  {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Titre du cours</label>
                <input
                  type="text"
                  placeholder="Ex: Chapitre 3 — Les jointures SQL"
                  value={form.titre}
                  onChange={e => setForm({ ...form, titre: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Fichier PDF</label>
                <div
                  style={{ border: '2px dashed #E5E7EB', borderRadius: 8, padding: '24px', textAlign: 'center', cursor: 'pointer', background: fichier ? '#EAF3DE' : '#F8F9FC' }}
                  onClick={() => document.getElementById('pdf-input').click()}
                >
                  <i className="ti ti-upload" style={{ fontSize: 24, color: fichier ? '#1D9E75' : '#9CA3AF', display: 'block', marginBottom: 8 }} />
                  <p style={{ fontSize: 13, color: fichier ? '#3B6D11' : '#6b7280', margin: 0 }}>
                    {fichier ? fichier.name : 'Clique pour sélectionner un PDF'}
                  </p>
                  <input id="pdf-input" type="file" accept=".pdf" style={{ display: 'none' }} onChange={e => setFichier(e.target.files[0])} />
                </div>
              </div>
              {chargement && (
                <div style={{ background: '#EAF3DE', borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <i className="ti ti-brain" style={{ color: '#1D9E75', fontSize: 18 }} />
                  <p style={{ fontSize: 13, color: '#3B6D11', margin: 0 }}>L'IA analyse ton cours et génère la synthèse...</p>
                </div>
              )}
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={() => { setShowModal(false); setFichier(null); }}
                  style={{ flex: 1, background: '#F3F4F6', color: '#6b7280', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: 'pointer' }}
                >
                  Annuler
                </button>
                <button
                  onClick={uploaderCours}
                  disabled={chargement}
                  style={{ flex: 1, background: chargement ? '#9CA3AF' : '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontSize: 13, cursor: chargement ? 'not-allowed' : 'pointer', fontWeight: 500 }}
                >
                  {chargement ? 'Analyse en cours...' : 'Uploader'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
