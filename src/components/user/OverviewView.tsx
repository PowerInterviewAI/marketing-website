'use client';

import React from 'react';

import { ArrowRight, Cpu, Download, Sparkles } from 'lucide-react';

import { DownloadCta } from '@/components/DownloadCta';
import { useLatestVersion } from '@/components/sections/hero/useLatestVersion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';
import { useApi } from '@/hooks/user/useApi';
import { useLocale } from '@/i18n/LocaleProvider';
import { LocalizedLink } from '@/i18n/LocalizedLink';
import { useUserMessages } from '@/i18n/UserMessagesProvider';
import { format, pluralize } from '@/i18n/format';
import { api } from '@/lib/api/client';
import type { Credits, Me } from '@/lib/api/types';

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
          <DetailsCard me={me.data} />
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

const DetailsCard: React.FC<{ me: Me }> = ({ me }) => {
  const t = useUserMessages();
  const locale = useLocale();
  return (
    <Panel title={t.overview.detailsTitle}>
      <dl className="grid gap-3 text-sm">
        <Row label={t.fields.name} value={me.username} />
        <Row label={t.fields.email} value={me.email} />
        {me.created_at ? (
          <Row label={t.overview.memberSince} value={formatDate(locale, me.created_at)} />
        ) : null}
      </dl>
    </Panel>
  );
};

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="min-w-0 break-words font-medium sm:text-right">{value}</dd>
  </div>
);
