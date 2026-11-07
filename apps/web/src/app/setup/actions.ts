'use server';

import { createWorkspace } from '@cgp/db';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getT } from '@/i18n/server';
import { getDb } from '@/server/runtime';
import { requireUser } from '@/server/session';
import { setupMessages } from './setup.messages';

const schema = z.object({
  name: z.string().trim().min(1).max(80),
  timezone: z.string().trim().min(1),
});

export interface SetupState {
  error?: string;
}

export async function createWorkspaceAction(
  _state: SetupState,
  formData: FormData,
): Promise<SetupState> {
  const user = await requireUser();
  const parsed = schema.safeParse({
    name: formData.get('name'),
    timezone: formData.get('timezone'),
  });
  if (!parsed.success) {
    const t = await getT(setupMessages);
    // The schema says which field failed; the reader's language says how to put it.
    return {
      error: parsed.error.issues[0]?.path[0] === 'name' ? t('nameRequired') : t('checkForm'),
    };
  }

  const workspace = await createWorkspace(getDb(), {
    name: parsed.data.name,
    timezone: parsed.data.timezone,
    ownerUserId: user.id,
  });
  redirect(`/w/${workspace.id}`);
}
