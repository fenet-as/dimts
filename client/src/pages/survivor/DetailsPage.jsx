import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { ProgressDots } from '../../components/ProgressDots';
import { ChoiceCard } from '../../components/ChoiceCard';
import { ErrorBanner, PrivacyNote } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';
import { processImageSafely } from '../../utils/stripImageMetadata';

const MAX_IMAGES = 4;

export function DetailsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditing = searchParams.get('edit') === '1';
  const { intake, updateIntake } = useAppState();
  const [categories, setCategories] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const [processingImages, setProcessingImages] = useState(false);
  const fileInputRef = useRef(null);
  const isAm = i18n.language === 'am';

  useEffect(() => {
    let active = true;
    apiClient.getMeta().then((meta) => {
      if (active) setCategories(meta.categories);
    });
    return () => {
      active = false;
    };
  }, []);

  const currentImages = intake.images || [];

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploadError('');
    if (currentImages.length + files.length > MAX_IMAGES) {
      setUploadError(t('details.photoLimitError'));
      return;
    }

    setProcessingImages(true);
    try {
      const processed = [];
      for (const file of files) {
        const clean = await processImageSafely(file);
        processed.push(clean);
      }
      updateIntake({ images: [...currentImages, ...processed] });
    } catch {
      setUploadError(t('details.photoTypeError'));
    } finally {
      setProcessingImages(false);
    }
  };

  const removeImage = (id) => {
    setUploadError('');
    updateIntake({ images: currentImages.filter((img) => img.id !== id) });
  };

  const handleSkip = () => {
    updateIntake({
      categoryId: null,
      description: '',
      images: [],
      contactMethod: '',
      contactValue: '',
    });
    navigate('/intake/review');
  };

  const handleFillDemo = () => {
    const phys = categories.find((c) => c.code === 'physical') || categories[0];
    updateIntake({
      description: 'Looking for a quiet morning medical consultation and confidential legal guidance.',
      contactMethod: 'phone',
      contactValue: '+251 911 000 123',
      categoryId: phys ? phys.id : intake.categoryId,
    });
  };

  return (
    <SurvivorLayout
      showBack
      onBack={() => navigate(isEditing ? '/intake/review' : '/intake/area')}
      stickyFooter={
        <>
          <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/intake/review')}>
            {t('common.continue')}
          </Button>
          <Button variant="tertiary" size="lg" fullWidth onClick={handleSkip}>
            {t('common.skip')}
          </Button>
        </>
      }
    >
      <ProgressDots current={3} total={5} />

      <div className="stack-8">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
          <h1 className="text-h1">{t('details.title')}</h1>
          <Button type="button" variant="secondary" size="sm" onClick={handleFillDemo}>
            {t('demo.fillButton')}
          </Button>
        </div>
        <p className="text-caption">{t('details.helper')}</p>
      </div>

      {/* Write her own case */}
      <div className="field-group">
        <label htmlFor="optional-notes" className="field-label">
          {t('details.notesLabel')}
        </label>
        <textarea
          id="optional-notes"
          className="field-textarea"
          style={{ minHeight: 140 }}
          maxLength={2000}
          placeholder={t('details.notesPlaceholder')}
          value={intake.description}
          onChange={(e) => updateIntake({ description: e.target.value })}
        />
        <div className="text-caption" style={{ textAlign: 'right' }}>
          {t('details.counter', { count: intake.description.length })}
        </div>
      </div>

      {/* Upload images if necessary */}
      <div className="stack-12">
        <div className="stack-8" style={{ gap: 4 }}>
          <span className="field-label">{t('details.photosLabel')}</span>
          <p className="text-caption">{t('details.photosHelper')}</p>
        </div>

        {uploadError ? <ErrorBanner>{uploadError}</ErrorBanner> : null}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          aria-label={t('details.addPhotos')}
          onChange={handleFilesSelected}
        />

        <div>
          <Button
            variant="secondary"
            size="md"
            loading={processingImages}
            disabled={currentImages.length >= MAX_IMAGES}
            icon={<ImagePlus size={18} aria-hidden="true" />}
            onClick={() => fileInputRef.current?.click()}
          >
            {t('details.addPhotos')} ({currentImages.length}/{MAX_IMAGES})
          </Button>
        </div>

        {currentImages.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 'var(--space-12)',
            }}
          >
            {currentImages.map((img) => (
              <div
                key={img.id}
                style={{
                  position: 'relative',
                  border: '1px solid var(--color-neutral-300)',
                  borderRadius: 'var(--radius-12)',
                  overflow: 'hidden',
                  backgroundColor: 'var(--color-neutral-50)',
                }}
              >
                <img
                  src={img.dataUrl}
                  alt={img.name}
                  style={{ width: '100%', height: 112, objectFit: 'cover' }}
                />
                <button
                  type="button"
                  aria-label={`${t('details.removePhoto')}: ${img.name}`}
                  onClick={() => removeImage(img.id)}
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    width: 36,
                    height: 36,
                    borderRadius: 'var(--radius-full)',
                    border: 'none',
                    backgroundColor: 'rgba(41, 37, 50, 0.82)',
                    color: 'var(--color-white)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Optional contact way */}
      <div className="stack-12">
        <div className="stack-8" style={{ gap: 4 }}>
          <label htmlFor="intake-contact-method" className="field-label">
            {t('details.contactLabel')}
          </label>
          <p className="text-caption">{t('details.contactHelper')}</p>
        </div>

        <select
          id="intake-contact-method"
          className="field-select"
          value={intake.contactMethod}
          onChange={(e) => {
            const nextMethod = e.target.value;
            updateIntake({
              contactMethod: nextMethod,
              contactValue: nextMethod ? intake.contactValue : '',
            });
          }}
        >
          <option value="">{t('details.contactNone')}</option>
          <option value="phone">{t('consent.methodPhone')}</option>
          <option value="sms">{t('consent.methodSms')}</option>
          <option value="callback">{t('consent.methodSafeWord')}</option>
        </select>

        {intake.contactMethod ? (
          <div className="field-group">
            <label htmlFor="intake-contact-value" className="field-label">
              {t('consent.contactValue')}
            </label>
            <input
              id="intake-contact-value"
              type="text"
              className="field-input"
              placeholder={t('consent.contactPlaceholder')}
              value={intake.contactValue}
              onChange={(e) => updateIntake({ contactValue: e.target.value })}
            />
          </div>
        ) : null}
      </div>

      {/* Incident category */}
      <div className="stack-12">
        <span className="field-label">{t('details.categoryLabel')}</span>
        <div className="stack-8" role="radiogroup" aria-label={t('details.categoryLabel')}>
          {categories.map((cat) => (
            <ChoiceCard
              key={cat.id}
              selectionType="single"
              title={isAm && cat.label_am ? cat.label_am : cat.label_en}
              selected={intake.categoryId === cat.id}
              onToggle={() =>
                updateIntake({ categoryId: intake.categoryId === cat.id ? null : cat.id })
              }
            />
          ))}
        </div>
      </div>

      <PrivacyNote>{t('details.privacy')}</PrivacyNote>
    </SurvivorLayout>
  );
}
