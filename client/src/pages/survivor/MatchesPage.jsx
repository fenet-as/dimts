import { ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { ServiceIcon } from '../../components/ServiceIcon';
import { OrgCard } from '../../components/OrgCard';
import { InfoBanner, WarningBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { useAppState } from '../../state/AppStateContext';

export function MatchesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { intake, updateIntake } = useAppState();

  const matches = intake.matches || [];
  const totalOrgsCount = matches.reduce((sum, m) => sum + m.organizations.length, 0);
  const selected = intake.selectedOrgs || [];

  const isSelected = (orgId, service) =>
    selected.some((item) => item.organization.id === orgId && item.service === service);

  const toggleSelection = (organization, service) => {
    const exists = isSelected(organization.id, service);
    const next = exists
      ? selected.filter((item) => !(item.organization.id === organization.id && item.service === service))
      : [...selected, { organization, service }];
    updateIntake({ selectedOrgs: next });
  };

  const handleKeepContactsOnly = () => {
    updateIntake({ selectedOrgs: [], createdReferralsSummary: [], coordinatorRequested: false });
    navigate('/intake/confirmation');
  };

  return (
    <SurvivorLayout
      wide
      showBack
      onBack={() => navigate('/intake/pin')}
      stickyFooter={
        totalOrgsCount === 0 ? (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => navigate('/intake/coordinator-help')}
          >
            {t('matches.askHelp')}
          </Button>
        ) : (
          <>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={selected.length === 0}
              onClick={() => navigate('/intake/consent')}
            >
              {t('common.selectedCount', { count: selected.length })}
            </Button>
            <Button variant="tertiary" size="lg" fullWidth onClick={handleKeepContactsOnly}>
              {t('matches.keepContactsOnly')}
            </Button>
          </>
        )
      }
    >
      <div className="stack-8">
        <h1 className="text-h1">{t('matches.title')}</h1>
        <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
          {t('matches.subtitle')}
        </p>
      </div>

      {totalOrgsCount === 0 ? (
        <div className="stack-16">
          <WarningBanner>{t('matches.noMatchAll')}</WarningBanner>
          <div className="panel-card stack-8" style={{ padding: 'var(--space-16)' }}>
            <h2 className="text-h3">{t('emergency.title')}</h2>
            <p className="text-body">
              {t('emergency.policeTitle')}: <a href="tel:991">991</a>
            </p>
            <p className="text-body">
              {t('emergency.helplineTitle')}: <a href="tel:7711">7711</a>
            </p>
          </div>
        </div>
      ) : (
        <div className="split-main-aside">
          <div className="stack-24">
            {intake.services.includes('unsure') ? (
              <WarningBanner>
                <div className="stack-8">
                  <div>{t('support.unsureBanner')}</div>
                  <div>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => navigate('/intake/coordinator-help')}
                    >
                      {t('matches.askHelp')}
                    </Button>
                  </div>
                </div>
              </WarningBanner>
            ) : null}

            {matches.map((group) => (
              <section key={group.service} className="stack-12">
                <h2 className="text-h2 row-8">
                  <ServiceIcon service={group.service} size={22} />
                  <span>{t(`help.${group.service}`)}</span>
                </h2>

                {group.organizations.length === 0 ? (
                  <WarningBanner>
                    <div className="stack-8">
                      <div>{t('matches.noMatchService')}</div>
                      <div>
                        <Button
                          variant="secondary"
                          size="md"
                          onClick={() => navigate('/intake/coordinator-help')}
                        >
                          {t('matches.askHelp')}
                        </Button>
                      </div>
                    </div>
                  </WarningBanner>
                ) : (
                  <div className="stack-12">
                    {group.organizations.map((org) => (
                      <OrgCard
                        key={`${group.service}-${org.id}`}
                        organization={org}
                        service={group.service}
                        selected={isSelected(org.id, group.service)}
                        onToggle={() => toggleSelection(org, group.service)}
                      />
                    ))}
                  </div>
                )}
              </section>
            ))}

            <InfoBanner>{t('consent.lead')}</InfoBanner>
          </div>

          <aside className="consent-aside-card">
            <span className="consent-shield-badge">
              <ShieldCheck size={30} aria-hidden="true" />
            </span>
            <h2 className="text-h3">{t('consent.title')}</h2>
            <p className="text-caption">{t('consent.lead')}</p>
          </aside>
        </div>
      )}
    </SurvivorLayout>
  );
}
