// The theme chosen in «Más» (system when unset), applied before the first paint so the app never
// flashes the other one. Kept as a file, not inline, so the Content-Security-Policy allows only
// the app's own scripts (public/_headers).
try {
  var t = localStorage.getItem('qb-theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch {
  // Storage blocked (private mode): the system theme applies.
}
