import { useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  getCreatorInitials,
  getSealedCreator,
  getSealedYear,
} from '@/utils/attribution';

interface CopyrightBadgeProps {
  variant?: 'sidebar' | 'login-dark' | 'login-light';
  collapsed?: boolean;
}

export function CopyrightBadge({
  variant = 'sidebar',
  collapsed = false,
}: CopyrightBadgeProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLSpanElement | null>(null);

  const creator = getSealedCreator();
  const year = getSealedYear();
  const initials = getCreatorInitials();
  const expectedLabel =
    variant === 'sidebar' && collapsed ? `© ${initials}` : creator;

  useEffect(() => {
    const box = boxRef.current;
    const nameEl = nameRef.current;
    if (!box || !nameEl) return;

    let active = true;
    let restoring = false;

    const enforceIntegrity = () => {
      if (!active || restoring) return;
      restoring = true;
      try {
        if (nameEl.textContent !== expectedLabel) {
          nameEl.textContent = expectedLabel;
        }
        if (variant === 'sidebar' && collapsed) {
          const expectedTitle = `© ${year} ${creator} · All Rights Reserved`;
          if (box.getAttribute('title') !== expectedTitle) {
            box.setAttribute('title', expectedTitle);
          }
        }
        if (box.hasAttribute('hidden')) {
          box.removeAttribute('hidden');
        }
        if (
          box.style.display === 'none' ||
          box.style.visibility === 'hidden' ||
          box.style.opacity === '0'
        ) {
          box.style.removeProperty('display');
          box.style.removeProperty('visibility');
          box.style.removeProperty('opacity');
        }
      } finally {
        restoring = false;
      }
    };

    const observer = new MutationObserver(() => {
      enforceIntegrity();
    });

    observer.observe(box, {
      attributes: true,
      attributeFilter: ['style', 'hidden', 'class', 'title', 'data-brand-seal', 'data-seal-mode'],
      childList: true,
      subtree: true,
      characterData: true,
    });

    const parent = box.parentElement;
    let parentObserver: MutationObserver | null = null;
    if (parent) {
      parentObserver = new MutationObserver(() => {
        if (!active) return;
        if (!parent.contains(box)) {
          parent.appendChild(box);
          enforceIntegrity();
        }
      });
      parentObserver.observe(parent, { childList: true });
    }

    return () => {
      active = false;
      observer.disconnect();
      parentObserver?.disconnect();
    };
  }, [expectedLabel, variant, collapsed, year, creator]);

  if (variant === 'login-dark') {
    return (
      <div
        ref={boxRef}
        data-brand-seal="true"
        className="select-none flex items-center gap-2 text-xs text-white/80"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-white/90 shrink-0" />
        <span>
          © {year} Crust &amp; Crumb · Built by{' '}
          <span ref={nameRef} className="font-semibold text-white">
            {creator}
          </span>
          . All rights reserved.
        </span>
      </div>
    );
  }

  if (variant === 'login-light') {
    return (
      <div
        ref={boxRef}
        data-brand-seal="true"
        className="select-none flex items-center justify-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))]"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-[hsl(var(--primary))] shrink-0" />
        <span>
          © {year} Crust &amp; Crumb ·{' '}
          <span
            ref={nameRef}
            className="font-semibold text-[hsl(var(--foreground))]"
          >
            {creator}
          </span>
        </span>
      </div>
    );
  }

  if (collapsed) {
    return (
      <div
        ref={boxRef}
        data-brand-seal="true"
        data-seal-mode="compact"
        title={`© ${year} ${creator} · All Rights Reserved`}
        className="select-none flex items-center justify-center py-1"
      >
        <span
          ref={nameRef}
          className="text-[10px] font-semibold tracking-wider text-[hsl(var(--muted-foreground))]"
        >
          © {initials}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={boxRef}
      data-brand-seal="true"
      className="select-none rounded-lg bg-[hsl(var(--muted))]/60 px-3 py-2.5 border border-[hsl(var(--sidebar-border))]"
    >
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-medium text-[hsl(var(--muted-foreground))]">
        <ShieldCheck className="w-3 h-3 text-[hsl(var(--primary))] shrink-0" />
        <span>Crafted by</span>
      </div>
      <span
        ref={nameRef}
        className="block mt-0.5 text-xs font-semibold text-[hsl(var(--foreground))] truncate"
      >
        {creator}
      </span>
      <p className="mt-0.5 text-[10px] text-[hsl(var(--muted-foreground))]">
        © {year} · All Rights Reserved
      </p>
    </div>
  );
}
