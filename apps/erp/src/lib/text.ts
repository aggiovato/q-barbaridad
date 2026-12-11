/** Text as searches compare it: accents and case ignored («Café» matches «cafe»). */
export const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
