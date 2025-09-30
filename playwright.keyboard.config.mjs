import { defineConfig } from '@playwright/test';
import base from './playwright.config.mjs';

export default defineConfig({
  ...base,
  testMatch: ['**/sync-status.spec.mjs', '**/resume-expertise.spec.mjs', '**/keyboard-accessibility.spec.mjs', '**/blog-sharing-keyboard.spec.mjs', '**/blog-sharing-cache.spec.mjs', '**/adsense.spec.mjs', '**/starred-ads.spec.mjs', '**/build-version.spec.mjs'],
  outputDir: 'work/qa/keyboard-results',
  reporter: [['line'], ['json', { outputFile: 'work/qa/keyboard-results.json' }]],
  projects: [...['firefox', 'webkit'].flatMap(browserName => [1440, 390].flatMap(width => ['light', 'dark'].map(colorScheme => ({
    name: `${browserName}-${width}-${colorScheme}`,
    use: { browserName, viewport: { width, height: 900 }, colorScheme,
      isMobile: browserName === 'webkit' && width < 992, hasTouch: browserName === 'webkit' && width < 992 }
  })))), ...['light', 'dark'].map(colorScheme => ({
    name: `webkit-iphone-430-${colorScheme}`,
    testMatch: '**/blog-sharing-cache.spec.mjs',
    use: { browserName: 'webkit', viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, colorScheme }
  }))]
});
