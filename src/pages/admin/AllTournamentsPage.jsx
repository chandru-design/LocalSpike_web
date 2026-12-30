import React, { useEffect, useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../../components/Toolbar';
import { useToast } from '../../components/ToastContext';
import { api, formatTournamentDate } from '../../services/api';

export default function AllTournamentsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getTournaments()
      .then((res) => setTournaments(res?.tournamentData || []))
      .catch((err) => showToast(err.message || 'Error loading tournaments', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="app-page">
      <Toolbar title={`All Tournaments (${tournaments.length})`} variant="purple" showBack />

      <main className="page-container">
        {loading ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            Loading tournaments...
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {tournaments.map((t) => (
              <div
                key={t._id || t.name}
                className="m3-card m3-card-pad"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate('/admin/tournaments/details', { state: { tournament: t } })}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{t.name}</h3>
                  <span className="type-badge">{t.type}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 14, color: '#4b5563' }}>
                  <Calendar size={15} color="#6750a4" />
                  <span>{formatTournamentDate(t.date)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, fontSize: 14, color: '#4b5563' }}>
                  <MapPin size={15} color="#e91e63" />
                  <span>{t.location}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="btn btn-outlined btn-full"
          style={{ marginTop: 16 }}
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </main>
    </div>
  );
}
