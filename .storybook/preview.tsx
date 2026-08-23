import type { Preview } from '@storybook/nextjs-vite';
import '../src/app/globals.css';
import './fonts.css';

// Storybook renders each component outside Next's own render path entirely
// — it never goes through app/layout.tsx, so nothing here is inherited for
// free. Two things layout.tsx normally provides had to be replicated:
// tokens.css (imported above, via globals.css, exactly the same import
// chain layout.tsx itself uses) and the data-style/data-theme attributes
// every component's CSS actually keys off (applied below, via a decorator,
// instead of the real app's own localStorage-read init script).
const preview: Preview = {
  // Applies to every story globally — generates a Docs page (with "Show
  // code" under each embedded story) for every component automatically,
  // rather than needing tags: ['autodocs'] added to each of the 17 story
  // files individually.
  tags: ['autodocs'],
  parameters: {
    // Forces Overview to sort first regardless of alphabetical order — it's
    // an ungrouped, top-level title specifically so it reads as the landing
    // page, not a component group. Everything else falls back to the
    // default (alphabetical) order.
    options: {
      storySort: {
        order: ['Overview', '*'],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
  },

  // Two independent toolbar controls, not one six-item dropdown — matches
  // how the real app's own Settings panel treats style and theme as
  // separately, freely combinable choices, not six fixed presets.
  globalTypes: {
    style: {
      description: 'ClaimsDock visual style',
      toolbar: {
        title: 'Style',
        icon: 'paintbrush',
        items: [
          { value: 'ledger', title: 'Ledger' },
          { value: 'clinical', title: 'Clinical' },
          { value: 'field', title: 'Field' },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: 'ClaimsDock color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    style: 'ledger',
    theme: 'light',
  },

  decorators: [
    (Story, context) => {
      const { style, theme } = context.globals;
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-style', style ?? 'ledger');
        document.documentElement.setAttribute('data-theme', theme ?? 'light');
      }
      return <Story />;
    },
  ],
};

export default preview;
