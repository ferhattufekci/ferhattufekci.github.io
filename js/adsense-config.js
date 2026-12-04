(function (root, factory) {
  'use strict';
  var config = factory();
  if (typeof module === 'object' && module.exports) module.exports = config;
  else root.PortfolioAdConfig = config;
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';
  var publisher = 'ca-pub-1316559702402555';
  var nativeMinimum = 250;
  return {
    publisher: publisher,
    proximity: 200,
    documentBudget: 4,
    pageBudgets: { blog: 1, projects: 3 },
    blog: {
      enabled: true,
      unit: { client: publisher, slot: '6547040162', format: 'fluid', layoutKey: '-gw-3+1f-3d+2z' },
      minimumWidth: nativeMinimum, minimumCards: 6, descriptions: '#blog-grid .blog-article-excerpt'
    },
    projects: {
      enabled: true,
      unit: { client: publisher, slot: '1912820269', format: 'autorelaxed' },
      // Product width floor for Multiplex; the native format's Google minimum is separate.
      minimumWidth: 250, minimumCards: 6, descriptions: '#proj-grid .proj-desc',
      originalDescription: '#proj-grid [data-original-repo] .proj-desc'
    },
    starred: {
      // Bookmarks have upstream summaries but no publisher-authored commentary.
      enabled: false,
      unit: { client: publisher, slot: '4564169804', format: 'fluid', layoutKey: '-ef+6k-30-ac+ty' },
      everyNewCards: 40, maxPlacements: 2, minCardsEachSide: 6, minimumWidth: nativeMinimum
    }
  };
});
