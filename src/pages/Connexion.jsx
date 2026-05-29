import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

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

export default function Connexion() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);

    try {
      const res = await API.post('/auth/connexion', {
        email: form.email,
        password: form.password,
      });

      login(res.data.token, res.data.etudiant);
      navigate('/dashboard');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Email ou mot de passe incorrect');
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
            Content de te revoir ! 👋
          </h1>
          <p style={{ color: '#a0a0c0', fontSize: 14, margin: '0 0 24px', lineHeight: 1.6 }}>
            Connecte-toi pour continuer ton parcours d'apprentissage personnalisé.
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
      }}>
        <h2 style={{ fontSize: 22, fontWeight: 500, margin: '0 0 4px', color: '#1a1a2e' }}>
          Se connecter
        </h2>
        <p style={{ color: '#6b7280', fontSize: 14, margin: '0 0 32px' }}>
          Bienvenue sur Karlora — ta plateforme d'apprentissage intelligent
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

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
            {chargement ? 'Connexion en cours...' : 'Se connecter'}
          </button>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#6b7280', margin: 0 }}>
            Pas encore de compte ?{' '}
            <Link to="/inscription" style={{ color: '#6C63FF', textDecoration: 'none' }}>
              S'inscrire gratuitement
            </Link>
          </p>

        </form>
      </div>
    </div>
  );
}
