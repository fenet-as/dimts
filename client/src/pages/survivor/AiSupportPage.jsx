import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Sparkles, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { ErrorBanner, InfoBanner, WarningBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient, getErrorMessage } from '../../api/client';

function renderFormattedText(text) {
  return String(text || '')
    .split('\n')
    .map((line, lineIdx) => {
      const segments = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={lineIdx} style={{ margin: line ? '0 0 6px' : '0 0 8px' }}>
          {segments.map((seg, idx) =>
            seg.startsWith('**') && seg.endsWith('**') ? (
              <strong key={idx}>{seg.slice(2, -2)}</strong>
            ) : (
              <span key={idx}>{seg}</span>
            )
          )}
        </p>
      );
    });
}

export function AiSupportPage() {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const starterQuestions = [
    t('aiSupport.q1'),
    t('aiSupport.q2'),
    t('aiSupport.q3'),
    t('aiSupport.q4'),
  ];

  const sendQuestion = async (rawText) => {
    const clean = String(rawText || '').trim();
    if (!clean || sending) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: clean };
    const nextHistory = [...messages, userMsg].map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError('');
    setSending(true);

    try {
      const res = await apiClient.askAiSupport({
        message: clean,
        history: nextHistory.slice(-6),
        language: i18n.language === 'am' ? 'am' : 'en',
      });

      const assistantMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        urgentDanger: Boolean(res.urgentDanger),
        suggestedActions: Array.isArray(res.suggestedActions) ? res.suggestedActions : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(getErrorMessage(err, t));
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const renderSuggestedLinks = (actions = []) => {
    if (!actions.length) return null;
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 6 }}>
        {actions.includes('intake') ? (
          <Link to="/intake/support" className="btn btn-secondary btn-sm">
            {t('aiSupport.actionIntake')}
          </Link>
        ) : null}
        {actions.includes('emergency') ? (
          <Link to="/emergency" className="btn btn-destructive btn-sm">
            {t('aiSupport.actionEmergency')}
          </Link>
        ) : null}
        {actions.includes('case') ? (
          <Link to="/case/check" className="btn btn-tertiary btn-sm">
            {t('aiSupport.actionCase')}
          </Link>
        ) : null}
      </div>
    );
  };

  return (
    <SurvivorLayout>
      <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div className="stack-8" style={{ gap: 4 }}>
          <div className="row-8">
            <Sparkles size={20} style={{ color: 'var(--color-primary-700)' }} aria-hidden="true" />
            <h1 className="text-h1">{t('aiSupport.title')}</h1>
          </div>
          <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
            {t('aiSupport.subtitle')}
          </p>
        </div>

        {messages.length > 0 ? (
          <Button
            type="button"
            variant="tertiary"
            size="sm"
            icon={<Trash2 size={16} aria-hidden="true" />}
            onClick={() => {
              setMessages([]);
              setError('');
            }}
          >
            {t('aiSupport.clearChat')}
          </Button>
        ) : null}
      </div>

      <InfoBanner>{t('aiSupport.privacyBanner')}</InfoBanner>

      {/* Suggested quick questions */}
      <div className="stack-8">
        <span className="text-caption" style={{ fontWeight: 600 }}>
          {t('aiSupport.suggestionsTitle')}
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {starterQuestions.map((q) => (
            <button
              key={q}
              type="button"
              className="filter-chip"
              disabled={sending}
              onClick={() => sendQuestion(q)}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat message feed (in-memory only) */}
      <div className="stack-12" role="log" aria-live="polite" aria-label={t('aiSupport.title')}>
        <div className="panel-card stack-8" style={{ backgroundColor: 'var(--color-primary-50)' }}>
          <div className="text-body" style={{ color: 'var(--color-neutral-900)' }}>
            {renderFormattedText(t('aiSupport.welcomeMessage'))}
          </div>
        </div>

        {messages.map((msg) =>
          msg.role === 'user' ? (
            <div
              key={msg.id}
              style={{
                alignSelf: 'flex-end',
                maxWidth: '88%',
                padding: 'var(--space-12) var(--space-16)',
                borderRadius: 'var(--radius-12)',
                backgroundColor: 'var(--color-primary-700)',
                color: 'var(--color-on-primary)',
              }}
              className="text-body"
            >
              {msg.content}
            </div>
          ) : (
            <div key={msg.id} className="panel-card stack-8">
              {msg.urgentDanger ? <WarningBanner>{t('aiSupport.urgentNotice')}</WarningBanner> : null}
              <div className="text-body" style={{ color: 'var(--color-neutral-900)' }}>
                {renderFormattedText(msg.content)}
              </div>
              {renderSuggestedLinks(msg.suggestedActions)}
            </div>
          )
        )}

        {sending ? (
          <div className="panel-card text-caption">{t('common.loading')}</div>
        ) : null}
      </div>

      {error ? <ErrorBanner>{error}</ErrorBanner> : null}

      <form onSubmit={handleSubmit} className="panel-card stack-12">
        <label htmlFor="ai-question-input" className="field-label">
          {t('aiSupport.inputLabel')}
        </label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'stretch' }}>
          <input
            id="ai-question-input"
            type="text"
            className="field-input"
            style={{ flex: 1, minWidth: 0 }}
            maxLength={1500}
            placeholder={t('aiSupport.inputPlaceholder')}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={sending}
            disabled={!input.trim()}
            icon={<Send size={16} aria-hidden="true" />}
          >
            {t('aiSupport.send')}
          </Button>
        </div>
        <span className="text-caption">{t('aiSupport.disclaimer')}</span>
      </form>
    </SurvivorLayout>
  );
}
