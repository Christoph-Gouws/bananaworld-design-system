// Stands in for `next/link` in the render gallery only (vite.config.mjs aliases it; nothing in src/ sees this file).
// The gallery has no Next router, so a link is a plain anchor, and its "is my page loading" answer comes from the
// surface: a surface drawn waiting says pending, so the kit's own waiting ring draws exactly as it does in an app.
import { createContext, forwardRef, useContext, type AnchorHTMLAttributes, type ReactNode } from "react";

export const GalleryLinkPending = createContext(false);

export function useLinkStatus(): { pending: boolean } {
  return { pending: useContext(GalleryLinkPending) };
}

type GalleryLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string | { pathname?: string };
  prefetch?: boolean | null;
  replace?: boolean;
  scroll?: boolean;
  children?: ReactNode;
};

const GalleryLink = forwardRef<HTMLAnchorElement, GalleryLinkProps>(function GalleryLink(
  { href, prefetch: _prefetch, replace: _replace, scroll: _scroll, ...rest },
  ref,
) {
  const target = typeof href === "string" ? href : (href.pathname ?? "#");
  return <a ref={ref} href={target} onClick={(event) => event.preventDefault()} {...rest} />;
});

export default GalleryLink;
