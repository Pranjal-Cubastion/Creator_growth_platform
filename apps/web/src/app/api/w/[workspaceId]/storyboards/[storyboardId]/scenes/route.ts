import { addScene } from '@cgp/db';
import { apiWorkspace, jsonBody } from '@/server/api';
import { withRequestContext } from '@/server/request-context';
import { getDb } from '@/server/runtime';

type Context = { params: Promise<{ workspaceId: string; storyboardId: string }> };

/** A scene at the next index, blank by default or seeded with initial prompt/references. */
export const POST = withRequestContext(async (request: Request, { params }: Context) => {
  const { workspaceId, storyboardId } = await params;
  const access = await apiWorkspace(workspaceId);
  if (!access.ok) return access.response;

  const body = (await jsonBody(request).catch(() => ({}))) as {
    prompt?: string;
    references?: Array<{ key: string; url: string; mimeType: string }>;
  } | undefined;

  const scene = await addScene(getDb(), workspaceId, storyboardId, {
    prompt: typeof body?.prompt === 'string' ? body.prompt : undefined,
    references: Array.isArray(body?.references) ? body.references : undefined,
  });
  return Response.json({ scene }, { status: 201 });
});
