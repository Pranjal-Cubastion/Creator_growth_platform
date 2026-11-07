import { sql } from 'drizzle-orm';
import { check, integer, jsonb, pgTable, real, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { createdAt, id, updatedAt } from './columns';
import { jobs } from './jobs';
import { outputs } from './content';
import { workspaceId } from './tenancy';

/** A named, revisitable board of independently-authored scenes (WP67) — distinct from the
 *  `storyboard` generator's one-shot, AI-planned sequence baked into a single output's metadata.
 *  Each scene here fires its own ordinary video-generation job; this table only groups them. */
export const storyboards = pgTable('storyboards', {
  id: id(),
  workspaceId: workspaceId(),
  name: text('name').notNull(),
  /** The overall story (WP70) — included as context when compiling each scene's own prompt,
   *  so Omni understands what the scene is part of, not just what happens in it alone. The
   *  creator still writes each scene's specific action; this never replaces that. */
  baseScript: text('base_script'),
  /** The stitched clip, once every scene has one and assembly has run (WP68). */
  finalVideoUrl: text('final_video_url'),
  finalOutputId: uuid('final_output_id').references(() => outputs.id),
  finalJobId: uuid('final_job_id').references(() => jobs.id),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const storyboardScenes = pgTable(
  'storyboard_scenes',
  {
    id: id(),
    workspaceId: workspaceId(),
    storyboardId: uuid('storyboard_id')
      .notNull()
      .references(() => storyboards.id, { onDelete: 'cascade' }),
    index: integer('index').notNull(),
    prompt: text('prompt').notNull().default(''),
    references: jsonb('references')
      .notNull()
      .default(sql`'[]'::jsonb`)
      .$type<Array<{ key: string; url: string; mimeType: string }>>(),
    status: text('status').notNull().default('draft'),
    jobId: uuid('job_id').references(() => jobs.id),
    outputId: uuid('output_id').references(() => outputs.id),
    videoUrl: text('video_url'),
    /** Fixed 8s for an Omni-generated clip; the real probed length for an uploaded one (WP68) —
     *  so assembly never has to re-probe, just read this column. */
    videoDurationSeconds: real('video_duration_seconds'),
    /** The still this scene's clip ends on, once generated (WP71) — fed to the next scene's
     *  generation as a reference so it continues visually rather than cutting disconnectedly,
     *  Google-Flow style. Null for an uploaded clip or a scene not yet generated. */
    lastFrameKey: text('last_frame_key'),
    error: text('error'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('storyboard_scenes_order').on(t.storyboardId, t.index),
    check(
      'storyboard_scenes_status',
      sql`${t.status} IN ('draft', 'generating', 'complete', 'failed')`,
    ),
  ],
);
