/**
 * Facts about the shop that the owner has yet to supply. While one is null, pages show it as
 * «por confirmar» (never an invented value) and hide anything that would need it to work.
 */
export const SHOP: { address: string | null; hours: string | null; whatsapp: string | null } = {
  address: null,
  hours: null,
  whatsapp: null,
};

export const PENDING = 'por confirmar';
