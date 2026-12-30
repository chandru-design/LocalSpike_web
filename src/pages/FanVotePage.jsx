import React, { useEffect, useState } from 'react';
import { Award, Star, ThumbsUp } from 'lucide-react';
import { Toolbar } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';
import { sessionManager } from '../services/session';

export default function FanVotePage() {
  const { showToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [hasVoted, setHasVoted] = useState(sessionManager.hasVoted());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        try {
          const dash = await api.getUserDashboard();
          const votedTeam = dash?.userData?.user?.votedTeam;
          if (votedTeam) {
            if (mounted) setHasVoted(true);
            sessionManager.setHasVoted(true);
          }
        } catch {
          // ignore
        }

        const res = await api.getTeams();
        const apiTeams = res?.teamData || [];
        if (mounted) {
          setTeams(
            apiTeams.map((t, index) => ({
              name: t.teamName,
              votes: 0,
              rank: index + 1,
              percentage: '0%',
            }))
          );
        }
      } catch {
        if (mounted) showToast('Error loading teams', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  const handleVote = async (teamName) => {
    if (hasVoted) {
      showToast('You have already voted!');
      return;
    }
    const token = sessionManager.getToken();
    if (!token) {
      showToast('Please login to vote', 'error');
      return;
    }

    try {
      const res = await api.voteForTeam(teamName);
      setHasVoted(true);
      sessionManager.setHasVoted(true);
      showToast(res?.message || 'Vote recorded successfully', 'success');

      const resultTeams = res?.result?.teams || [];
      const statsMap = {};
      resultTeams.forEach((item) => {
        statsMap[item.teamName] = item;
      });

      setTeams((prev) =>
        prev.map((team) => {
          const stat = statsMap[team.name];
          if (!stat) return team;
          return {
            ...team,
            votes: stat.votes,
            percentage: String(stat.percentage).endsWith('%')
              ? String(stat.percentage)
              : `${stat.percentage}%`,
          };
        })
      );
    } catch (err) {
      showToast(err.message || 'Vote failed', 'error');
    }
  };

  return (
    <div className="app-page">
      <Toolbar title="Local Spike" variant="purple" showBack />

      <main className="page-container">
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Award size={26} color="#6750a4" />
            Team of the Month
          </h2>
          <p style={{ margin: '4px 0 0', color: '#4b5563', fontSize: 14 }}>
            Vote for the best performing team - December 2025
          </p>
        </div>

        {loading ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            Loading teams...
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {teams.map((team) => {
              const numericPercent = parseFloat(String(team.percentage).replace('%', '')) || 0;
              return (
                <div key={team.name} className="m3-card m3-card-pad">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: 'var(--m3-primary)',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: 17,
                        }}
                      >
                        {team.rank}
                      </div>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700 }}>{team.name}</div>
                        <div style={{ fontSize: 13, color: '#6b7280' }}>Team #{team.rank}</div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, fontWeight: 700 }}>
                        <Star size={15} color="#ff9800" fill="#ff9800" />
                        <span>{team.votes}</span>
                      </div>
                      <div style={{ fontSize: 13, color: '#6b7280' }}>{team.percentage}</div>
                    </div>
                  </div>

                  <div className="progress-track" style={{ marginTop: 12 }}>
                    <div className="progress-fill" style={{ width: `${Math.min(100, numericPercent)}%` }} />
                  </div>

                  <button
                    type="button"
                    className="btn btn-outlined btn-full"
                    style={{ marginTop: 12 }}
                    disabled={hasVoted}
                    onClick={() => handleVote(team.name)}
                  >
                    <ThumbsUp size={16} />
                    {hasVoted ? 'Voted' : `Vote for ${team.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
