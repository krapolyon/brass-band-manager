import { expect, test } from '@playwright/test';
import { emptyDatabase, sql } from '../support/database.ts';
import { addGig, answerOf, day, organise } from '../support/gigs.ts';
import { emptyPushes, sentPushes, subscribe } from '../support/push.ts';
import { addMember, admin, deviceOf, install, memberId } from '../support/scenario.ts';

// A comment left with an answer (1.2.0, issue #68). Rules: model/gigs.md,
// "A comment with an answer" and the "Access rights" of entry 2.

// The band: Jibé the admin, Zaza and Lulu members, Gigi who manages gigs,
// Bibi of the board. Nobody here is real.
test.beforeEach(async ({ playwright, baseURL }) => {
  emptyDatabase();
  const setup = await playwright.request.newContext({ baseURL });
  await install(setup);
  await setup.dispose();
  addMember({ nickname: 'Zaza' });
  addMember({ nickname: 'Lulu' });
  addMember({ nickname: 'Gigi', roles: ['GIG_MANAGER'] });
  addMember({ nickname: 'Bibi', roles: ['BOARD'] });
});

const email = (nickname: string) => `${nickname.toLowerCase()}@example.org`;
type Device = Awaited<ReturnType<typeof deviceOf>>;
const own = (device: Device, gigId: number, slotId: number, comment: string | null) =>
  device.put(`/api/gigs/${gigId}/slots/${slotId}/answer/comment`, { data: { comment } });
const forOther = (
  device: Device,
  gigId: number,
  slotId: number,
  nickname: string,
  comment: string | null,
) =>
  device.put(`/api/gigs/${gigId}/slots/${slotId}/answers/${memberId(nickname)}/comment`, {
    data: { comment },
  });
const saved = (slotId: number) =>
  sql(`SELECT comment FROM gigSlotAttendance WHERE gigSlotId = ${slotId}`);

test('with any answer, one line, seen by every member; changed, kept with another answer, deleted', async ({
  playwright,
}) => {
  emptyPushes();
  const zaza = await deviceOf(playwright, email('Zaza'));
  const lulu = await deviceOf(playwright, email('Lulu'));
  await subscribe(lulu, 'lulu-phone');
  for (const answer of ['YES', 'NO', 'MAYBE', 'IF_NEEDED']) {
    const { gigId, slotId } = addGig(`Plan ${answer}`);
    answerOf('Zaza', slotId, answer);
    const response = await own(zaza, gigId, slotId, `  J'arrive à 19 h\net je repars ${answer} `);
    expect(response.status(), answer).toBe(200);
    expect(saved(slotId)).toBe(`J'arrive à 19 h et je repars ${answer}`);

    const seen = await (await lulu.get(`/api/gigs/${gigId}`)).json();
    expect(seen.slots[0].answers[0]).toMatchObject({
      nickname: 'Zaza',
      comment: `J'arrive à 19 h et je repars ${answer}`,
    });

    await zaza.put(`/api/gigs/${gigId}/slots/${slotId}/answer`, { data: { answer: 'MAYBE' } });
    expect(saved(slotId)).toBe(`J'arrive à 19 h et je repars ${answer}`);
    // Emptied or null: deleted, the answer stays.
    expect((await own(zaza, gigId, slotId, answer === 'YES' ? null : '   ')).status()).toBe(200);
    expect(saved(slotId)).toBe('NULL');
    expect(sql(`SELECT answer FROM gigSlotAttendance WHERE gigSlotId = ${slotId}`)).toBe('MAYBE');
  }
  // No notification for a comment.
  expect(sentPushes()).toEqual([]);
});

test('140 characters at most; not without an answer', async ({ playwright }) => {
  const zaza = await deviceOf(playwright, email('Zaza'));
  const { gigId, slotId } = addGig('Carnaval');

  const early = await own(zaza, gigId, slotId, 'Je sais pas encore');
  expect(early.status()).toBe(409);
  expect(await early.json()).toEqual({ error: 'notAnswered' });

  answerOf('Zaza', slotId, 'YES');
  expect((await own(zaza, gigId, slotId, 'é'.repeat(140))).status()).toBe(200);
  const long = await own(zaza, gigId, slotId, 'é'.repeat(141));
  expect(long.status()).toBe(422);
  expect(await long.json()).toEqual({ error: 'invalidInput', fields: { comment: 'tooLong' } });
  expect(saved(slotId)).toBe('é'.repeat(140));
});

test('one comment per slot of a gig', async ({ playwright }) => {
  const zaza = await deviceOf(playwright, email('Zaza'));
  const { gigId, slotIds } = addGig('Festival', { slots: ['Vendredi', 'Samedi'] });
  for (const slotId of slotIds) answerOf('Zaza', slotId, 'YES');
  await own(zaza, gigId, slotIds[1] as number, 'Le soir seulement');
  expect(saved(slotIds[0] as number)).toBe('NULL');
  expect(saved(slotIds[1] as number)).toBe('Le soir seulement');
  // The slot of another gig, a slot or a gig that is not there.
  const other = addGig('Carnaval');
  expect((await own(zaza, gigId, other.slotId, 'x')).status()).toBe(404);
  expect((await own(zaza, 9999, other.slotId, 'x')).status()).toBe(404);
});

test('who may answer for a member writes, changes and deletes their comment; nobody else', async ({
  playwright,
  request,
}) => {
  const { gigId, slotId } = addGig('Carnaval');
  answerOf('Zaza', slotId, 'YES');
  const lulu = await deviceOf(playwright, email('Lulu'));
  expect((await forOther(lulu, gigId, slotId, 'Zaza', 'x')).status()).toBe(403);
  await request.delete('/api/session');
  expect((await forOther(request, gigId, slotId, 'Zaza', 'x')).status()).toBe(401);
  expect(saved(slotId)).toBe('NULL');

  for (const nickname of ['Gigi', 'Bibi']) {
    const device = await deviceOf(playwright, email(nickname));
    expect((await forOther(device, gigId, slotId, 'Zaza', nickname)).status()).toBe(200);
    expect(saved(slotId)).toBe(nickname);
  }
  const jibe = await deviceOf(playwright, admin.email, admin.password);
  expect((await forOther(jibe, gigId, slotId, 'Zaza', null)).status()).toBe(200);
  expect(saved(slotId)).toBe('NULL');
  // Without an answer of that member, there is nothing to comment.
  expect((await forOther(jibe, gigId, slotId, 'Lulu', 'x')).status()).toBe(409);

  // The member Zaza designated, for Zaza only; then an organiser.
  sql(`UPDATE member SET proxyMemberId = ${memberId('Lulu')} WHERE nickname = 'Zaza'`);
  expect((await forOther(lulu, gigId, slotId, 'Zaza', 'Par Lulu')).status()).toBe(200);
  answerOf('Gigi', slotId, 'YES');
  expect((await forOther(lulu, gigId, slotId, 'Gigi', 'x')).status()).toBe(403);
  organise(gigId, 'Lulu');
  const written = await forOther(lulu, gigId, slotId, 'Gigi', 'Par Lulu');
  expect(written.status()).toBe(200);
  // Nothing says who wrote it.
  expect(JSON.stringify((await written.json()).slots[0].answers)).not.toContain('updatedBy');
});

test('frozen with the answers: a gig past, cancelled, or not proposed yet', async ({
  playwright,
}) => {
  const gigi = await deviceOf(playwright, email('Gigi'));
  for (const gig of [
    { status: 'CONFIRMED', startsOn: day(-4) },
    { status: 'CANCELLED' },
    { status: 'DRAFT' },
  ] as const) {
    const { gigId, slotId } = addGig('Bal', gig);
    answerOf('Gigi', slotId, 'YES');
    const refused = await own(gigi, gigId, slotId, 'x');
    expect(refused.status(), gig.status).toBe(409);
    expect(await refused.json()).toEqual({ error: 'gigNotOpen' });
  }
});

test('stays with the answer of a member who left; nobody comments for them any more', async ({
  playwright,
}) => {
  const { gigId, slotId } = addGig('Carnaval');
  answerOf('Zaza', slotId, 'YES');
  const gigi = await deviceOf(playwright, email('Gigi'));
  await forOther(gigi, gigId, slotId, 'Zaza', 'Avec le camion');
  sql("UPDATE member SET status = 'LEFT' WHERE nickname = 'Zaza'");
  expect((await forOther(gigi, gigId, slotId, 'Zaza', 'x')).status()).toBe(404);
  expect(saved(slotId)).toBe('Avec le camion');
});
