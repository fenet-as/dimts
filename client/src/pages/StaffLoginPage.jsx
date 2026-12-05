import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { ErrorBanner, InfoBanner } from '../components/Banners';
import { LanguageToggle } from '../components/LanguageToggle';
import { ThemeToggle } from '../components/ThemeToggle';
import { DEMO_STAFF_USERS } from '../data/mockData';
import { apiClient } from '../api/client';
import { useAppState } from '../state/AppStateContext';

export function StaffLoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setStaffUser } = useAppState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const routeByRole = (role) => {
    if (role === 'org_staff') navigate('/org/referrals');
    else if (role === 'coordinator') navigate('/coordinator/queue');
    else if (role === 'admin') navigate('/admin/organizations');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await apiClient.staffLogin({ email, password });
      setStaffUser(user);
      routeByRole(user.role);
    } catch {
      setError(t('error.generic'));
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (u) => {
    setEmail(u.email);
    setPassword(u.password);
    setError('');
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        backgroundColor: 'var(--color-neutral-50)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-16)',
      }}
    >
      <div style={{ width: '100%', maxWidth: 420 }} className="stack-16">
        <div className="row-between">
          <Link to="/" className="text-label">
            ← {t('staff.backToGuide')}
          </Link>
          <div className="row-8">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>

        <div className="panel-card stack-16">
          <div className="stack-8">
            <span className="text-label" style={{ color: 'var(--color-primary-700)' }}>
              {t('app.title')}
            </span>
            <h1 className="text-h1">{t('staff.loginTitle')}</h1>
          </div>

          {error ? <ErrorBanner>{error}</ErrorBanner> : null}

          <form onSubmit={handleSubmit} className="stack-16">
            <div className="field-group">
              <label htmlFor="staff-email" className="field-label">
                {t('staff.email')}
              </label>
              <input
                id="staff-email"
                type="email"
                required
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="staff-password" className="field-label">
                {t('staff.password')}
              </label>
              <input
                id="staff-password"
                type="password"
                required
                className="field-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              {t('staff.signIn')}
            </Button>
          </form>

          <div style={{ textAlign: 'center' }}>
            <Link to="/org/register" className="text-label">
              {t('staff.registerOrg')}
            </Link>
          </div>
        </div>

        <InfoBanner>
          <div className="stack-8">
            <div style={{ fontWeight: 600 }}>{t('staff.demoAccounts')}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {DEMO_STAFF_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="filter-chip"
                  onClick={() => quickFill(u)}
                >
                  {u.role} ({u.email})
                </button>
              ))}
            </div>
          </div>
        </InfoBanner>
      </div>
    </div>
  );
}
