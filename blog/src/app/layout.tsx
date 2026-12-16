import '@site/design/site.css';
import { SiteFont, SiteFrame } from '@site/design';
import type { Metadata } from 'next';
import { profile } from '../../../portfolio/content/profile.mjs';
import Motion from './Motion';

export const metadata: Metadata = {
  title: "dongcheolpark's blog",
  description: '박동철의 기술 블로그',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        <SiteFont />
      </head>
      <body>
        <SiteFrame profile={profile} path="/blog/">
          {children}
        </SiteFrame>
        <Motion />
      </body>
    </html>
  );
}
