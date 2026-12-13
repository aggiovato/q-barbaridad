import { describe, expect, it } from 'vitest';
import { BusinessDayCode, Id, Money, Quantity } from './primitives';
import { OrderLookup, PlaceOrder } from './store';
import { Command, PullResponse, PushRequest } from './sync';
import { photoKey, photoSrcSet, photoUrl } from './photos';
import { uuidv7, uuidv7Time } from './uuid';

const ID = '019afb3c-7d10-7a2b-9c3d-4e5f60718293';
const OTHER = '019afb3c-7d10-7a2b-9c3d-4e5f60718294';

describe('primitives', () => {
  it('take integers only: money in cents, quantities in thousandths', () => {
    expect(Money.parse(26000)).toBe(26000);
    expect(Money.safeParse(260.5).success).toBe(false);
    expect(Quantity.parse(1500)).toBe(1500);
    expect(Quantity.safeParse(0).success).toBe(false);
  });

  it('take real calendar days', () => {
    expect(BusinessDayCode.parse(20261209)).toBe(20261209);
    expect(BusinessDayCode.safeParse(20260230).success).toBe(false);
  });
});

describe('placing an order', () => {
  const order = {
    id: ID,
    customerName: ' Ana ',
    customerPhone: '51234567',
    hold: 'standard',
    fulfilment: 'pickup',
    lines: [{ productId: OTHER, qty: 2000 }],
  };

  it('accepts a pickup and trims what people type', () => {
    expect(PlaceOrder.parse(order).customerName).toBe('Ana');
  });

  it('needs an address for a delivery, a line and a Cuban mobile', () => {
    expect(PlaceOrder.safeParse({ ...order, fulfilment: 'delivery' }).success).toBe(false);
    expect(
      PlaceOrder.safeParse({ ...order, fulfilment: 'delivery', deliveryAddress: 'Calle 23' })
        .success,
    ).toBe(true);
    expect(PlaceOrder.safeParse({ ...order, lines: [] }).success).toBe(false);
    expect(PlaceOrder.safeParse({ ...order, customerPhone: '71234567' }).success).toBe(false);
  });

  it('is looked up with the link secret or the last four digits of the phone', () => {
    expect(OrderLookup.safeParse({ code: 'QB_0001AA', phoneLast4: '4567' }).success).toBe(true);
    expect(OrderLookup.safeParse({ code: 'QB_0001AA' }).success).toBe(false);
  });
});

describe('sync commands', () => {
  const sale = {
    id: ID,
    type: 'sale.register',
    at: 1_796_838_227_339,
    payload: { saleId: OTHER, lines: [{ productId: OTHER, qty: 1500, unitPrice: 26000 }] },
  };

  it('are told apart by their type', () => {
    const parsed = Command.parse(sale);
    expect(parsed.type === 'sale.register' && parsed.payload.lines[0]?.qty).toBe(1500);
  });

  it('refuse a void or a waste without a reason, and unknown types', () => {
    const voidSale = { ...sale, type: 'sale.void', payload: { saleId: OTHER, reason: '  ' } };
    expect(Command.safeParse(voidSale).success).toBe(false);
    expect(Command.safeParse({ ...sale, type: 'stock.set' }).success).toBe(false);
  });

  it('edit a product field by field, and only fields that exist', () => {
    const edit = { ...sale, type: 'product.edit' };
    const parsed = Command.parse({ ...edit, payload: { productId: OTHER, price: 28000 } });
    expect(parsed.payload).toEqual({ productId: OTHER, price: 28000 });
    expect(Command.safeParse({ ...edit, payload: { productId: OTHER } }).success).toBe(false);
    expect(Command.safeParse({ ...edit, payload: { productId: OTHER, price: -1 } }).success).toBe(
      false,
    );
  });

  it('use the domain lists: no unit, kind or event it does not know', () => {
    const create = {
      ...sale,
      type: 'product.create',
      payload: {
        productId: OTHER,
        name: 'Arroz',
        unit: 'lb',
        categoryId: null,
        sku: null,
        description: null,
        price: 26000,
        offer: { active: false, percent: null },
        online: true,
        openingStock: 0,
        cost: 20000,
      },
    };
    expect(Command.safeParse(create).success).toBe(true);
    expect(
      Command.safeParse({ ...create, payload: { ...create.payload, unit: 'oz' } }).success,
    ).toBe(false);
    const cash = { ...sale, type: 'cash.movement', payload: { movementId: OTHER, amount: 500 } };
    expect(Command.safeParse({ ...cash, payload: { ...cash.payload, kind: 'sale' } }).success).toBe(
      false,
    );
    const expire = {
      ...sale,
      type: 'order.transition',
      payload: { orderId: OTHER, event: 'expire' },
    };
    expect(Command.safeParse(expire).success).toBe(false);
  });

  it('come in batches of at most 100 from one device', () => {
    expect(PushRequest.safeParse({ deviceId: ID, commands: [sale] }).success).toBe(true);
    expect(PushRequest.safeParse({ deviceId: ID, commands: [] }).success).toBe(false);
    expect(
      PushRequest.safeParse({ deviceId: ID, commands: Array.from({ length: 101 }, () => sale) })
        .success,
    ).toBe(false);
  });
});

describe('pull', () => {
  it('carries typed rows by entity, negative stock included', () => {
    const product = {
      id: OTHER,
      name: 'Arroz',
      slug: 'arroz',
      categoryId: null,
      sku: null,
      unit: 'lb',
      description: null,
      lifecycle: 'active',
      online: true,
      price: 26000,
      offerPrice: null,
      offer: { active: false, percent: 10 },
      onHand: -1500,
      reserved: 0,
      imageUrl: null,
      artKey: 'rice',
      rev: 3,
    };
    const pulled = PullResponse.parse({
      cursor: 42,
      more: false,
      changes: { products: [product] },
    });
    expect(pulled.changes.products?.[0]?.onHand).toBe(-1500);
    expect(
      PullResponse.safeParse({
        cursor: 42,
        more: false,
        changes: { products: [{ ...product, unit: 'oz' }] },
      }).success,
    ).toBe(false);
  });
});

describe('uuidv7', () => {
  it('makes ids the contracts accept, in time order', () => {
    const first = uuidv7(1_796_838_227_339);
    const later = uuidv7(1_796_838_227_340);
    expect(Id.safeParse(first).success).toBe(true);
    expect(first < later).toBe(true);
  });
});

describe('photos', () => {
  it('address both sizes of one photo, and say when it was made', () => {
    const id = uuidv7(1_765_000_000_000);
    expect(uuidv7Time(id)).toBe(1_765_000_000_000);
    const url = photoUrl('https://api.test', photoKey('p1', id), 512);
    expect(url).toBe(`https://api.test/images/products/p1/${id}-512`);
    expect(photoSrcSet(url)).toBe(
      `https://api.test/images/products/p1/${id}-256 256w, https://api.test/images/products/p1/${id}-512 512w`,
    );
  });
});

describe('the store catalogue', () => {
  it('reads a product from an API one release behind, without the photo srcset', async () => {
    const { StoreProduct } = await import('./store');
    const older = {
      id: uuidv7(),
      slug: 'arroz',
      name: 'Arroz',
      category: null,
      unit: 'lb',
      description: null,
      price: 26000,
      listPrice: null,
      imageUrl: null,
      artKey: 'rice',
      available: true,
      left: null,
      popular: false,
    };
    expect(StoreProduct.parse(older).imageSrcSet).toBeNull();
  });
});
