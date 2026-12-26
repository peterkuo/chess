'use strict';

// Per-app identity for Chess (lightweight pure-JS MIT edition).
// chess-master overrides this file without modifying shared app.js.
const ChessConfig = {
  id: 'chess',
  publicUrl: 'https://peterkuo.github.io/chess/',
  shortUrlLabel: 'peterkuo.github.io/chess',
  downloadPrefix: 'chess',
  levels: [1, 2, 3, 4, 5, 6],
  defaultLevel: 2
};
