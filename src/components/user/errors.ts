import type { Messages } from '@/i18n/messages';
import { ApiError } from '@/lib/api/client';

/**
 * The message to show for a failed call. The backend's own `detail.message` is written for
 * people (wrong password, disposable address refused, too many attempts), so it is shown as is;
 * only a network failure or an answer with nothing to say falls back to the catalogue.
 */
export function errorMessage(t: Messages['user'], err: unknown): string {
  if (err instanceof UserFacingError) return err.message;
  if (err instanceof ApiError) {
    if (err.isNetwork) return t.errors.network;
    if (err.status >= 500) return t.errors.generic;
    // The API's 429 message is English; this is the one status every form can hit, so it is ours.
    if (err.status === 429) return t.errors.tooManyAttempts;
    if (err.message && err.message !== 'Network error') return err.message;
  }
  return t.errors.generic;
}

/** An error whose message is already translated copy, thrown by a step for its form to show. */
export class UserFacingError extends Error {}
