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

/** The shop's name as titles and search results write it. */
export const SHOP_NAME = 'Q’Barbaridad';

/** How the footer and the help card name the WhatsApp line. */
export const WHATSAPP = `WhatsApp: ${SHOP.whatsapp ?? `número ${PENDING}`}`;

/**
 * Whether search engines may index the store. False while the catalog and prices are examples
 * and reservations reach nobody: a neighbour must not find a demo and take it for the shop. The
 * page says so (`<meta name="robots">`) and so does every response the Worker renders
 * (`X-Robots-Tag`). Turn it on when the catalog comes from the ERP.
 */
export const INDEXABLE = false;
