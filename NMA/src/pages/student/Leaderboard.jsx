import React, { useState, useEffect } from 'react';
import { getLeaderboard } from '../../services/examService';

const Leaderboard = () => {
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBoard = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getLeaderboard();
        setBoard(data);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message || 
          'Failed to retrieve leaderboard rankings. Please check server status.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBoard();
  }, []);

  const getRankBadge = (rank) => {
    if (rank === 1) {
      return (
        <span className="badge bg-warning text-dark px-3 py-2 rounded-pill fw-bold border border-warning">
          <i className="bi bi-trophy-fill me-1"></i> Gold (1st)
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="badge bg-secondary text-white px-3 py-2 rounded-pill fw-bold border border-secondary">
          <i className="bi bi-trophy-fill me-1"></i> Silver (2nd)
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="badge px-3 py-2 rounded-pill fw-bold text-white border" style={{ backgroundColor: '#c87d55', borderColor: '#c87d55' }}>
          <i className="bi bi-trophy-fill me-1"></i> Bronze (3rd)
        </span>
      );
    }
    return <span className="text-secondary fw-bold ms-2">#{rank}</span>;
  };

  return (
    <div className="container py-5 my-md-2">
      <div className="text-center mb-5 animate-fade-in">
        <div className="d-inline-flex bg-warning bg-opacity-10 text-warning p-3 rounded-circle mb-3">
          <i className="bi bi-award fs-1 text-warning"></i>
        </div>
        <h2 className="fw-bold text-dark">Top Achievers</h2>
        <p className="text-secondary mx-auto" style={{ maxWidth: '600px' }}>
          Official candidate rankings calculated across assessment modules. Retake practice tests to improve your rank position!
        </p>
      </div>

      {loading && (
        <div className="d-flex flex-column align-items-center py-5">
          <div className="spinner-border mb-3" role="status" style={{ width: '3rem', height: '3rem', color: '#2f3b96' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <span className="text-secondary small">Calculating ranks dataset...</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger py-4 shadow-sm border-0 rounded-4 text-center animate-fade-in" role="alert">
          <i className="bi bi-wifi-off fs-1 text-danger mb-3 d-block"></i>
          <h5 className="fw-bold text-dark mb-1">Failed to Retrieve Leaderboard</h5>
          <p className="mb-3 text-muted small">{error}</p>
          <button className="btn btn-outline-danger btn-sm rounded-pill px-4 fw-semibold" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && board.length === 0 && (
        <div className="text-center py-5 animate-fade-in">
          <i className="bi bi-emoji-smile fs-1 text-muted mb-3 d-block"></i>
          <h5 className="text-dark fw-bold">No Candidates Ranked Yet</h5>
          <p className="text-secondary small">Be the first to complete an aptitude test and claim position #1!</p>
        </div>
      )}

      {!loading && !error && board.length > 0 && (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden animate-fade-in">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr className="border-bottom text-uppercase fs-7 text-secondary">
                  <th className="py-3 px-4" style={{ width: '160px' }}>Rank</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Contact info</th>
                  <th className="py-3 px-4 text-end">Ranking Status</th>
                </tr>
              </thead>
              <tbody>
                {board.map((item, index) => {
                  const rank = index + 1;
                  const name = item.studentName || item.student?.name || item.name || 'Anonymous Student';
                  const email = item.studentEmail || item.student?.email || item.email || '';
                  const phone = item.studentPhone || item.student?.phone || item.phone || '';

                  return (
                    <tr key={item.id || index} className={rank <= 3 ? 'table-warning bg-opacity-25' : ''}>
                      <td className="py-3 px-4">
                        {getRankBadge(rank)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="d-flex align-items-center">
                          <div
                            className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold me-3"
                            style={{
                              width: '36px',
                              height: '36px',
                              backgroundColor: rank === 1 ? '#ffb703' : rank === 2 ? '#6c757d' : rank === 3 ? '#c87d55' : '#2f3b96',
                            }}
                          >
                            {name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="fw-semibold text-dark d-block">{name}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-muted small">
                        <span className="d-block"><i className="bi bi-envelope me-1"></i> {email}</span>
                        {phone && <span className="d-block mt-1 text-secondary"><i className="bi bi-telephone me-1"></i> {phone}</span>}
                      </td>
                      <td className="py-3 px-4 text-end">
                        <span className="badge bg-success bg-opacity-10 text-success border border-success-subtle rounded-pill px-3 py-1.5 fw-bold">
                          Rank #{rank}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
