'use client';

import { useEffect, useState } from 'react';
import { TickToc } from '@site/design';
import { mount } from '@site/design/motion';

type Item = { id: string; label: string };

export default function Motion() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    const headings = document.querySelectorAll('main h1, .post-body h2');
    if (headings.length < 2) return;
    setItems(
      Array.from(headings, (heading, index) => {
        heading.id ||= 'section-' + index;
        return { id: heading.id, label: heading.textContent || '' };
      })
    );
  }, []);

  useEffect(() => {
    mount();
  }, [items]);

  return <TickToc items={items} />;
}
