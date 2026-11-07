'use client';

import type { ProfileInput } from '@cgp/core';
import { Button, cx } from '@cgp/ui';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import {
  BriefPreview,
  ChoiceField,
  LanguageField,
  TagsField,
  TextField,
} from '@/components/profile-fields';
import { issueText, profileIssueMessages } from '@/components/profile-fields.messages';
import { useT } from '@/i18n/client';
import { briefLines } from '@/lib/profile-brief';
import { saveProfileAction } from '../profile-actions';
import { profileEditorMessages } from './profile-editor.messages';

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

function Section({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="grid gap-3 border-t border-line py-5 first:border-t-0 first:pt-0 md:grid-cols-[200px_minmax(0,1fr)] md:gap-6">
      <div>
        <h3 className="text-sm font-medium text-ink">{title}</h3>
        <p className="mt-1 text-xs text-muted">{hint}</p>
      </div>
      <div>{children}</div>
    </div>
  );
}

/** S-17: structured fields; saving a correction adds version N+1. */
export function ProfileEditor({
  workspaceId,
  options,
  current,
  version,
}: {
  workspaceId: string;
  options: Options;
  current: ProfileInput;
  version: number;
}) {
  const router = useRouter();
  const t = useT(profileEditorMessages);
  const tIssue = useT(profileIssueMessages);
  const [profile, setProfile] = useState(current);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: 'good' | 'bad'; text: string } | null>(null);
  const dirty = JSON.stringify(profile) !== JSON.stringify(current);

  const set = <K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) => {
    setProfile((p) => ({ ...p, [key]: value }));
    setMessage(null);
  };

  async function save() {
    setSaving(true);
    const result = await saveProfileAction(workspaceId, profile).catch(() => null);
    setSaving(false);
    if (!result) return setMessage({ tone: 'bad', text: t('saveFailed') });
    if (!result.ok) {
      return setMessage({ tone: 'bad', text: result.issues.map((i) => issueText(tIssue, i.message)).join(t('issueJoin')) });
    }
    if (!result.changed) return setMessage({ tone: 'good', text: t('nothingChanged') });
    // The page confirms the new version and remounts this form from it.
    router.replace(`/w/${workspaceId}/brand?saved=${result.version}`, { scroll: false });
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col">
        <Section title={t('whatYouMake')} hint={t('whatYouMakeHint')}>
          <TagsField
            label={t('contentTypes')}
            options={options.contentTypes}
            value={profile.contentTypes}
            onChange={(v) => set('contentTypes', v)}
            placeholder={t('addYourOwn')}
            max={6}
          />
        </Section>
        <Section title={t('whereYouPost')} hint={t('whereYouPostHint')}>
          <div className="flex flex-wrap gap-2">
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
                    'tap-target cursor-pointer rounded-full border px-3.5 py-2 text-sm transition',
                    on
                      ? 'border-accent bg-accent/10 text-ink'
                      : 'border-line bg-raised text-muted hover:text-ink',
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </Section>
        <Section title={t('whoIsPosting')} hint={t('whoIsPostingHint')}>
          <ChoiceField
            label={t('whoIsPosting')}
            options={options.teamShapes}
            value={profile.teamShape}
            onChange={(v) => set('teamShape', v)}
            placeholder={t('describeYourself')}
          />
        </Section>
        <Section title={t('pillars')} hint={t('pillarsHint')}>
          <TagsField
            label={t('pillars')}
            value={profile.pillars}
            onChange={(v) => set('pillars', v)}
            placeholder={t('addPillar')}
            max={5}
          />
        </Section>
        <Section title={t('goal')} hint={t('goalHint')}>
          <TextField
            label={t('goal')}
            value={profile.goal90d}
            onChange={(v) => set('goal90d', v)}
            placeholder={t('goalPlaceholder')}
            max={200}
          />
        </Section>
        <Section title={t('cadence')} hint={t('cadenceHint')}>
          <ChoiceField
            label={t('cadence')}
            options={options.cadences}
            value={profile.cadence}
            onChange={(v) => set('cadence', v)}
            placeholder={t('ownRhythm')}
          />
        </Section>
        <Section title={t('tone')} hint={t('toneHint')}>
          <ChoiceField
            label={t('tone')}
            options={options.tones}
            value={profile.tone}
            onChange={(v) => set('tone', v)}
            placeholder={t('ownWords')}
          />
        </Section>
        <Section title={t('avoid')} hint={t('avoidHint')}>
          <TagsField
            label={t('avoid')}
            value={profile.prohibitedWords}
            onChange={(v) => set('prohibitedWords', v)}
            placeholder={t('addWord')}
            max={30}
          />
        </Section>
        <Section title={t('contentLanguage')} hint={t('contentLanguageHint')}>
          <LanguageField
            label={t('contentLanguage')}
            value={profile.language}
            onChange={(v) => set('language', v)}
          />
        </Section>
      </div>

      <div className="flex flex-col gap-4 xl:sticky xl:top-20">
        <div className="rounded-xl border border-line bg-canvas p-3">
          <p className="mb-2 px-2 text-xs text-muted">{t('inEveryPrompt')}</p>
          <BriefPreview lines={briefLines(profile)} />
        </div>
        <div className="flex flex-col gap-2">
          <Button onClick={() => void save()} disabled={!dirty || saving} className="w-full">
            {saving
              ? t('saving')
              : dirty
                ? t('saveAsVersion', { version: version + 1 })
                : t('noChanges')}
          </Button>
          {dirty ? (
            <Button variant="quiet" onClick={() => setProfile(current)} className="w-full">
              {t('discard')}
            </Button>
          ) : null}
          {message ? (
            <p className={cx('text-sm', message.tone === 'good' ? 'text-good' : 'text-bad')}>
              {message.text}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
