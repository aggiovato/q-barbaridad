import { PhotoReply, PullResponse, uuidv7 } from '@qb/contracts';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../app';
import { RICE, seedProducts } from '../../test/fixtures';
import { startApi, type Api } from '../../test/harness';
import { signIn } from '../../test/sessions';

let api: Api;
beforeAll(async () => {
  api = await startApi();
});
afterAll(() => api.stop());
beforeEach(async () => {
  await api.reset();
  await seedProducts(api);
});

/** A file that starts as a WebP does («RIFF····WEBP»), padded to a size. */
const webp = (bytes = 64) => {
  const data = new Uint8Array(bytes);
  data.set(new TextEncoder().encode('RIFF\0\0\0\0WEBP'));
  return new File([data], 'photo.webp', { type: 'image/webp' });
};

const form = (small: File = webp(), large: File = webp(128)) => {
  const body = new FormData();
  body.set('256', small);
  body.set('512', large);
  return body;
};

/** A photo id made at `at`, so the order of two changes is the order of their times. */
const photoAt = (at: number) => uuidv7(at);

async function upload(headers: Record<string, string>, photoId: string, body = form()) {
  return app.request(
    `/photos/products/${RICE}/${photoId}`,
    { method: 'PUT', body, headers },
    api.env,
  );
}

async function remove(headers: Record<string, string>, removalId: string) {
  return app.request(
    `/photos/products/${RICE}/${removalId}`,
    { method: 'DELETE', headers },
    api.env,
  );
}

const imageKey = async () =>
  (
    await api.db.prepare('SELECT image_key AS k FROM products WHERE id = ?').bind(RICE).first<{
      k: string | null;
    }>()
  )?.k;

const stored = async (key: string) => (await api.env.IMAGES.get(key)) !== null;

describe('product photos', () => {
  it('stores both sizes, points the product at them and serves them for a year', async () => {
    const owner = await signIn(api, 'owner');
    const id = photoAt(1_000);
    const response = await upload(owner, id);
    expect(response.status).toBe(200);
    const reply = PhotoReply.parse(await response.json());
    expect(reply).toEqual({
      applied: true,
      imageUrl: `https://api.test/images/products/${RICE}/${id}-512`,
    });
    expect(await imageKey()).toBe(`products/${RICE}/${id}`);

    const image = await api.call(`/images/products/${RICE}/${id}-256`);
    expect(image.status).toBe(200);
    expect(image.headers.get('Content-Type')).toBe('image/webp');
    expect(image.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(image.headers.get('Cross-Origin-Resource-Policy')).toBe('cross-origin');
    expect(image.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect((await image.arrayBuffer()).byteLength).toBe(64);
    const again = await api.call(`/images/products/${RICE}/${id}-256`, {
      headers: { 'If-None-Match': image.headers.get('ETag') ?? '' },
    });
    expect(again.status).toBe(304);
  });

  it('reaches devices on their next pull', async () => {
    const owner = await signIn(api, 'owner');
    const id = photoAt(1_000);
    await upload(owner, id);
    const pull = PullResponse.parse(
      await (await api.call('/sync/pull?since=0', { headers: owner })).json(),
    );
    expect(pull.changes.products?.find(({ id: product }) => product === RICE)?.imageUrl).toBe(
      `https://api.test/images/products/${RICE}/${id}-512`,
    );
  });

  it('keeps the latest change whatever order they arrive in, and drops what lost', async () => {
    const owner = await signIn(api, 'owner');
    const [older, newer] = [photoAt(1_000), photoAt(2_000)];
    await upload(owner, newer);
    const late = PhotoReply.parse(await (await upload(owner, older)).json());
    expect(late.applied).toBe(false);
    expect(await imageKey()).toBe(`products/${RICE}/${newer}`);
    expect(await stored(`products/${RICE}/${older}-512`)).toBe(false);

    // Sent again: nothing changes.
    expect(PhotoReply.parse(await (await upload(owner, newer)).json()).applied).toBe(false);
    expect(await stored(`products/${RICE}/${newer}-512`)).toBe(true);
  });

  it('takes a photo away, deleting it, unless a later one is there', async () => {
    const owner = await signIn(api, 'owner');
    const photo = photoAt(2_000);
    await upload(owner, photo);
    expect(PhotoReply.parse(await (await remove(owner, photoAt(1_000))).json()).applied).toBe(
      false,
    );
    expect(await imageKey()).toBe(`products/${RICE}/${photo}`);

    const reply = PhotoReply.parse(await (await remove(owner, photoAt(3_000))).json());
    expect(reply).toEqual({ applied: true, imageUrl: null });
    expect(await imageKey()).toBeNull();
    expect(await stored(`products/${RICE}/${photo}-256`)).toBe(false);
    // A photo taken before the removal, arriving after it, does not come back.
    expect(PhotoReply.parse(await (await upload(owner, photoAt(2_500))).json()).applied).toBe(
      false,
    );
  });

  it('lets only the owner change a photo', async () => {
    const staff = await signIn(api, 'staff');
    const response = await upload(staff, photoAt(1_000));
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ code: 'forbidden' });
  });

  it('refuses what is not two photos within their limits', async () => {
    const owner = await signIn(api, 'owner');
    const fake = new File([new Uint8Array(64)], 'x.webp', { type: 'image/webp' });
    const huge = webp(300_000);
    const gif = new File([new Uint8Array(64)], 'x.gif', { type: 'image/gif' });
    for (const body of [form(fake), form(webp(), huge), form(gif)]) {
      const response = await upload(owner, photoAt(1_000), body);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ code: 'invalid_photo' });
    }
    expect(await imageKey()).toBeNull();
  });

  it('answers 404 for a product or an image that does not exist', async () => {
    const owner = await signIn(api, 'owner');
    const response = await app.request(
      `/photos/products/${uuidv7()}/${uuidv7()}`,
      { method: 'PUT', body: form(), headers: owner },
      api.env,
    );
    expect(response.status).toBe(404);
    expect((await api.call(`/images/products/${RICE}/nothing-256`)).status).toBe(404);
  });
});
