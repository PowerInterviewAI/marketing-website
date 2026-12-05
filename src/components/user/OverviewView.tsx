'use client';

import React, { useEffect, useId, useRef, useState } from 'react';

import { ArrowRight, Check, Cpu, Download, Loader2, Pencil, Sparkles } from 'lucide-react';

import { DownloadCta } from '@/components/DownloadCta';
import { useLatestVersion } from '@/components/sections/hero/useLatestVersion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ROUTES } from '@/config/routes';
import { useApi } from '@/hooks/user/useApi';
import { useSessionExpired } from '@/hooks/user/useSessionExpired';
import { useLocale } from '@/i18n/LocaleProvider';
import { LocalizedLink } from '@/i18n/LocalizedLink';
import { useUserMessages } from '@/i18n/UserMessagesProvider';
import { format, pluralize } from '@/i18n/format';
import { ApiError, api } from '@/lib/api/client';
import type { Credits, Me } from '@/lib/api/types';
import { cn } from '@/lib/utils';

import { errorMessage } from './errors';
import { daysLeft, formatDate, freeTimeLabel, planName, planState } from './format';
import { LoadError, Panel, Skeleton } from './states';

/** Days left at or below which the end date reads as a warning. */
const EXPIRY_WARNING_DAYS = 3;

export const OverviewView: React.FC = () => {
  const t = useUserMessages();
  const me = useApi(api.me);
  const credits = useApi(api.credits);

  const firstName = me.data?.username?.split(' ')[0];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {firstName ? format(t.overview.greeting, { name: firstName }) : t.overview.title}
      </h1>

      {credits.error ? (
        <LoadError error={credits.error} onRetry={credits.reload} />
      ) : credits.data ? (
        <PlanCard credits={credits.data} />
      ) : (
        <Skeleton className="h-44 rounded-2xl" />
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <DownloadCard />
        {me.error ? (
          <LoadError error={me.error} onRetry={me.reload} />
        ) : me.data ? (
          <DetailsCard me={me.data} onRenamed={me.reload} />
        ) : (
          <Skeleton className="h-40 rounded-2xl" />
        )}
      </div>
    </div>
  );
};

const PlanCard: React.FC<{ credits: Credits }> = ({ credits }) => {
  const t = useUserMessages();
  const locale = useLocale();
  const now = Date.now();
  const state = planState(credits, now);
  const expiresAt = credits.subscription_expires_at;
  const plan = planName(t, credits.subscription_plan);

  const badge =
    state === 'active' ? (
      <Badge variant="success" dot>
        {t.overview.active}
      </Badge>
    ) : state === 'expired' ? (
      <Badge variant="warning" dot>
        {t.overview.expired}
      </Badge>
    ) : (
      <Badge variant="primary" dot>
        {t.overview.trial}
      </Badge>
    );

  let headline: string;
  let detail: string | null = null;
  let warn = false;
  let cta: string;
  let hint: string | null = null;

  if (state === 'active' && expiresAt !== null) {
    const left = daysLeft(expiresAt, now);
    headline = format(t.overview.activeLine, { plan, date: formatDate(locale, expiresAt) });
    detail = format(pluralize(locale, left, t.overview.daysLeft), { count: left });
    warn = left <= EXPIRY_WARNING_DAYS;
    cta = t.overview.extend;
  } else if (state === 'expired') {
    headline = format(t.overview.expiredLine, { date: formatDate(locale, expiresAt) });
    hint = t.overview.expiredHint;
    cta = t.overview.renew;
  } else {
    headline =
      credits.free_credits > 0
        ? format(t.overview.trialLine, { time: freeTimeLabel(t, locale, credits.free_credits) })
        : t.overview.trialEmpty;
    hint = t.overview.trialHint;
    cta = t.overview.getPass;
  }

  return (
    <Panel
      title={t.overview.planTitle}
      action={badge}
      className={state === 'expired' ? 'border-warning/40' : undefined}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <p className="text-lg font-semibold sm:text-xl">{headline}</p>
          {detail && (
            <p
              className={
                warn ? 'text-sm font-medium text-warning' : 'text-sm text-muted-foreground'
              }
            >
              {detail}
            </p>
          )}
          {hint && <p className="max-w-prose text-sm text-muted-foreground">{hint}</p>}
          <ModelLine sota={state === 'active'} />
        </div>
        <Button
          asChild
          size="lg"
          variant={state === 'active' ? 'outline' : 'default'}
          className="shrink-0"
        >
          <LocalizedLink href={ROUTES.userBilling} prefetch={false}>
            {cta}
            <ArrowRight />
          </LocalizedLink>
        </Button>
      </div>
    </Panel>
  );
};

/**
 * Which model this account's interviews run on. The backend picks it the same way: an active
 * pass gets the SOTA model, everyone else (the free hour, a lapsed pass) the free one.
 */
const ModelLine: React.FC<{ sota: boolean }> = ({ sota }) => {
  const t = useUserMessages().overview;
  return (
    <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">{t.model}</span>
      <Badge variant={sota ? 'primary' : 'outline'} size="sm">
        {sota ? <Sparkles aria-hidden="true" /> : <Cpu aria-hidden="true" />}
        {sota ? t.sotaModel : t.freeModel}
      </Badge>
    </p>
  );
};

const DownloadCard: React.FC = () => {
  const t = useUserMessages().overview;
  const version = useLatestVersion();
  return (
    <Panel title={t.downloadTitle} description={t.downloadBody}>
      <div className="flex flex-wrap items-center gap-3">
        <DownloadCta variant="outline" placement="user_overview">
          <Download />
          {t.download}
        </DownloadCta>
        {version && (
          <span className="font-mono text-xs text-muted-foreground">
            {format(t.latest, { version })}
          </span>
        )}
      </div>
    </Panel>
  );
};

const DetailsCard: React.FC<{ me: Me; onRenamed: () => void }> = ({ me, onRenamed }) => {
  const t = useUserMessages();
  const locale = useLocale();
  return (
    <Panel title={t.overview.detailsTitle}>
      <dl className="grid gap-3 text-sm">
        <NameRow name={me.username} onRenamed={onRenamed} />
        <Row label={t.fields.email} value={me.email} />
        {me.created_at ? (
          <Row label={t.overview.memberSince} value={formatDate(locale, me.created_at)} />
        ) : null}
      </dl>
    </Panel>
  );
};

/**
 * The name, editable in place: Edit turns the row into a field with Save and Cancel, Escape
 * cancels, and the saved name comes back from the API so the greeting and the row agree.
 */
const NameRow: React.FC<{ name: string; onRenamed: () => void }> = ({ name, onRenamed }) => {
  const t = useUserMessages();
  const onExpired = useSessionExpired();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const editRef = useRef<HTMLButtonElement>(null);
  const inputId = useId();

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 3000);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const open = () => {
    setValue(name);
    setError(null);
    setSaved(false);
    setEditing(true);
  };

  const close = () => {
    setEditing(false);
    setError(null);
    // Back to the button that opened the field, so keyboard focus is not lost.
    window.requestAnimationFrame(() => editRef.current?.focus());
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next = value.trim();
    if (!next) {
      setError(t.overview.nameRequired);
      return;
    }
    if (next === name) {
      close();
      return;
    }
    setPending(true);
    setError(null);
    try {
      await api.updateUsername(next);
      onRenamed();
      setSaved(true);
      close();
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized) {
        onExpired();
        return;
      }
      setError(errorMessage(t, err));
    } finally {
      setPending(false);
    }
  };

  if (editing) {
    return (
      <div className="flex flex-col gap-1.5">
        <dt>
          <label htmlFor={inputId} className="text-muted-foreground">
            {t.fields.name}
          </label>
        </dt>
        <dd>
          <form onSubmit={submit} className="flex flex-col gap-2" noValidate>
            <Input
              id={inputId}
              name="name"
              autoComplete="name"
              autoFocus
              maxLength={64}
              value={value}
              aria-invalid={error ? true : undefined}
              aria-describedby={`${inputId}-hint`}
              onChange={(e) => {
                setValue(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  close();
                }
              }}
            />
            <p
              id={`${inputId}-hint`}
              className={cn('text-xs', error ? 'text-destructive' : 'text-muted-foreground')}
              aria-live="polite"
            >
              {error ?? t.overview.nameHint}
            </p>
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={pending}>
                {pending && <Loader2 className="animate-spin" />}
                {pending ? t.overview.saving : t.overview.save}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={close} disabled={pending}>
                {t.overview.cancel}
              </Button>
            </div>
          </form>
        </dd>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <dt className="text-muted-foreground">{t.fields.name}</dt>
      <dd className="flex min-w-0 items-center gap-1 sm:justify-end">
        <span className="min-w-0 break-words font-medium">{name}</span>
        {saved && (
          <span role="status" className="flex items-center text-success">
            <Check className="size-4" aria-hidden="true" />
            <span className="sr-only">{t.overview.nameSaved}</span>
          </span>
        )}
        <Button
          ref={editRef}
          type="button"
          variant="ghost"
          size="icon"
          onClick={open}
          aria-label={t.overview.editName}
          title={t.overview.editName}
          className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
        >
          <Pencil className="size-3.5" />
        </Button>
      </dd>
    </div>
  );
};

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="min-w-0 break-words font-medium sm:text-right">{value}</dd>
  </div>
);
