import type { OrderLookup, PlaceOrder } from '@qb/contracts';
import {
  addCents,
  assertSellableQty,
  cents,
  endOfBusinessDay,
  holdUntil,
  lineAmount,
  normalizeOrderCode,
  orderCode,
  orderFees,
  qty,
  type Cents,
} from '@qb/domain';
import { randomToken, sameText } from '../../lib/crypto';
import { AppError } from '../../lib/errors';
import { FAILED_LOOKUPS_PER_IP, LOOKUP_SECRET_BYTES } from './orders.constants';
import { toOrderView, toPlacedOrder } from './orders.mappers';
import type { OrdersService, OrdersServiceDependencies } from './orders.service';
import {
  ReservationOutcome,
  type NewOrder,
  type NewOrderLine,
  type OrderRecord,
  type ProductRecord,
  type ShopSettings,
  type ShortLine,
} from './orders.types';

/** Holding all day and delivery are offered only once the shop has priced them. */
function assertOptionsOffered(request: PlaceOrder, shop: ShopSettings) {
  if (request.hold === 'full_day' && shop.fullDayFeeCents === null) {
    throw new AppError('option_unavailable', { option: 'full_day' });
  }
  if (request.fulfilment === 'delivery' && shop.deliveryFeeCents === null) {
    throw new AppError('option_unavailable', { option: 'delivery' });
  }
}

/** The quantity wanted of each product: the same product twice is one line. */
function mergeLines(request: PlaceOrder): Map<string, number> {
  const wanted = new Map<string, number>();
  for (const line of request.lines) {
    wanted.set(line.productId, (wanted.get(line.productId) ?? 0) + line.qty);
  }
  return wanted;
}

/**
 * Prices each line at the product's current price (the offer while one runs) and collects the
 * lines the shop cannot hold: a product gone from the store, or not enough of it free.
 */
function priceLines(wanted: Map<string, number>, products: ProductRecord[]) {
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines: NewOrderLine[] = [];
  const short: ShortLine[] = [];
  for (const [productId, amount] of wanted) {
    const product = byId.get(productId);
    if (!product || product.lifecycle !== 'active' || !product.online) {
      short.push({ productId, available: 0 });
      continue;
    }
    assertSellableQty(qty(amount), product.unit);
    const free = product.stockOnHandMilli - product.reservedMilli;
    if (free < amount) short.push({ productId, available: Math.max(0, free) });
    const unitPrice = cents(product.offerPriceCents ?? product.priceCents);
    lines.push({
      productId,
      name: product.name,
      qtyMilli: amount,
      unitPriceCents: unitPrice,
      amountCents: lineAmount(unitPrice, qty(amount)),
    });
  }
  return { lines, short };
}

/** Goods, fees and total, and when the hold ends. */
function priceOrder(request: PlaceOrder, lines: NewOrderLine[], shop: ShopSettings, now: number) {
  const goods = lines.reduce<Cents>((sum, line) => addCents(sum, line.amountCents), cents(0));
  const fees = orderFees(request.hold, request.fulfilment, {
    fullDay: cents(shop.fullDayFeeCents ?? 0),
    delivery: cents(shop.deliveryFeeCents ?? 0),
  });
  const total = addCents(addCents(goods, fees.hold), fees.delivery);
  // Until the shop's hours are set, «until closing» means the end of the business day.
  const expiresAt = holdUntil(now, request.hold, {
    holdMinutes: shop.orderHoldMinutes,
    closesAt: endOfBusinessDay(now, shop.timeZone),
  });
  return { goods, fees, total, expiresAt };
}

/** The secret from the link, or the phone's last four digits, must match. */
const lookupMatches = (lookup: OrderLookup, order: OrderRecord) =>
  'secret' in lookup
    ? sameText(lookup.secret, order.lookupSecret)
    : sameText(lookup.phoneLast4, order.customerPhone.slice(-4));

export function createOrdersService({
  orders,
  limiter,
  clock,
}: OrdersServiceDependencies): OrdersService {
  async function placeOrder(request: PlaceOrder) {
    // The browser makes the id, so a resent order returns the one already placed.
    const existing = await orders.findById(request.id);
    if (existing) return toPlacedOrder(existing);

    const now = clock();
    const shop = await orders.shopSettings();
    assertOptionsOffered(request, shop);

    const wanted = mergeLines(request);
    const { lines, short } = priceLines(wanted, await orders.productsByIds([...wanted.keys()]));
    // All or nothing: the customer adjusts and sends it again.
    if (short.length > 0) throw new AppError('short', { short });

    const { goods, fees, total, expiresAt } = priceOrder(request, lines, shop, now);
    const sequence = await orders.nextOrderNumber();
    const order: Required<NewOrder> = {
      id: request.id,
      code: orderCode(sequence),
      seq: sequence,
      lookupSecret: randomToken(LOOKUP_SECRET_BYTES),
      status: 'placed',
      hold: request.hold,
      fulfilment: request.fulfilment,
      customerName: request.customerName,
      customerPhone: request.customerPhone,
      deliveryAddress: request.fulfilment === 'delivery' ? (request.deliveryAddress ?? null) : null,
      note: request.note || null,
      goodsCents: goods,
      holdFeeCents: fees.hold,
      deliveryFeeCents: fees.delivery,
      totalCents: total,
      createdAt: now,
      expiresAt,
      saleId: null,
      rev: 0,
    };

    const outcome = await orders.insertWithReservation(order, lines, now);
    // Another order took the goods between the read and the write: answer with fresh figures.
    if (outcome === ReservationOutcome.Taken) return placeOrder(request);
    return toPlacedOrder(order);
  }

  return {
    placeOrder,

    async findOrderForCustomer(lookup, ip) {
      const now = clock();
      const limitKey = `lookup:${ip}`;
      await limiter.assertAllowed({ [limitKey]: FAILED_LOOKUPS_PER_IP }, now);

      const code = normalizeOrderCode(lookup.code);
      const order = code ? await orders.findByCode(code) : undefined;
      if (!order || !lookupMatches(lookup, order)) {
        await limiter.recordFailure([limitKey], now);
        throw new AppError('order_not_found');
      }
      return toOrderView(order, await orders.linesOf(order.id));
    },

    async expireDueOrders() {
      const now = clock();
      const due = await orders.dueForExpiry(now);
      for (const { id } of due) await orders.expire(id, now);
      return due.length;
    },
  };
}
