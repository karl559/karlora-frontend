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

export default function Quiz() {
  const { etudiant, logout } = useAuth();
  const navigate = useNavigate();
  const [matieres, setMatieres] = useState([]);
  const [etape, setEtape] = useState('configuration'); // configuration, quiz, resultat
  const [config, setConfig] = useState({ matiere_id: '', nombre_questions: 5 });
  const [quiz, setQuiz] = useState(null);
  const [reponses, setReponses] = useState({});
  const [resultat, setResultat] = useState(null);
  const [explication, setExplication] = useState(null);
  const [chargement, setChargement] = useState(false);
  const [chargementExplication, setChargementExplication] = useState(false);
  const [questionActuelle, setQuestionActuelle] = useState(0);

  useEffect(() => {
    const chargerMatieres = async () => {
      try {
        const res = await API.get('/matieres');
        setMatieres(res.data);
        if (res.data.length > 0) {
          setConfig(c => ({ ...c, matiere_id: res.data[0].id }));
        }
      } catch (err) {
        console.error(err);
      }
    };
    chargerMatieres();
  }, []);

  const genererQuiz = async () => {
    if (!config.matiere_id) return;
    setChargement(true);
    try {
      const res = await API.post('/ia/quiz/generer', {
        matiere_id: parseInt(config.matiere_id),
        nombre_questions: parseInt(config.nombre_questions),
      });
      setQuiz(res.data.quiz);
      setReponses({});
      setQuestionActuelle(0);
      setEtape('quiz');
    } catch (err) {
      alert('Erreur génération quiz — vérifie ta clé Gemini');
    } finally {
      setChargement(false);
    }
  };

  const selectionnerReponse = (indexQuestion, reponse) => {
    setReponses({ ...reponses, [indexQuestion]: reponse });
  };

  const passerQuiz = async () => {
    setChargement(true);
    try {
      const reponsesArray = quiz.questions.map((_, i) => reponses[i] || '');
      const res = await API.post(`/quiz/${quiz.id || 1}/passer`, {
        reponses: reponsesArray,
      });
      setResultat(res.data);
      setEtape('resultat');
    } catch (err) {
      // Calcul local si l'API échoue
      let score = 0;
      quiz.questions.forEach((q, i) => {
        if (reponses[i] === q.bonne_reponse) score++;
      });
      setResultat({
        score,
        total: quiz.questions.length,
        pourcentage: Math.round((score / quiz.questions.length) * 100),
        points_gagnes: Math.round((score / quiz.questions.length) * 10),
      });
      setEtape('resultat');
    } finally {
      setChargement(false);
    }
  };

  const demanderExplication = async (question, reponseEtudiant, bonneReponse) => {
    setChargementExplication(true);
    try {
      const res = await API.post('/ia/expliquer', {
        question: question.question,
        reponse_etudiant: reponseEtudiant,
        bonne_reponse: bonneReponse,
        matiere_id: config.matiere_id,
      });
      setExplication(res.data.explication);
    } catch (err) {
      setExplication('Explication non disponible.');
    } finally {
      setChargementExplication(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/connexion'); };

  const getMoyenneColor = (pct) => {
    if (pct >= 70) return '#1D9E75';
    if (pct >= 50) return '#EF9F27';
    return '#E24B4A';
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
            <div key={item.path} onClick={() => navigate(item.path)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer', background: item.path === '/quiz' ? '#1D9E75' : 'transparent' }}>
              <i className={`ti ${item.icon}`} style={{ color: item.path === '/quiz' ? 'white' : '#5DCAA5', fontSize: 17 }} />
              <span style={{ color: item.path === '/quiz' ? 'white' : '#9FE1CB', fontSize: 13, fontWeight: item.path === '/quiz' ? 500 : 400 }}>{item.label}</span>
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
        <div style={{ background: 'white', borderBottom: '0.5px solid #F0F0F0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Quiz IA</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Quiz personnalisé généré par intelligence artificielle</p>
          </div>
        </div>

        <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>

          {/* ÉTAPE 1 — CONFIGURATION */}
          {etape === 'configuration' && (
            <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 32 }}>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <div style={{ width: 60, height: 60, background: '#EAF3DE', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <i className="ti ti-brain" style={{ color: '#1D9E75', fontSize: 28 }} />
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 500, margin: '0 0 8px', color: '#1a1a2e' }}>Générer un quiz IA</h2>
                <p style={{ fontSize: 14, color: '#6b7280', margin: 0 }}>
                  L'IA va créer un quiz personnalisé adapté à ta classe et ta spécialité
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                <div>
                  <label style={{ fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 8 }}>Choisir une matière</label>
                  {matieres.length === 0 ? (
                    <div style={{ background: '#FEF3C7', border: '0.5px solid #FCD34D', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: '#92400E' }}>
                      Aucune matière disponible — crée d'abord une matière !
                    </div>
                  ) : (
                    <select
                      value={config.matiere_id}
                      onChange={(e) => setConfig({ ...config, matiere_id: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, outline: 'none', color: '#1a1a2e', background: 'white' }}
                    >
                      {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                    </select>
                  )}
                </div>

                <div>
                  <label style={{ fontSize: 13, color: '#6b7280', display: 'block', marginBottom: 8 }}>
                    Nombre de questions : <strong style={{ color: '#1D9E75' }}>{config.nombre_questions}</strong>
                  </label>
                  <input
                    type="range"
                    min="3"
                    max="10"
                    value={config.nombre_questions}
                    onChange={(e) => setConfig({ ...config, nombre_questions: e.target.value })}
                    style={{ width: '100%', accentColor: '#1D9E75' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#6b7280', marginTop: 4 }}>
                    <span>3 questions</span>
                    <span>10 questions</span>
                  </div>
                </div>

                <div style={{ background: '#EAF3DE', borderRadius: 10, padding: '14px 16px', display: 'flex', gap: 12 }}>
                  <i className="ti ti-info-circle" style={{ color: '#1D9E75', fontSize: 18, flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 500, color: '#3B6D11', margin: '0 0 4px' }}>Quiz adapté à ton profil</p>
                    <p style={{ fontSize: 12, color: '#3B6D11', margin: 0 }}>
                      Classe : {etudiant?.classe || 'Non définie'} · Spécialité : {etudiant?.specialite || 'Non définie'}
                    </p>
                    <p style={{ fontSize: 12, color: '#3B6D11', margin: '4px 0 0' }}>
                      Si tu as uploadé un cours PDF pour cette matière, l'IA l'utilisera pour générer les questions !
                    </p>
                  </div>
                </div>

                <button
                  onClick={genererQuiz}
                  disabled={chargement || matieres.length === 0}
                  style={{
                    width: '100%',
                    background: chargement || matieres.length === 0 ? '#9CA3AF' : '#1D9E75',
                    color: 'white',
                    border: 'none',
                    borderRadius: 8,
                    padding: '13px',
                    fontSize: 14,
                    fontWeight: 500,
                    cursor: chargement || matieres.length === 0 ? 'not-allowed' : 'pointer',
                  }}
                >
                  {chargement ? '⏳ Génération en cours...' : '🧠 Générer mon quiz'}
                </button>
              </div>
            </div>
          )}

          {/* ÉTAPE 2 — QUIZ */}
          {etape === 'quiz' && quiz && (
            <div>
              {/* Header quiz */}
              <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: '16px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>{quiz.titre}</p>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
                    Question {questionActuelle + 1} sur {quiz.questions.length}
                  </p>
                </div>
                <div style={{ background: '#EAF3DE', borderRadius: 20, padding: '4px 14px' }}>
                  <span style={{ color: '#3B6D11', fontSize: 13, fontWeight: 500 }}>
                    {Object.keys(reponses).length}/{quiz.questions.length} répondues
                  </span>
                </div>
              </div>

              {/* Barre de progression */}
              <div style={{ background: '#F3F4F6', borderRadius: 20, height: 6, marginBottom: 20 }}>
                <div style={{ background: '#1D9E75', borderRadius: 20, height: 6, width: `${((questionActuelle + 1) / quiz.questions.length) * 100}%`, transition: 'width 0.3s ease' }} />
              </div>

              {/* Question actuelle */}
              {quiz.questions[questionActuelle] && (
                <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 24, marginBottom: 16 }}>
                  <p style={{ fontSize: 15, fontWeight: 500, color: '#1a1a2e', margin: '0 0 20px', lineHeight: 1.5 }}>
                    {questionActuelle + 1}. {quiz.questions[questionActuelle].question}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {['A', 'B', 'C', 'D'].map((lettre) => {
                      const optionKey = `option_${lettre.toLowerCase()}`;
                      const estSelectionnee = reponses[questionActuelle] === lettre;
                      return (
                        <div
                          key={lettre}
                          onClick={() => selectionnerReponse(questionActuelle, lettre)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '12px 16px',
                            border: estSelectionnee ? '1.5px solid #1D9E75' : '0.5px solid #E5E7EB',
                            borderRadius: 8,
                            cursor: 'pointer',
                            background: estSelectionnee ? '#EAF3DE' : 'white',
                            transition: 'all 0.2s',
                          }}
                        >
                          <div style={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            background: estSelectionnee ? '#1D9E75' : '#F3F4F6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}>
                            <span style={{ fontSize: 13, fontWeight: 500, color: estSelectionnee ? 'white' : '#6b7280' }}>{lettre}</span>
                          </div>
                          <span style={{ fontSize: 13, color: estSelectionnee ? '#3B6D11' : '#1a1a2e' }}>
                            {quiz.questions[questionActuelle][optionKey]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Navigation questions */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <button
                  onClick={() => setQuestionActuelle(Math.max(0, questionActuelle - 1))}
                  disabled={questionActuelle === 0}
                  style={{ background: questionActuelle === 0 ? '#F3F4F6' : 'white', color: questionActuelle === 0 ? '#9CA3AF' : '#1a1a2e', border: '0.5px solid #E5E7EB', borderRadius: 8, padding: '9px 20px', fontSize: 13, cursor: questionActuelle === 0 ? 'not-allowed' : 'pointer' }}
                >
                  ← Précédent
                </button>

                <div style={{ display: 'flex', gap: 6 }}>
                  {quiz.questions.map((_, i) => (
                    <div
                      key={i}
                      onClick={() => setQuestionActuelle(i)}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: reponses[i] ? '#1D9E75' : i === questionActuelle ? '#EAF3DE' : '#F3F4F6',
                        border: i === questionActuelle ? '2px solid #1D9E75' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: 11,
                        color: reponses[i] ? 'white' : '#6b7280',
                        fontWeight: 500,
                      }}
                    >
                      {i + 1}
                    </div>
                  ))}
                </div>

                {questionActuelle < quiz.questions.length - 1 ? (
                  <button
                    onClick={() => setQuestionActuelle(Math.min(quiz.questions.length - 1, questionActuelle + 1))}
                    style={{ background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '9px 20px', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}
                  >
                    Suivant →
                  </button>
                ) : (
                  <button
                    onClick={passerQuiz}
                    disabled={chargement || Object.keys(reponses).length < quiz.questions.length}
                    style={{
                      background: Object.keys(reponses).length < quiz.questions.length ? '#9CA3AF' : '#1D9E75',
                      color: 'white',
                      border: 'none',
                      borderRadius: 8,
                      padding: '9px 20px',
                      fontSize: 13,
                      cursor: Object.keys(reponses).length < quiz.questions.length ? 'not-allowed' : 'pointer',
                      fontWeight: 500,
                    }}
                  >
                    {chargement ? 'Correction...' : 'Terminer le quiz ✓'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ÉTAPE 3 — RÉSULTAT */}
          {etape === 'resultat' && resultat && (
            <div>
              {/* Score */}
              <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 32, textAlign: 'center', marginBottom: 20 }}>
                <div style={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: '#EAF3DE',
                  border: `4px solid ${getMoyenneColor(resultat.pourcentage)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                }}>
                  <span style={{ fontSize: 22, fontWeight: 500, color: getMoyenneColor(resultat.pourcentage) }}>
                    {resultat.pourcentage}%
                  </span>
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 500, margin: '0 0 8px', color: '#1a1a2e' }}>
                  {resultat.score}/{resultat.total} bonnes réponses
                </h2>
                <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 16px' }}>
                  {resultat.pourcentage >= 70 ? '🎉 Excellent travail !' : resultat.pourcentage >= 50 ? '👍 Pas mal, continue !' : '💪 Continue à réviser !'}
                </p>
                <div style={{ background: '#EAF3DE', borderRadius: 20, padding: '6px 16px', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <i className="ti ti-trophy" style={{ color: '#3B6D11', fontSize: 14 }} />
                  <span style={{ color: '#3B6D11', fontSize: 13, fontWeight: 500 }}>+{resultat.points_gagnes} points gagnés !</span>
                </div>
              </div>

              {/* Correction détaillée */}
              <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, padding: 24, marginBottom: 20 }}>
                <p style={{ fontSize: 14, fontWeight: 500, margin: '0 0 20px', color: '#1a1a2e' }}>Correction détaillée</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {quiz.questions.map((q, i) => {
                    const maReponse = reponses[i];
                    const estCorrecte = maReponse === q.bonne_reponse;
                    return (
                      <div key={i} style={{ border: `0.5px solid ${estCorrecte ? '#86EFAC' : '#FCA5A5'}`, borderRadius: 10, padding: 16, background: estCorrecte ? '#F0FDF4' : '#FFF1F1' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                          <div style={{ width: 24, height: 24, borderRadius: '50%', background: estCorrecte ? '#1D9E75' : '#E24B4A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <i className={`ti ${estCorrecte ? 'ti-check' : 'ti-x'}`} style={{ color: 'white', fontSize: 13 }} />
                          </div>
                          <p style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e', margin: 0, lineHeight: 1.5 }}>{q.question}</p>
                        </div>
                        <div style={{ paddingLeft: 34 }}>
                          <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 4px' }}>
                            Ta réponse : <strong style={{ color: estCorrecte ? '#1D9E75' : '#E24B4A' }}>{maReponse} — {q[`option_${maReponse?.toLowerCase()}`]}</strong>
                          </p>
                          {!estCorrecte && (
                            <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 8px' }}>
                              Bonne réponse : <strong style={{ color: '#1D9E75' }}>{q.bonne_reponse} — {q[`option_${q.bonne_reponse.toLowerCase()}`]}</strong>
                            </p>
                          )}
                          {!estCorrecte && (
                            <button
                              onClick={() => demanderExplication(q, maReponse, q.bonne_reponse)}
                              style={{ background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 6, padding: '5px 12px', fontSize: 12, cursor: 'pointer' }}
                            >
                              {chargementExplication ? 'Chargement...' : '🤖 Expliquer mon erreur'}
                            </button>
                          )}
                          {q.explication && (
                            <p style={{ fontSize: 12, color: '#6b7280', margin: '8px 0 0', lineHeight: 1.5, fontStyle: 'italic' }}>
                              💡 {q.explication}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Explication IA */}
              {explication && (
                <div style={{ background: '#0F2318', borderRadius: 12, padding: 20, marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <i className="ti ti-brain" style={{ color: '#5DCAA5', fontSize: 18 }} />
                    <p style={{ fontSize: 13, fontWeight: 500, color: 'white', margin: 0 }}>Explication de l'IA</p>
                  </div>
                  <p style={{ fontSize: 13, color: '#9FE1CB', margin: 0, lineHeight: 1.7 }}>{explication}</p>
                </div>
              )}

              {/* Boutons */}
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  onClick={() => { setEtape('configuration'); setQuiz(null); setResultat(null); setExplication(null); }}
                  style={{ flex: 1, background: '#EAF3DE', color: '#3B6D11', border: 'none', borderRadius: 8, padding: '12px', fontSize: 14, cursor: 'pointer', fontWeight: 500 }}
                >
                  🔄 Nouveau quiz
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  style={{ flex: 1, background: '#1D9E75', color: 'white', border: 'none', borderRadius: 8, padding: '12px', fontSize: 14, cursor: 'pointer', fontWeight: 500 }}
                >
                  Retour au dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
