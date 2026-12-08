import "@mp-lb/fssstack-testing/setup/react";

// jsdom has no matchMedia; the Shad loaders read prefers-reduced-motion.
window.matchMedia = (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }) satisfies MediaQueryList;
