import { PullRequest, PushRequest } from '@qb/contracts';
import { Hono } from 'hono';
import type { AppEnv } from '../../env';
import { parseBody } from '../../lib/request';
import { services } from '../../services';
import { requireSession } from '../auth/session.middleware';
import { PULL_CACHE_CONTROL } from './pull.constants';

/** A query parameter as a number, if present; the contract decides whether it is valid. */
const numberParam = (value: string | undefined) =>
  value === undefined ? undefined : Number(value);

/** `/sync`: the ERP's outbox going up and the changes coming down. Signed in only. */
export const syncController = new Hono<AppEnv>()
  .use(requireSession)
  .post('/push', async (c) => {
    const request = await parseBody(c, PushRequest);
    return c.json(await services(c.env).push.push(c.get('user'), request));
  })
  .get('/pull', async (c) => {
    const request = PullRequest.parse({
      since: numberParam(c.req.query('since')),
      limit: numberParam(c.req.query('limit')),
      ranked: numberParam(c.req.query('ranked')),
    });
    const reply = await services(c.env).pull.pull(c.get('user'), request);
    c.header('Cache-Control', PULL_CACHE_CONTROL);
    return c.json(reply);
  });
