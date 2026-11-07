import { PROFILE_OPTIONS, profileHistory } from '@cgp/core';
import { getT } from '@/i18n/server';
import { getDb } from '@/server/runtime';
import { requireWorkspace } from '@/server/session';
import { OnboardingFlow } from './onboarding-flow';
import { onboardingPageMessages } from './onboarding-flow.messages';

/** FR-ON: one question per screen. Re-running it starts from the current profile. */
export async function generateMetadata() {
  const t = await getT(onboardingPageMessages);
  return { title: t('metaTitle') };
}

export default async function OnboardingPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  const { workspace } = await requireWorkspace(workspaceId);
  const [latest] = await profileHistory(getDb(), workspaceId);

  return (
    <OnboardingFlow
      workspaceId={workspaceId}
      workspaceName={workspace.name}
      options={PROFILE_OPTIONS}
      initial={latest?.profile ?? null}
    />
  );
}
