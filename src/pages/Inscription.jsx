import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

const classes = [
  'Terminale', 'BTS 1', 'BTS 2', 'Licence 1', 'Licence 2',
  'Licence 3', 'Master 1', 'Master 2', 'Doctorat'
];

const specialites = [
  'Informatique', 'Génie Logiciel', 'Réseaux & Télécommunications',
  'Intelligence Artificielle', 'Cybersécurité', 'Médecine', 'Pharmacie',
  'Dentaire', 'Sciences Infirmières', 'Droit Privé', 'Droit Public',
  'Sciences Politiques', 'Économie', 'Gestion & Finance', 'Comptabilité',
  'Marketing', 'Commerce International', 'Mathématiques', 'Physique',
  'Chimie', 'Biologie', 'Géologie', 'Architecture', 'Génie Civil',
  'Génie Mécanique', 'Génie Électrique', 'Agronomie', 'Environnement',
  'Lettres & Sciences du Langage', 'Histoire & Géographie',
  'Philosophie', 'Sociologie', 'Psychologie', 'Communication',
  'Journalisme', 'Arts & Design', 'Autre'
];

const labelStyle = {
  fontSize: 13,
  color: '#6b7280',
  display: 'block',
  marginBottom: 6
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #E5E7EB',
  borderRadius: 8,
  fontSize: 13,
  outline: 'none',
  boxSizing: 'border-box',
  color: '#1a1a2e',
};

export default function Inscription() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const [form, setForm] = useState({
    nom: '',
    email: '',
    password: '',
    confirmerPassword: '',
    classe: 'Terminale',
    specialite: 'Informatique',
    autreSpecialite: '',
    universite: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');

    if (form.password !== form.confirmerPassword) {
      setErreur('Les mots de passe ne correspondent pas');
      return;
    }

    if (form.specialite === 'Autre' && !form.autreSpecialite) {
      setErreur('Veuillez préciser votre filière');
      return;
    }

    setChargement(true);
    try {
      await API.post('/auth/inscription', {
        nom: form.nom,
        email: form.email,
        password: form.password,
        classe: form.classe,
        specialite: form.specialite === 'Autre' ? form.autreSpecialite : form.specialite,
        universite: form.universite,
      });

      const loginRes = await API.post('/auth/connexion', {
        email: form.email,
        password: form.password,
      });

      login(loginRes.data.token, loginRes.data.etudiant);
      navigate('/dashboard');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setChargement(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* PARTIE GAUCHE */}
      <div style={{
        flex: 1,
        background: '#1a1a2e',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: '40px',
      }}>
        {/* Image de fond */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=800)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.3,
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, #1a1a2e 40%, rgba(26,26,46,0.6) 100%)',
        }} />

        {/* Logo */}
        <div style={{
          position: 'absolute',
          top: 32,
          left: 32,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          zIndex: 1
        }}>
          <div style={{
            width: 36,
            height: 36,
            background: '#6C63FF',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span style={{ color: 'white', fontSize: 18 }}>🎓</span>
          </div>
          <span style={{ color: 'white', fontWeight: 500, fontSize: 20 }}>Karlora</span>
        </div>

        {/* Texte bas gauche */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{
            color: 'white',
            fontSize: 28,
            fontWeight: 500,
            margin: '0 0 12px',
            lineHeight: 1.3
          }}>
            Apprends mieux,<br />ensemble et plus vite.
          </h1>
          <p style={{ color: '#a0a0c0', fontSize: 14, margin: '0 0 24px', lineHeight: 1.6 }}>
            La plateforme IA qui s'adapte à ton niveau, ta classe et ta spécialité.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { color: '#6C63FF', text: 'Quiz générés par IA selon ton cours' },
              { color: '#1D9E75', text: 'Bulletin scolaire automatique' },
              { color: '#EF9F27', text: 'Groupes d\'étude collaboratifs' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
                <span style={{ color: '#a0a0c0', fontSize: 13 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PARTIE DROITE */}
      <div style={{
        flex: 1,
        background: 'white',
        padding: '32px 40px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        overflowY: 'auto',
      }}>
        <h2 style={{ fontSize: 22, fontWeight: 500, margin: '0 0 4px', color: '#1a1a2e' }}>
          Créer un compte
        </h2>
        <p style={{ color: '#6b7280', fontSize: 14, margin: '0 0 24px' }}>
          Rejoins des milliers d'étudiants qui progressent avec Karlora
        </p>

        {erreur && (
          <div style={{
            background: '#FEE2E2',
            color: '#DC2626',
            padding: '10px 14px',
            borderRadius: 8,
            fontSize: 13,
            marginBottom: 16
          }}>
            {erreur}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Nom */}
          <div>
            <label style={labelStyle}>Nom complet</label>
            <input
              name="nom"
              type="text"
              placeholder="Karl Dupont"
              value={form.nom}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          {/* Email */}
          <div>
            <label style={labelStyle}>Email</label>
            <input
              name="email"
              type="email"
              placeholder="karl@gmail.com"
              value={form.email}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          {/* Classe et Spécialité */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Classe</label>
              <select
                name="classe"
                value={form.classe}
                onChange={handleChange}
                style={inputStyle}
              >
                {classes.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Spécialité</label>
              <select
                name="specialite"
                value={form.specialite}
                onChange={handleChange}
                style={inputStyle}
              >
                {specialites.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Champ Autre spécialité */}
          {form.specialite === 'Autre' && (
            <div>
              <label style={labelStyle}>Précise ta filière</label>
              <input
                name="autreSpecialite"
                type="text"
                placeholder="Ex: Sciences de l'éducation..."
                value={form.autreSpecialite}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>
          )}

          {/* Université */}
          <div>
            <label style={labelStyle}>Université / École</label>
            <input
              name="universite"
              type="text"
              placeholder="Université de Libreville"
              value={form.universite}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>

          {/* Mot de passe */}
          <div>
            <label style={labelStyle}>Mot de passe</label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          {/* Confirmer mot de passe */}
          <div>
            <label style={labelStyle}>Confirmer le mot de passe</label>
            <input
              name="confirmerPassword"
              type="password"
              placeholder="••••••••"
              value={form.confirmerPassword}
              onChange={handleChange}
              required
              style={inputStyle}
            />
            {form.confirmerPassword && form.password !== form.confirmerPassword && (
              <p style={{ fontSize: 11, color: '#DC2626', margin: '4px 0 0' }}>
                Les mots de passe ne correspondent pas
              </p>
            )}
          </div>

          {/* Bouton */}
          <button
            type="submit"
            disabled={chargement}
            style={{
              width: '100%',
              background: chargement ? '#9CA3AF' : '#6C63FF',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              padding: '12px',
              fontSize: 14,
              fontWeight: 500,
              cursor: chargement ? 'not-allowed' : 'pointer',
              marginTop: 4,
            }}
          >
            {chargement ? 'Création en cours...' : 'Créer mon compte'}
          </button>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#6b7280', margin: 0 }}>
            Déjà un compte ?{' '}
            <Link to="/connexion" style={{ color: '#6C63FF', textDecoration: 'none' }}>
              Se connecter
            </Link>
          </p>

        </form>
      </div>
    </div>
  );
}
