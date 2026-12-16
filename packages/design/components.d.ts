import type { ReactElement, ReactNode } from 'react';

export function SiteFont(): ReactElement;
export function SiteFrame(props: {
  profile: {
    name: string;
    links: { email: string; github: string; linkedin: string };
  };
  path: string;
  craftScript?: string;
  children: ReactNode;
}): ReactElement;
export function TickToc(props: {
  items: { id: string; label: string }[];
}): ReactElement | null;
export function PostRow(props: {
  post: {
    slug: string;
    title: string;
    description: string;
    url: string;
    date: string;
  };
  compact?: boolean;
}): ReactElement;
