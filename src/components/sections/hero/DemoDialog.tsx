'use client';

import React, { useCallback, useState } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowRight, Play, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { docPath } from '@/config/routes';
import { useMessages } from '@/i18n/LocaleProvider';
import { LocalizedLink } from '@/i18n/LocalizedLink';
import { format } from '@/i18n/format';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/utils';

import { TUTORIALS } from './constants';

/**
 * The narrated video tutorials, recorded on the real app with a sample account. Nothing
 * downloads until the visitor opens the player. Each one plays with its sound on: the dialog
 * opens on a click, and play() runs as each video mounts, close enough to that click or to a pick
 * in the list to count as the gesture browsers ask before playing with sound. (The `autoplay`
 * attribute does not count it in a strict policy, and an effect runs before the dialog's content
 * has mounted.) A browser that still refuses leaves the poster and the controls. One finishing moves on to the next, and the
 * last one stops there.
 */
export const DemoDialog: React.FC<{ className?: string }> = ({ className }) => {
  const t = useMessages().hero.demo;
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const tutorial = TUTORIALS[index];
  const title = t.tutorials[index];
  // Stable, so it runs once per mounted video (each source is its own element, by `key`) and a
  // re-render never restarts one the visitor paused.
  const playOnMount = useCallback((video: HTMLVideoElement | null) => {
    video?.play().catch(() => undefined);
  }, []);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (next) {
      setIndex(0);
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
                {t.narration}
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label={t.close}
              className="flex size-10 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <div className="aspect-video bg-black">
            <video
              ref={playOnMount}
              key={tutorial.src}
              src={tutorial.src}
              poster={tutorial.poster}
              title={title}
              className="size-full"
              preload="metadata"
              playsInline
              controls
              onEnded={() => {
                if (index + 1 < TUTORIALS.length) setIndex(index + 1);
              }}
            />
          </div>

          <ol aria-label={t.title} className="grid grid-cols-2 gap-2 p-3 lg:grid-cols-5">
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
