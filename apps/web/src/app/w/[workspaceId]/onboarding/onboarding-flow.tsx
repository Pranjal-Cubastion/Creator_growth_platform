'use client';

import type { ProfileInput } from '@cgp/core';
import { Button, cx, Progress, useToast } from '@cgp/ui';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { BriefPreview, ChoiceField, TagsField, TextField } from '@/components/profile-fields';
import {
  optionLabel,
  profileIssueMessages,
  profileOptionMessages,
  issueText,
} from '@/components/profile-fields.messages';
import { useLocale, useT } from '@/i18n/client';
import { briefLines } from '@/lib/profile-brief';
import { saveProfileAction } from '../profile-actions';
import { onboardingFlowMessages } from './onboarding-flow.messages';

type Key = Exclude<keyof ProfileInput, 'language'>;

interface Options {
  contentTypes: readonly string[];
  teamShapes: readonly string[];
  cadences: readonly string[];
  tones: readonly string[];
}

const PLATFORMS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'linkedin', label: 'LinkedIn' },
] as const;

interface Step {
  key: Key;
  optional?: boolean;
}

// Each step's question, help and effect (what the answer changes, said plainly beside the
// brief) live in the messages file as `<key>Question`, `<key>Help` and `<key>Effect`.
const STEPS: Step[] = [
  { key: 'contentTypes' },
  { key: 'platforms' },
  { key: 'teamShape' },
  { key: 'pillars' },
  { key: 'goal90d' },
  { key: 'cadence' },
  { key: 'tone' },
  { key: 'prohibitedWords', optional: true },
];

const EMPTY: ProfileInput = {
  contentTypes: [],
  platforms: [],
  teamShape: '',
  goal90d: '',
  cadence: '',
  pillars: [],
  tone: '',
  prohibitedWords: [],
  language: 'en',
};

function answered(profile: ProfileInput, step: Step): boolean {
  if (step.optional) return true;
  const value = profile[step.key];
  return Array.isArray(value) ? value.length > 0 : value.trim().length > 0;
}

export function OnboardingFlow({
  workspaceId,
  workspaceName,
  options,
  initial,
}: {
  workspaceId: string;
  workspaceName: string;
  options: Options;
  /** The current profile when re-running onboarding, else nothing. */
  initial: ProfileInput | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const t = useT(onboardingFlowMessages);
  const tOption = useT(profileOptionMessages);
  const tIssue = useT(profileIssueMessages);
  const question = (s: Step) => t(`${s.key}Question`);
  // A first profile writes content in the language the creator is reading the product in; the
  // Brand screen changes it separately from the interface switch.
  const locale = useLocale();
  const [profile, setProfile] = useState<ProfileInput>(
    initial ?? { ...EMPTY, language: locale === 'zh' ? 'zh' : 'en' },
  );
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reviewing = index === STEPS.length;
  const step = STEPS[index];
  const set = <K extends Key>(key: K, value: ProfileInput[K]) =>
    setProfile((current) => ({ ...current, [key]: value }));

  async function save() {
    setSaving(true);
    setError(null);
    const result = await saveProfileAction(workspaceId, profile).catch(() => null);
    setSaving(false);
    if (!result) return setError(t('saveFailed'));
    if (!result.ok) return setError(result.issues.map((i) => issueText(tIssue, i.message)).join(t('issueJoin')));
    toast({
      tone: 'good',
      message: t('savedToast', { version: result.version }),
    });
    // First time through, Home is where the thread continues: its card knows which of the
    // four steps is next (WP48). Someone re-running onboarding to correct an answer came
    // from the Brand screen and wants to see the version they just made, so send them back.
    router.push(initial ? `/w/${workspaceId}/brand?saved=${result.version}` : `/w/${workspaceId}`);
  }

  function field(current: Step): ReactNode {
    switch (current.key) {
      case 'contentTypes':
        return (
          <TagsField
            label={question(current)}
            options={options.contentTypes}
            value={profile.contentTypes}
            onChange={(v) => set('contentTypes', v)}
            placeholder={t('contentTypesPlaceholder')}
            max={6}
          />
        );
      case 'platforms':
        return (
          <div className="flex flex-wrap gap-3">
            {PLATFORMS.map(({ value, label }) => {
              const on = profile.platforms.includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    set(
                      'platforms',
                      on
                        ? profile.platforms.filter((p) => p !== value)
                        : [...profile.platforms, value],
                    )
                  }
                  className={cx(
                    'flex h-14 min-w-44 items-center gap-3 rounded-2xl border px-4 text-base transition',
                    on
                      ? 'border-accent bg-accent/10 text-ink'
                      : 'border-line bg-raised text-muted hover:border-faint hover:text-ink',
                  )}
                >
                  <span
                    className={cx(
                      'grid size-6 place-items-center rounded-full border text-xs',
                      on ? 'border-accent bg-accent text-accent-ink' : 'border-faint',
                    )}
                  >
                    {on ? '✓' : ''}
                  </span>
                  {label}
                </button>
              );
            })}
          </div>
        );
      case 'teamShape':
        return (
          <ChoiceField
            label={question(current)}
            options={options.teamShapes}
            value={profile.teamShape}
            onChange={(v) => set('teamShape', v)}
            placeholder={t('describeYourself')}
          />
        );
      case 'pillars':
        return (
          <TagsField
            label={question(current)}
            value={profile.pillars}
            onChange={(v) => set('pillars', v)}
            placeholder={t('pillarsPlaceholder')}
            max={5}
          />
        );
      case 'goal90d':
        return (
          <TextField
            label={question(current)}
            value={profile.goal90d}
            onChange={(v) => set('goal90d', v)}
            placeholder={t('goalPlaceholder')}
            examples={[t('goalExample1'), t('goalExample2'), t('goalExample3')]}
            max={200}
          />
        );
      case 'cadence':
        return (
          <ChoiceField
            label={question(current)}
            options={options.cadences}
            value={profile.cadence}
            onChange={(v) => set('cadence', v)}
            placeholder={t('ownRhythm')}
          />
        );
      case 'tone':
        return (
          <ChoiceField
            label={question(current)}
            options={options.tones}
            value={profile.tone}
            onChange={(v) => set('tone', v)}
            placeholder={t('ownWords')}
          />
        );
      case 'prohibitedWords':
        return (
          <TagsField
            label={question(current)}
            value={profile.prohibitedWords}
            onChange={(v) => set('prohibitedWords', v)}
            placeholder={t('wordPlaceholder')}
            max={30}
          />
        );
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <section className="flex min-h-[520px] flex-col rounded-2xl border border-line bg-surface">
        <div className="px-6 pt-6 sm:px-8">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>{t('settingUp', { name: workspaceName })}</span>
            <span>
              {reviewing ? t('review') : t('questionOf', { n: index + 1, total: STEPS.length })}
            </span>
          </div>
          <Progress
            className="mt-3"
            label={t('questionOf', { n: Math.min(index + 1, STEPS.length), total: STEPS.length })}
            value={Math.min(index, STEPS.length)}
            max={STEPS.length}
          />
        </div>

        <div className="flex flex-1 flex-col gap-6 px-6 py-8 sm:px-8">
          {step && !reviewing ? (
            <>
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {question(step)}
                </h1>
                <p className="mt-2 text-sm text-muted">{t(`${step.key}Help`)}</p>
              </div>
              {field(step)}
            </>
          ) : (
            <>
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {t('looksRight')}
                </h1>
                <p className="mt-2 text-sm text-muted">
                  {initial ? t('savingAddsVersion') : t('savingCreates')}
                  {t('sentenceGap')}
                  {t('usesFromThen')}
                </p>
              </div>
              <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
                {STEPS.map((s, i) => {
                  const value = profile[s.key];
                  const shown = Array.isArray(value)
                    ? value
                        .map((v) => PLATFORMS.find((p) => p.value === v)?.label ?? optionLabel(tOption, v))
                        .join(t('listJoin'))
                    : optionLabel(tOption, value);
                  return (
                    <div key={s.key} className="contents">
                      <dt className="text-sm text-muted">{question(s)}</dt>
                      <dd className="flex items-start justify-between gap-3 text-sm text-ink">
                        <span>{shown || <span className="text-faint">{t('nothing')}</span>}</span>
                        <button
                          type="button"
                          onClick={() => setIndex(i)}
                          className="tap-target shrink-0 cursor-pointer text-xs text-accent hover:underline"
                        >
                          {t('change')}
                        </button>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-line px-6 py-4 sm:px-8">
          <Button
            variant="quiet"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={index === 0}
          >
            {t('back')}
          </Button>
          <div className="flex items-center gap-3">
            {error ? <p className="text-sm text-bad">{error}</p> : null}
            {reviewing ? (
              <Button onClick={() => void save()} disabled={saving} className="min-w-36">
                {saving ? t('saving') : t('saveProfile')}
              </Button>
            ) : (
              <Button
                onClick={() => setIndex((i) => i + 1)}
                disabled={!step || !answered(profile, step)}
                className="min-w-36"
              >
                {step?.optional && profile.prohibitedWords.length === 0 ? t('skip') : t('continue')}
              </Button>
            )}
          </div>
        </footer>
      </section>

      <aside className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-20">
        <div>
          <h2 className="text-sm font-medium text-ink">{t('whatThisSetsUp')}</h2>
          <p className="mt-1 text-xs text-muted">
            {t('linesGoInto')}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-3">
          <BriefPreview lines={briefLines(profile)} highlight={step?.key} />
        </div>
        {step && !reviewing ? (
          <p className="rounded-lg border border-accent/30 bg-accent/5 px-3 py-2 text-sm text-ink">
            {t(`${step.key}Effect`)}
          </p>
        ) : null}
      </aside>
    </div>
  );
}
