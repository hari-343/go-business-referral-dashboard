import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { fetchReferrals } from '../utils/api.js';
import { formatDate, formatCurrency } from '../utils/format.js';

/**
 * Resolves a single referral row from whatever shape the API returned.
 * - data.referrals: [...] -> find the row whose id matches
 * - data itself is the row: { id, name, serviceName, date, profit }
 */
function resolveReferral(data, id) {
  if (!data) return null;

  if (Array.isArray(data.referrals)) {
    const match = data.referrals.find((r) => String(r.id) === String(id));
    if (match) return match;
  }

  if (data.id !== undefined && String(data.id) === String(id)) {
    return data;
  }

  // Some shapes nest a single row under `data.referral` style keys too.
  if (data.referral && data.referral.id !== undefined) {
    return data.referral;
  }

  return null;
}

export default function ReferralDetail() {
  const { id } = useParams();
  const [referral, setReferral] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    setNotFound(false);

    fetchReferrals({ id })
      .then((data) => {
        if (!isCurrent) return;
        const row = resolveReferral(data, id);
        if (row) {
          setReferral(row);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (isCurrent) setNotFound(true);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [id]);

  return (
    <div className="page">
      <Navbar />
      <main className="page-content">
        {loading && <p>Loading referral…</p>}

        {!loading && notFound && (
          <div className="not-found-inline">
            <h1>Referral not found</h1>
            <Link to="/" className="btn btn-primary">
              ← Back to dashboard
            </Link>
          </div>
        )}

        {!loading && !notFound && referral && (
          <section className="referral-detail-card">
            <h1>Referral Details</h1>
            <h2>{referral.name}</h2>

            <dl className="detail-list">
              <div className="detail-row">
                <dt>Referral ID</dt>
                <dd>{referral.id}</dd>
              </div>
              <div className="detail-row">
                <dt>Service Name</dt>
                <dd>{referral.serviceName}</dd>
              </div>
              <div className="detail-row">
                <dt>Date</dt>
                <dd>{formatDate(referral.date)}</dd>
              </div>
              <div className="detail-row">
                <dt>Profit</dt>
                <dd>{formatCurrency(referral.profit)}</dd>
              </div>
            </dl>

            <Link to="/" className="back-link">
              ← Back to dashboard
            </Link>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
