import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { fetchReferrals } from '../utils/api.js';
import { formatDate, formatCurrency } from '../utils/format.js';

const PAGE_SIZE = 10;

export default function Dashboard() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('desc');
  const [page, setPage] = useState(1);

  const [copiedField, setCopiedField] = useState('');

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    setError('');

    fetchReferrals({ search: search || undefined, sort })
      .then((result) => {
        if (!isCurrent) return;
        setData(result);
        setPage(1);
      })
      .catch((err) => {
        if (!isCurrent) return;
        const status = err.status ? ` (${err.status})` : '';
        setError(`${err.message || 'Failed to load referrals'}${status}`);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [search, sort]);

  const metrics = data?.metrics || [];
  const serviceSummary = data?.serviceSummary || {};
  const referral = data?.referral || {};
  const referrals = data?.referrals || [];

  const totalPages = Math.max(1, Math.ceil(referrals.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleRows = referrals.slice(startIndex, startIndex + PAGE_SIZE);
  const from = referrals.length === 0 ? 0 : startIndex + 1;
  const to = Math.min(startIndex + PAGE_SIZE, referrals.length);

  function handleCopy(field, value) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value || '');
    }
    setCopiedField(field);
    setTimeout(() => setCopiedField(''), 1500);
  }

  return (
    <div className="page">
      <Navbar />

      <main className="page-content">
        <header className="dashboard-header">
          <h1>Referral Dashboard</h1>
          <p>Track your referrals, earnings, and partner activity in one place.</p>
        </header>

        {loading && <p>Loading dashboard…</p>}

        {!loading && error && (
          <p className="error-banner" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <section
              className="card"
              role="region"
              aria-label="Overview metrics"
            >
              <h2>Overview</h2>
              <div className="metrics-grid">
                {metrics.map((metric) => (
                  <div className="metric" key={metric.id ?? metric.label}>
                    <span className="metric-label">{metric.label}</span>
                    <span className="metric-value">{metric.value}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="card" aria-label="Service summary">
              <h2>Service summary</h2>
              <div className="service-summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Service</span>
                  <span className="summary-value">{serviceSummary.service}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Your Referrals</span>
                  <span className="summary-value">
                    {serviceSummary.yourReferrals}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Active Referrals</span>
                  <span className="summary-value">
                    {serviceSummary.activeReferrals}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Total Ref. Earnings</span>
                  <span className="summary-value">
                    {serviceSummary.totalRefEarnings}
                  </span>
                </div>
              </div>
            </section>

            <section className="card" aria-label="Share referral">
              <h2>Refer friends and earn more</h2>
              <div className="share-field">
                <label htmlFor="referral-link">Your Referral Link</label>
                <div className="share-row">
                  <input
                    id="referral-link"
                    type="text"
                    readOnly
                    value={referral.link || ''}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleCopy('link', referral.link)}
                  >
                    {copiedField === 'link' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
              <div className="share-field">
                <label htmlFor="referral-code">Your Referral Code</label>
                <div className="share-row">
                  <input
                    id="referral-code"
                    type="text"
                    readOnly
                    value={referral.code || ''}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleCopy('code', referral.code)}
                  >
                    {copiedField === 'code' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
            </section>

            <section className="card">
              <div className="table-toolbar">
                <h2>All referrals</h2>
                <div className="table-controls">
                  <input
                    type="search"
                    placeholder="Name or service…"
                    aria-label="Search referrals"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <label className="sort-label">
                    Sort by date
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                    >
                      <option value="desc">Newest first</option>
                      <option value="asc">Oldest first</option>
                    </select>
                  </label>
                </div>
              </div>

              <table className="referrals-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="empty-cell">
                        No matching entries
                      </td>
                    </tr>
                  ) : (
                    visibleRows.map((row) => (
                      <tr
                        key={row.id}
                        className="referral-row"
                        tabIndex={0}
                        onClick={() => navigate(`/referral/${row.id}`)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') navigate(`/referral/${row.id}`);
                        }}
                      >
                        <td>{row.name}</td>
                        <td>{row.serviceName}</td>
                        <td>{formatDate(row.date)}</td>
                        <td>{formatCurrency(row.profit)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className="table-footer">
                <p className="entries-summary">
                  Showing {from}–{to} of {referrals.length} entries
                </p>

                <div className="pagination">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={currentPage === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>

                  {totalPages > 1 &&
                    Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (num) => (
                        <button
                          key={num}
                          type="button"
                          className={`btn btn-page ${
                            num === currentPage ? 'is-active' : ''
                          }`}
                          onClick={() => setPage(num)}
                        >
                          {num}
                        </button>
                      )
                    )}

                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={currentPage === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
