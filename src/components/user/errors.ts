import type { Messages } from '@/i18n/messages';
import { ApiError } from '@/lib/api/client';

/**
 * The message to show for a failed call, in the reader's language. The backend writes English, so
 * the failures every form meets are recognised by their code and said from the catalogue; anything
 * else specific (an alias naming the registered address, say) is shown as the backend wrote it,
 * which beats a generic line that loses the reason.
 */
export function errorMessage(t: Messages['user'], err: unknown): string {
  if (err instanceof UserFacingError) return err.message;
  if (err instanceof ApiError) {
    if (err.isNetwork) return t.errors.network;
    if (err.status >= 500) return t.errors.generic;
    // The API's 429 message is English; this is the one status every form can hit, so it is ours.
    if (err.status === 429) return t.errors.tooManyAttempts;
    // A body that was not ours, or a request the form should have stopped first: nothing specific
    // to say in the reader's language.
    if (err.code === 'BAD_RESPONSE' || err.status === 422) return t.errors.generic;
    if (err.code === 'INVALID_CREDENTIALS') return t.errors.invalidCredentials;
    if (err.code === 'INACTIVE_USER') return t.errors.inactiveAccount;
    if (err.code === 'INVALID_VERIFICATION_CODE') return t.errors.invalidCode;
    if (/disposable email/i.test(err.message)) return t.errors.disposableEmail;
    if (/^Current password is incorrect/.test(err.message)) return t.errors.currentPasswordWrong;
    // "Failed to ..." is the backend's wording for an upstream it could not reach (the payment
    // provider): nothing the reader can act on beyond trying again.
    if (/^Failed to /.test(err.message)) return t.errors.generic;
    if (err.message && err.message !== 'Network error') return err.message;
  }
  return t.errors.generic;
}

/** An error whose message is already translated copy, thrown by a step for its form to show. */
export class UserFacingError extends Error {}
