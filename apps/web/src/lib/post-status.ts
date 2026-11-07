import type { PostTargetStatus } from '@cgp/contracts';
import type { BadgeTone } from '@cgp/ui';
import { defineMessages } from '@/i18n/define';

/**
 * How a post target reads to a person, in one place, so the composer and the calendar never
 * describe the same status with different words (WP34).
 */

/** Statuses the worker is still working through. */
export const IN_FLIGHT: ReadonlySet<PostTargetStatus> = new Set(['pending', 'claimed']);

/** Ended this attempt, but the worker is bringing it back on its own (WP31). */
export const COMING_BACK: ReadonlySet<PostTargetStatus> = new Set([
  'retry_scheduled',
  'quota_wait',
]);

/** Waiting for a person: nothing will move these on its own. */
export const NEEDS_YOU: ReadonlySet<PostTargetStatus> = new Set([
  'reauth_required',
  'needs_verification',
  'failed',
]);

/** How each status reads, full and short (a calendar card), in both interface languages. */
export const postStatusMessages = defineMessages(
  {
    pending: 'Waiting',
    claimed: 'Publishing',
    published: 'Published',
    retry_scheduled: 'Trying again shortly',
    quota_wait: 'Platform limit reached, waiting',
    reauth_required: 'Reconnect the account',
    failed: 'Failed',
    needs_verification: 'Check the account',
    short_pending: 'Scheduled',
    short_claimed: 'Posting',
    short_published: 'Published',
    short_retry_scheduled: 'Retrying',
    short_quota_wait: 'Limited',
    short_reauth_required: 'Reconnect',
    short_failed: 'Failed',
    short_needs_verification: 'Check',
  },
  {
    pending: '等待中',
    claimed: '发布中',
    published: '已发布',
    retry_scheduled: '稍后重试',
    quota_wait: '已达平台上限，等待中',
    reauth_required: '请重新连接账号',
    failed: '失败',
    needs_verification: '请检查账号',
    short_pending: '已排期',
    short_claimed: '发布中',
    short_published: '已发布',
    short_retry_scheduled: '重试中',
    short_quota_wait: '受限',
    short_reauth_required: '需重连',
    short_failed: '失败',
    short_needs_verification: '需检查',
  },
);

/**
 * The badge tone each status wears (WP47). The classes below stayed for the places that style
 * something other than a badge; everything that is a badge now reads from here, so a status
 * cannot be amber on one screen and orange on the next.
 */
export const STATUS_BADGE: Record<PostTargetStatus, BadgeTone> = {
  pending: 'neutral',
  claimed: 'accent',
  published: 'good',
  retry_scheduled: 'warn',
  quota_wait: 'warn',
  reauth_required: 'bad',
  failed: 'bad',
  needs_verification: 'warn',
};

export const STATUS_TONE: Record<PostTargetStatus, string> = {
  pending: 'text-muted border-line',
  claimed: 'text-accent border-accent/50',
  published: 'text-good border-good/50',
  retry_scheduled: 'text-hot border-hot/50',
  quota_wait: 'text-hot border-hot/50',
  reauth_required: 'text-bad border-bad/50',
  failed: 'text-bad border-bad/50',
  needs_verification: 'text-hot border-hot/50',
};
