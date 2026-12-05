import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { InfoBanner, ErrorBanner } from '../../components/Banners';
import { DimtsLogo } from '../../components/DimtsLogo';
import { LanguageToggle } from '../../components/LanguageToggle';
import { ThemeToggle } from '../../components/ThemeToggle';
import { apiClient, getErrorMessage } from '../../api/client';

const DEFAULT_SERVICES = [
  { id: 'medical', icon: 'stethoscope' },
  { id: 'legal', icon: 'scale' },
  { id: 'psychological', icon: 'heart-handshake' },
  { id: 'shelter', icon: 'house' },
  { id: 'protection', icon: 'shield' },
];

function generateDemoTag() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function OrgRegisterPage() {
  const { t, i18n } = useTranslation();
  const isAm = i18n.language === 'am';

  const [meta, setMeta] = useState({ services: DEFAULT_SERVICES, areas: [] });
  const [metaError, setMetaError] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [password, setPassword] = useState('');
  const [addressHint, setAddressHint] = useState('');
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [demoFilled, setDemoFilled] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFillDemo = () => {
    const tag = generateDemoTag();
    const bole = subcities.find((a) => a.name === 'Bole') || subcities[0];
    setName(`Unity Support Center #${tag} (Demo)`);
    setDescription('Confidential medical first aid, trauma counselling, and safe legal referrals.');
    setContactPhone('+251 11 555 0142');
    setContactEmail(`partner.${tag}@demo.example`);
    setPassword('demo');
    setAddressHint('Near Bole Medhanialem, Addis Ababa');
    setSelectedServices(['medical', 'psychological']);
    setSelectedAreas(bole ? [bole.id] : []);
    setError('');
    setDemoFilled(true);
  };

  const loadMeta = () => {
    setMetaError(false);
    apiClient
      .getMeta()
      .then((data) => {
        setMeta({
          services: data.services?.length ? data.services : DEFAULT_SERVICES,
          areas: data.areas || [],
        });
      })
      .catch(() => {
        setMetaError(true);
      });
  };

  useEffect(() => {
    let active = true;
    apiClient
      .getMeta()
      .then((data) => {
        if (active) {
          setMeta({
            services: data.services?.length ? data.services : DEFAULT_SERVICES,
            areas: data.areas || [],
          });
          setMetaError(false);
        }
      })
      .catch(() => {
        if (active) setMetaError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const subcities = meta.areas.filter((a) => a.parent_id !== null);

  const toggleItem = (list, setList, val) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('staff.org.regErrName'));
      return;
    }
    if (!contactEmail.trim() || password.length < 4) {
      setError(t('staff.org.regErrCreds'));
      return;
    }
    if (selectedServices.length === 0) {
      setError(t('staff.org.regErrServices'));
      return;
    }
    if (selectedAreas.length === 0) {
      setError(t('staff.org.regErrAreas'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      await apiClient.registerOrganization({
        name,
        description,
        contactPhone,
        contactEmail,
        password,
        addressHint,
        services: selectedServices,
        areaIds: selectedAreas,
      });
      setSubmitted(true);
    } catch (err) {
      setError(getErrorMessage(err, t));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: 'var(--color-neutral-50)', padding: 'var(--space-24)' }}>
      <div style={{ maxWidth: 640, margin: '0 auto' }} className="stack-16">
        <div className="row-between">
          <Link to="/staff/login" className="text-label">
            ← {t('staff.loginTitle')}
          </Link>
          <div className="row-8">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>

        <div className="panel-card stack-16">
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
            <div className="stack-8" style={{ gap: 6 }}>
              <div className="row-8">
                <DimtsLogo size={28} />
                <span className="text-label" style={{ color: 'var(--color-link)', fontWeight: 700 }}>
                  {t('app.title')}
                </span>
              </div>
              <h1 className="text-h1">{t('staff.org.regTitle')}</h1>
            </div>
            {!submitted ? (
              <Button type="button" variant="secondary" size="sm" onClick={handleFillDemo}>
                {t('demo.fillButton')}
              </Button>
            ) : null}
          </div>
          <InfoBanner>{t('staff.org.regNotice')}</InfoBanner>
          {demoFilled && !submitted ? <InfoBanner>{t('demo.orgRegFilled')}</InfoBanner> : null}

          {submitted ? (
            <div className="stack-12">
              <div className="banner" style={{ backgroundColor: 'var(--color-success-50)' }}>
                {t('staff.org.regSubmitted')}
              </div>
              <Link to="/staff/login">
                <Button variant="primary" size="md">
                  {t('staff.loginTitle')}
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="stack-16">
              {metaError ? (
                <ErrorBanner onRetry={loadMeta}>{t('error.generic')}</ErrorBanner>
              ) : null}
              {error ? <ErrorBanner>{error}</ErrorBanner> : null}

              <div className="field-group">
                <label htmlFor="org-name" className="field-label">{t('staff.org.regName')}</label>
                <input
                  id="org-name"
                  className="field-input"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="org-desc" className="field-label">{t('staff.org.regDesc')}</label>
                <textarea
                  id="org-desc"
                  className="field-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="org-phone" className="field-label">{t('staff.org.regPhone')}</label>
                <input
                  id="org-phone"
                  className="field-input"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="org-email" className="field-label">{t('staff.org.regEmail')}</label>
                <input
                  id="org-email"
                  type="email"
                  className="field-input"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="org-password" className="field-label">{t('staff.org.regPassword')}</label>
                <input
                  id="org-password"
                  type="password"
                  minLength={4}
                  className="field-input"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="org-address" className="field-label">{t('staff.org.regAddress')}</label>
                <input
                  id="org-address"
                  className="field-input"
                  value={addressHint}
                  onChange={(e) => setAddressHint(e.target.value)}
                />
              </div>

              <div className="stack-8">
                <span className="field-label">{t('staff.org.regServices')}</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {meta.services.map((s) => {
                    const active = selectedServices.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={`filter-chip ${active ? 'active' : ''}`}
                        onClick={() => toggleItem(selectedServices, setSelectedServices, s.id)}
                      >
                        {t(`help.${s.id}`)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="stack-8">
                <span className="field-label">{t('staff.org.regAreas')}</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {subcities.map((a) => {
                    const active = selectedAreas.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        className={`filter-chip ${active ? 'active' : ''}`}
                        onClick={() => toggleItem(selectedAreas, setSelectedAreas, a.id)}
                      >
                        {isAm && a.name_am ? a.name_am : a.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                {t('staff.org.regSubmit')}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
