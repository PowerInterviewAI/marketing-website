'use client';

import React, { useState } from 'react';

import { ROUTES } from '@/config/routes';
import { useAuthRedirect } from '@/hooks/user/useAuthRedirect';
import { useLocale } from '@/i18n/LocaleProvider';
import { LocalizedLink } from '@/i18n/LocalizedLink';
import { useUserMessages } from '@/i18n/UserMessagesProvider';
import { LOCALE_META } from '@/i18n/config';
import { api } from '@/lib/api/client';
import { isMalformedEmail } from '@/lib/email';

import { errorMessage } from '../errors';
import { Field, FormAlert, PasswordField, SubmitButton } from '../form';
import { AuthCard } from './AuthCard';

export const SignInForm: React.FC = () => {
  const t = useUserMessages();
  const locale = useLocale();
  const { finish, expired, fromApp, fromAppRetry, created, passwordUpdated, carry } =
    useAuthRedirect();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    // Said here rather than by a 422 from a rate-limited endpoint.
    if (isMalformedEmail(email.trim())) {
      setError(t.errors.invalidEmail);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await api.login(email.trim(), password);
      finish();
    } catch (err) {
      setError(errorMessage(t, err));
      setPending(false);
    }
  };

  return (
    <AuthCard
      title={t.signIn.title}
      description={t.signIn.description}
      footer={
        <>
          {t.signIn.noAccount}
          {LOCALE_META[locale].space}
          <LocalizedLink
            href={`${ROUTES.signUp}${carry}`}
            prefetch={false}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {t.signIn.createAccount}
          </LocalizedLink>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        {expired && !error && <FormAlert tone="info">{t.errors.sessionExpired}</FormAlert>}
        {fromApp && !error && <FormAlert tone="info">{t.signIn.fromAppExpired}</FormAlert>}
        {fromAppRetry && !error && <FormAlert tone="info">{t.signIn.fromAppRetry}</FormAlert>}
        {created && !error && <FormAlert tone="info">{t.signIn.accountReady}</FormAlert>}
        {passwordUpdated && !error && <FormAlert tone="info">{t.signIn.passwordUpdated}</FormAlert>}
        <Field
          label={t.fields.email}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <PasswordField
          label={t.fields.password}
          name="password"
          autoComplete="current-password"
          required
          maxLength={128}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          labelAside={
            <LocalizedLink
              href={`${ROUTES.forgotPassword}${carry}`}
              prefetch={false}
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              {t.signIn.forgot}
            </LocalizedLink>
          }
        />
        <FormAlert>{error}</FormAlert>
        <SubmitButton pending={pending} pendingLabel={t.signIn.submitting}>
          {t.signIn.submit}
        </SubmitButton>
      </form>
    </AuthCard>
  );
};
