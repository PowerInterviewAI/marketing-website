'use client';

import React, { useRef, useState } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowRight, Play, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { docPath } from '@/config/routes';
import { useLocale, useMessages } from '@/i18n/LocaleProvider';
import { LocalizedLink } from '@/i18n/LocalizedLink';
import { format } from '@/i18n/format';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/utils';

import { TUTORIALS } from './constants';

/**
 * One tutorial: its poster and a play button, and nothing else until the visitor presses it. The
 * `<video>` has no source until then, so opening the dialog or picking another tutorial downloads
 * only a poster and never starts sound on its own. Playback starts inside the click, which is
 * the gesture browsers ask for before playing with sound. Keyed by source, so a pick resets it.
 */
const TutorialPlayer: React.FC<{ src: string; poster: string; title: string; play: string }> = ({
  src,
  poster,
  title,
  play,
}) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const start = () => {
    const video = ref.current;
    if (!video) return;
    setStarted(true);
    video.src = src;
    void video.play().catch(() => undefined);
    track('tutorial_play', { placement: 'hero', clip: src });
  };

  return (
    <div className="relative aspect-video bg-black">
      <video
        ref={ref}
        poster={poster}
        title={title}
        className="size-full"
        preload="none"
        playsInline
        controls={started}
      />
      {!started && (
        <button
          type="button"
          onClick={start}
          aria-label={`${play}: ${title}`}
          className="group absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-elevation-3 ring-4 ring-white/15 transition-transform group-hover:scale-105">
            <Play className="size-7 translate-x-0.5 fill-current" aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
};

/**
 * The narrated video tutorials, recorded on the real app with a sample account, with a numbered
 * picker and a link to the tutorials page. Nothing plays until the visitor presses play: not on
 * opening, not on picking another, and not when one ends. It opens on the first tutorial, or on
 * the one narrated in the page's language when there is one (the live interview in Spanish and
 * Japanese), since that is the one a reader of that page can follow by ear.
 */
export const DemoDialog: React.FC<{ className?: string }> = ({ className }) => {
  const t = useMessages().hero.demo;
  const locale = useLocale();
  const first = Math.max(
    0,
    TUTORIALS.findIndex((item) => item.lang === locale)
  );
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const tutorial = TUTORIALS[index];
  const title = t.tutorials[index];
  const narration = tutorial.lang === 'en' ? t.narration : t.narrationIn[tutorial.lang];

  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (next) {
      setIndex(first);
      track('demo_open', { placement: 'hero' });
    }
  };

  const choose = (next: number) => {
    setIndex(next);
    track('demo_select', { clip: TUTORIALS[next].id });
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={changeOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button variant="subtle" size="xl" className={className}>
          <Play />
          {t.watch}
        </Button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 max-h-[94dvh] w-[min(96vw,1120px,calc((94dvh-290px)*16/9))] min-w-[min(96vw,340px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border-strong bg-card shadow-elevation-3 focus:outline-none">
          <div className="flex items-start justify-between gap-4 p-4">
            <div className="min-w-0">
              <DialogPrimitive.Title className="text-lg font-semibold">
                {title}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-0.5 text-sm text-muted-foreground">
                {format(t.counter, { n: index + 1, total: TUTORIALS.length })}
                {' · '}
                {narration}
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label={t.close}
              className="flex size-10 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <TutorialPlayer
            key={tutorial.src}
            src={tutorial.src}
            poster={tutorial.poster}
            title={title}
            play={t.play}
          />

          <ol
            aria-label={t.title}
            className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-6"
          >
            {TUTORIALS.map((item, itemIndex) => (
              <li key={item.id} className="min-w-0">
                <button
                  type="button"
                  aria-current={itemIndex === index ? 'true' : undefined}
                  onClick={() => choose(itemIndex)}
                  className={cn(
                    'flex size-full min-h-10 items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm',
                    itemIndex === index
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-border-strong hover:bg-accent'
                  )}
                >
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {itemIndex + 1}.
                  </span>
                  <span className="min-w-0">{t.tutorials[itemIndex]}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="flex justify-end px-4 pb-4">
            <LocalizedLink
              href={docPath('video-tutorials')}
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t.all}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            </LocalizedLink>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default DemoDialog;
