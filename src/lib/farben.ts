/** Liest eine Farbe aus tokens.css, damit 3D und Seite dieselbe Quelle haben. */
export const farbe = (token: string) => getComputedStyle(document.documentElement).getPropertyValue(`--${token}`).trim();
