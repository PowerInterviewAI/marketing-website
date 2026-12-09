import React from 'react';

import { SkipToContent } from '@/components/SkipToContent';
import { StickyDownloadBar } from '@/components/StickyDownloadBar';
import { FooterSection, Header } from '@/components/sections';

interface PageChromeProps {
  children: React.ReactNode;
  /** The footer's download band. Off in the user area, which has its own download card. */
  showFooterCta?: boolean;
  /** The phone-width sticky download bar. Off where it would cover a form or a payment. */
  showStickyBar?: boolean;
}

// Shared Header/Footer for every page except the docs, which have their own
// sidebar layout. Theme and mobile-menu state live inside Header/ThemeToggle.
//
// This used to accept and forward a `scrollToSection` callback so the header
// could scroll instead of navigate on the home page. Nav items are plain links
// now, so there is nothing to thread through and nothing here that needs the
// browser - it is a Server Component again.
export const PageChrome: React.FC<PageChromeProps> = ({
  children,
  showFooterCta = true,
  showStickyBar = true,
}) => (
  <div className="flex min-h-screen flex-col bg-background">
    <SkipToContent />
    <Header />
    <main id="main" className="flex-1 scroll-mt-20">
      {children}
    </main>
    <FooterSection showCta={showFooterCta} />
    {showStickyBar && <StickyDownloadBar />}
  </div>
);

export default PageChrome;
