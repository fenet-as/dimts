import { useEffect, useState } from 'react';
import { Pencil } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { ProgressDots } from '../../components/ProgressDots';
import { ServiceIcon } from '../../components/ServiceIcon';
import { PrivacyNote } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function ReviewReportPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { intake } = useAppState();
  const isAm = i18n.language === 'am';

  const [meta, setMeta] = useState({ areas: [], categories: [] });

  useEffect(() => {
    let active = true;
    apiClient.getMeta().then((data) => {
      if (active) setMeta(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const region = meta.areas.find((a) => String(a.id) === String(intake.regionId));
  const area = meta.areas.find((a) => String(a.id) === String(intake.areaId));
  const category = meta.categories.find((c) => c.id === intake.categoryId);

  const regionLabel = region ? (isAm && region.name_am ? region.name_am : region.name) : '';
  const areaLabel = area ? (isAm && area.name_am ? area.name_am : area.name) : '';
  const categoryLabel = category
    ? isAm && category.label_am
      ? category.label_am
      : category.label_en
    : '';

  const images = intake.images || [];

  const cardStyle = {
    border: '1px solid var(--color-neutral-300)',
    borderRadius: 'var(--radius-12)',
    padding: 'var(--space-16)',
    backgroundColor: 'var(--color-white)',
  };

  return (
    <SurvivorLayout
      showBack
      onBack={() => navigate('/intake/details')}
      stickyFooter={
        <>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => navigate('/intake/pin')}
          >
            {t('review.confirmContinue')}
          </Button>
          <Button
            variant="tertiary"
            size="lg"
            fullWidth
            onClick={() => navigate('/intake/details')}
          >
            {t('common.goBack')}
          </Button>
        </>
      }
    >
      <ProgressDots current={4} total={5} />

      <div className="stack-8">
        <h1 className="text-h1">{t('review.title')}</h1>
        <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
          {t('review.helper')}
        </p>
      </div>

      <div className="stack-16">
        {/* Support needed */}
        <section style={cardStyle} className="stack-12">
          <div className="row-between">
            <h2 className="text-h3">{t('review.supportSection')}</h2>
            <Button
              variant="tertiary"
              size="md"
              icon={<Pencil size={16} aria-hidden="true" />}
              onClick={() => navigate('/intake/support?edit=1')}
            >
              {t('review.edit')}
            </Button>
          </div>
          {intake.services.length === 0 ? (
            <p className="text-caption">{t('review.notAdded')}</p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {intake.services.map((svc) => (
                <span key={svc} className="service-pill">
                  <ServiceIcon service={svc} size={15} />
                  <span>{t(`help.${svc}`)}</span>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Area */}
        <section style={cardStyle} className="stack-12">
          <div className="row-between">
            <h2 className="text-h3">{t('review.areaSection')}</h2>
            <Button
              variant="tertiary"
              size="md"
              icon={<Pencil size={16} aria-hidden="true" />}
              onClick={() => navigate('/intake/area?edit=1')}
            >
              {t('review.edit')}
            </Button>
          </div>
          <p className="text-body">
            {regionLabel && areaLabel
              ? `${regionLabel} — ${areaLabel}`
              : areaLabel || regionLabel || t('review.notAdded')}
          </p>
        </section>

        {/* Case & optional details */}
        <section style={cardStyle} className="stack-12">
          <div className="row-between">
            <h2 className="text-h3">{t('review.detailsSection')}</h2>
            <Button
              variant="tertiary"
              size="md"
              icon={<Pencil size={16} aria-hidden="true" />}
              onClick={() => navigate('/intake/details?edit=1')}
            >
              {t('review.edit')}
            </Button>
          </div>

          <div className="stack-8">
            <span className="text-label" style={{ color: 'var(--color-neutral-700)' }}>
              {t('details.categoryLabel')}
            </span>
            <p className="text-body" style={{ color: categoryLabel ? 'var(--color-neutral-900)' : 'var(--color-neutral-500)' }}>
              {categoryLabel || t('review.notAdded')}
            </p>
          </div>

          <div className="stack-8">
            <span className="text-label" style={{ color: 'var(--color-neutral-700)' }}>
              {t('details.notesLabel')}
            </span>
            <p
              className="text-body"
              style={{
                whiteSpace: 'pre-wrap',
                color: intake.description ? 'var(--color-neutral-900)' : 'var(--color-neutral-500)',
              }}
            >
              {intake.description || t('review.notAdded')}
            </p>
          </div>

          <div className="stack-8">
            <span className="text-label" style={{ color: 'var(--color-neutral-700)' }}>
              {t('details.photosLabel')}
            </span>
            {images.length > 0 ? (
              <div className="stack-8">
                <p className="text-caption">{t('review.imagesAttached', { count: images.length })}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {images.map((img) => (
                    <img
                      key={img.id}
                      src={img.dataUrl}
                      alt={img.name}
                      style={{
                        width: 72,
                        height: 72,
                        objectFit: 'cover',
                        borderRadius: 'var(--radius-8)',
                        border: '1px solid var(--color-neutral-300)',
                      }}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-body" style={{ color: 'var(--color-neutral-500)' }}>
                {t('review.notAdded')}
              </p>
            )}
          </div>

          <div className="stack-8">
            <span className="text-label" style={{ color: 'var(--color-neutral-700)' }}>
              {t('details.contactLabel')}
            </span>
            <p
              className="text-body"
              style={{
                color:
                  intake.contactMethod && intake.contactValue
                    ? 'var(--color-neutral-900)'
                    : 'var(--color-neutral-500)',
              }}
            >
              {intake.contactMethod && intake.contactValue
                ? `${
                    intake.contactMethod === 'phone'
                      ? t('consent.methodPhone')
                      : intake.contactMethod === 'sms'
                      ? t('consent.methodSms')
                      : t('consent.methodSafeWord')
                  }: ${intake.contactValue}`
                : t('review.notAdded')}
            </p>
          </div>
        </section>
      </div>

      <PrivacyNote>{t('details.privacy')}</PrivacyNote>
    </SurvivorLayout>
  );
}
