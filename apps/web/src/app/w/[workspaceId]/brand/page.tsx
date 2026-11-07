import { BRAND_FONTS, brandKitHistory, PROFILE_OPTIONS, profileHistory } from '@cgp/core';
import { Card, CardBody, CardHeader, EmptyState } from '@cgp/ui';
import Link from 'next/link';
import {
  changeLabel,
  optionLabel,
  profileChangeMessages,
  profileOptionMessages,
} from '@/components/profile-fields.messages';
import { Screen } from '@/components/screen';
import { LANGUAGE_TAG } from '@/i18n/config';
import { getLocale, getT } from '@/i18n/server';
import { getDb } from '@/server/runtime';
import { requireWorkspace } from '@/server/session';
import { BrandKitEditor } from './brand-kit-editor';
import { brandPageMessages } from './page.messages';
import { ProfileEditor } from './profile-editor';

function when(iso: string, timezone: string, tag: string) {
  return new Intl.DateTimeFormat(tag, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone,
  }).format(new Date(iso));
}

export async function generateMetadata() {
  const t = await getT(brandPageMessages);
  return { title: t('metaTitle') };
}

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string }>;
  searchParams: Promise<{ saved?: string; kit?: string }>;
}) {
  const { workspaceId } = await params;
  const { saved, kit: kitSaved } = await searchParams;
  const { workspace } = await requireWorkspace(workspaceId);
  const [history, kits] = await Promise.all([
    profileHistory(getDb(), workspaceId),
    brandKitHistory(getDb(), workspaceId),
  ]);
  const [kit] = kits;
  const [latest] = history;
  const onboarding = `/w/${workspaceId}/onboarding`;
  const locale = await getLocale();
  const tag = LANGUAGE_TAG[locale];
  const t = await getT(brandPageMessages);
  const tChange = await getT(profileChangeMessages);
  const tOption = await getT(profileOptionMessages);
  const join = (list: string[]) => list.join(t('listJoin'));
  const options = (list: string[]) => join(list.map((v) => optionLabel(tOption, v)));
  const changes = (list: string[]) => join(list.map((c) => changeLabel(tChange, c)));

  return (
    <Screen title={t('title')} description={t('description')}>
      {saved && latest ? (
        <p className="rounded-xl border border-good/40 bg-good/10 px-4 py-3 text-sm text-ink">
          {t('profileSaved', { version: latest.version })}
        </p>
      ) : null}
      {kitSaved && kit ? (
        <p className="rounded-xl border border-good/40 bg-good/10 px-4 py-3 text-sm text-ink">
          {t('kitSaved', { version: kit.version })}
        </p>
      ) : null}

      {!latest ? (
        <Card>
          <EmptyState
            title={t('noProfileTitle')}
            description={t('noProfileBody')}
            action={
              <Link
                href={onboarding}
                className="inline-flex h-11 items-center rounded-xl bg-accent px-5 text-sm font-medium text-accent-ink"
              >
                {t('setUpProfile')}
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid items-start gap-4 2xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <CardHeader
              title={t('profileVersion', { version: latest.version })}
              note={t('profileNote')}
              action={
                <Link href={onboarding} className="tap-target text-xs text-muted hover:text-ink">
                  {t('walkAgain')}
                </Link>
              }
            />
            <CardBody>
              <ProfileEditor
                // Remount when a new version lands, so the form starts from it.
                key={latest.version}
                workspaceId={workspaceId}
                options={PROFILE_OPTIONS}
                current={latest.profile}
                version={latest.version}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={t('versionHistory')} note={t('newestFirst')} />
            <CardBody>
              <ol className="flex flex-col gap-2">
                {history.map((entry, i) => (
                  <li key={entry.version}>
                    <details className="group rounded-xl border border-line bg-raised px-4 py-3">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
                        <span>
                          <span className="text-sm font-medium text-ink">
                            {t('version', { version: entry.version })}
                          </span>
                          {i === 0 ? (
                            <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-[11px] text-accent">
                              {t('inUse')}
                            </span>
                          ) : null}
                          <span className="mt-0.5 block text-xs text-muted">
                            {changes(entry.changes)}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs text-muted">
                          {when(entry.createdAt, workspace.timezone, tag)}
                        </span>
                      </summary>
                      <dl className="mt-3 grid gap-1.5 border-t border-line pt-3 text-xs">
                        <Row label={t('rowMakes')} value={options(entry.profile.contentTypes)} />
                        <Row label={t('rowPostsTo')} value={join(entry.profile.platforms.map(platformName))} />
                        <Row label={t('rowWho')} value={optionLabel(tOption, entry.profile.teamShape)} />
                        <Row label={t('rowPillars')} value={join(entry.profile.pillars)} />
                        <Row label={t('rowGoal')} value={entry.profile.goal90d} />
                        <Row label={t('rowCadence')} value={optionLabel(tOption, entry.profile.cadence)} />
                        <Row label={t('rowTone')} value={optionLabel(tOption, entry.profile.tone)} />
                        <Row label={t('rowAvoid')} value={join(entry.profile.prohibitedWords)} />
                        <Row
                          label={t('rowLanguage')}
                          value={entry.profile.language === 'zh' ? '简体中文' : 'English'}
                        />
                      </dl>
                    </details>
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>
        </div>
      )}

      <div className="grid items-start gap-4 2xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardHeader
            title={kit ? t('brandKitVersion', { version: kit.version }) : t('brandKit')}
            note={kit ? t('kitNote') : t('kitNoteEmpty')}
          />
          <CardBody>
            <BrandKitEditor
              key={kit?.version ?? 0}
              workspaceId={workspaceId}
              current={
                kit?.kit ?? {
                  logoUrl: null,
                  colors: ['#1F2937'],
                  typography: 'Poppins',
                  tagline: '',
                }
              }
              version={kit?.version ?? 0}
              fonts={BRAND_FONTS}
            />
          </CardBody>
        </Card>

        {kits.length > 0 ? (
          <Card>
            <CardHeader title={t('kitHistory')} note={t('newestFirst')} />
            <CardBody>
              <ol className="flex flex-col gap-2">
                {kits.map((entry, i) => (
                  <li
                    key={entry.version}
                    className="flex items-start justify-between gap-3 rounded-xl border border-line bg-raised px-4 py-3"
                  >
                    <span className="min-w-0">
                      <span className="text-sm font-medium text-ink">
                        {t('version', { version: entry.version })}
                      </span>
                      {i === 0 ? (
                        <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-[11px] text-accent">
                          {t('inUse')}
                        </span>
                      ) : null}
                      <span className="mt-0.5 block text-xs text-muted">
                        {changes(entry.changes)}
                      </span>
                      <span className="mt-2 flex gap-1">
                        {entry.kit.colors.map((c) => (
                          <span
                            key={c}
                            title={c}
                            className="size-4 rounded-full border border-line"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      {when(entry.createdAt, workspace.timezone, tag)}
                    </span>
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>
        ) : null}
      </div>
    </Screen>
  );
}

/** Platform names are brand names: shown as the platform writes them. */
function platformName(value: string) {
  return value === 'instagram' ? 'Instagram' : value === 'linkedin' ? 'LinkedIn' : value;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[70px_1fr] gap-2">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{value || '—'}</dd>
    </div>
  );
}
