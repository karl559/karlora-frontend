import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import Sidebar from '../components/Sidebar';

export default function Classement() {
  const { etudiant } = useAuth();
  const [classement, setClassement] = useState([]);

  useEffect(() => {
    API.get('/quiz/classement').then(res => setClassement(res.data)).catch(console.error);
  }, []);

  const rangs = ['🥇', '🥈', '🥉'];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <Sidebar active="/classement" />
      <div style={{ marginLeft: 220, flex: 1, background: '#F8F9FC', minHeight: '100vh' }}>
        <div style={{ background: 'white', borderBottom: '0.5px solid #F0F0F0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', position: 'sticky', top: 0, zIndex: 50 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, margin: 0, color: '#1a1a2e' }}>Classement</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Par spécialité — {etudiant?.specialite || 'Ta filière'}</p>
          </div>
        </div>
        <div style={{ padding: 24, maxWidth: 700, margin: '0 auto' }}>
          {classement.length >= 3 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: 12, marginBottom: 20, alignItems: 'flex-end' }}>
              {[classement[1], classement[0], classement[2]].map((e, i) => {
                const positions = [1, 0, 2];
                const pos = positions[i];
                const heights = [100, 130, 90];
                const estMoi = e?.id === etudiant?.id;
                return e ? (
                  <div key={e.id} style={{ background: estMoi ? '#0F2318' : 'white', border: `0.5px solid ${estMoi ? '#1D9E75' : '#F0F0F0'}`, borderRadius: 12, padding: '20px 16px', textAlign: 'center', height: heights[i] + 'px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <span style={{ fontSize: 24 }}>{rangs[pos]}</span>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#1D9E75', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ color: 'white', fontSize: 16, fontWeight: 500 }}>{e.nom.charAt(0)}</span>
                    </div>
                    <p style={{ fontSize: 12, fontWeight: 500, color: estMoi ? 'white' : '#1a1a2e', margin: 0 }}>{e.nom}{estMoi ? ' (toi)' : ''}</p>
                    <p style={{ fontSize: 13, fontWeight: 500, color: '#1D9E75', margin: 0 }}>{e.points} pts</p>
                  </div>
                ) : <div key={i} />;
              })}
            </div>
          )}
          <div style={{ background: 'white', border: '0.5px solid #F0F0F0', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ background: '#F8F9FC', padding: '12px 20px', borderBottom: '0.5px solid #F0F0F0' }}>
              <p style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e', margin: 0 }}>Classement complet — {etudiant?.specialite}</p>
            </div>
            {classement.length === 0 ? (
              <p style={{ color: '#6b7280', fontSize: 13, textAlign: 'center', padding: '32px 0' }}>Aucun étudiant dans ta spécialité</p>
            ) : (
              classement.map((e, i) => {
                const estMoi = e.id === etudiant?.id;
                return (
                  <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', borderBottom: '0.5px solid #F0F0F0', background: estMoi ? '#EAF3DE' : 'white' }}>
                    <span style={{ fontSize: i < 3 ? 18 : 13, width: 30, textAlign: 'center', color: '#6b7280', fontWeight: 500 }}>{i < 3 ? rangs[i] : `${i + 1}.`}</span>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: estMoi ? '#1D9E75' : '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontSize: 14, fontWeight: 500, color: estMoi ? 'white' : '#6b7280' }}>{e.nom.charAt(0)}</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: estMoi ? 500 : 400, color: estMoi ? '#3B6D11' : '#1a1a2e', margin: 0 }}>{e.nom} {estMoi ? '(toi)' : ''}</p>
                      <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>{e.universite || 'Université non définie'}</p>
                    </div>
                    <div style={{ background: estMoi ? '#1D9E75' : '#F3F4F6', borderRadius: 20, padding: '4px 12px' }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: estMoi ? 'white' : '#6b7280' }}>{e.points} pts</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
