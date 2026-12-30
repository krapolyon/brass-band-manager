import { expect, test } from '@playwright/test';
import { emptyDatabase, sql } from '../support/database.ts';
import { addGig, addSetlist, addSong, answerOf, day, organise } from '../support/gigs.ts';
import { emptyPushes, sentPushes, subscribe } from '../support/push.ts';
import { addMember, admin, deviceOf, install, memberId } from '../support/scenario.ts';

// A guest, who comes now and then (1.2.0, issue #90). Rules:
// model/members.md, "Life cycle", "A guest" and "Invited as a guest";
// model/gigs.md, entry 2; model/songs.md, "A guest sets none".

// The band: Jibé the admin, Momo who manages members, Zaza a member, Gus a
// guest. Nobody here is real.
test.beforeEach(async ({ playwright, baseURL }) => {
  emptyDatabase();
  const setup = await playwright.request.newContext({ baseURL });
  await install(setup);
  await setup.dispose();
  addMember({ nickname: 'Momo', roles: ['MEMBER_MANAGER'] });
  addMember({ nickname: 'Zaza' });
  addMember({ nickname: 'Gus', status: 'GUEST' });
});

const email = (nickname: string) => `${nickname.toLowerCase()}@example.org`;
type Device = Awaited<ReturnType<typeof deviceOf>>;
const setStatus = (device: Device, nickname: string, status: string) =>
  device.put(`/api/members/${memberId(nickname)}/status`, { data: { status } });
const statusOf = (nickname: string) =>
  sql(`SELECT status, isGuestOnArrival FROM member WHERE nickname = '${nickname}'`);
const instrument = () => Number(sql("SELECT id FROM instrument WHERE name = 'Souba'"));

test.describe('what a guest may do', () => {
  test('sees the songs, the gigs and the directory, contact details included, and answers', async ({
    playwright,
  }) => {
    sql("UPDATE member SET mobilePhone = '+33612345678' WHERE nickname = 'Zaza'");
    const song = addSong('Toxic');
    const { gigId, slotId } = addGig('Carnaval');
    const gus = await deviceOf(playwright, email('Gus'));

    const members = await (await gus.get('/api/members')).json();
    expect(members.map((one: { nickname: string }) => one.nickname)).toEqual([
      'Gus',
      'Jibé',
      'Momo',
      'Zaza',
    ]);
    expect(members[3].mobilePhone).toBe('+33612345678');
    // Who someone arrives as is a matter of the invitation: not theirs to see.
    expect(members[0]).not.toHaveProperty('isGuestOnArrival');
    expect((await gus.get(`/api/songs/${song}`)).status()).toBe(200);
    expect((await (await gus.get('/api/gigs')).json())[0].name).toBe('Carnaval');

    const answered = await gus.put(`/api/gigs/${gigId}/slots/${slotId}/answer`, {
      data: { answer: 'YES' },
    });
    expect(answered.status()).toBe(200);
    expect((await answered.json()).slots[0]).toMatchObject({
      ownAnswer: 'YES',
      answers: [{ nickname: 'Gus', isCurrentMember: true }],
    });
  });

  test('is designated to answer for a member, and designates one', async ({ playwright }) => {
    const { gigId, slotId } = addGig('Carnaval');
    const zaza = await deviceOf(playwright, email('Zaza'));
    const gus = await deviceOf(playwright, email('Gus'));
    const set = (device: Device, nickname: string) =>
      device.put('/api/me/proxy', { data: { proxyMemberId: memberId(nickname) } });
    expect((await set(zaza, 'Gus')).status()).toBe(200);
    expect((await set(gus, 'Zaza')).status()).toBe(200);

    const noted = await gus.put(`/api/gigs/${gigId}/slots/${slotId}/answers/${memberId('Zaza')}`, {
      data: { answer: 'NO' },
    });
    expect(noted.status()).toBe(200);
  });

  test('counts for playability once they answered; never reminded', async ({ playwright }) => {
    emptyPushes();
    const gus = await deviceOf(playwright, email('Gus'));
    const zaza = await deviceOf(playwright, email('Zaza'));
    await subscribe(gus, 'gus-phone');
    await subscribe(zaza, 'zaza-phone');
    // Jibé plays the saxophone, the others the trumpet: Jibé and one trumpet are enough.
    const { gigId, slotId } = addGig('Carnaval');
    answerOf('Jibé', slotId, 'YES');
    const jibe = await deviceOf(playwright, admin.email, admin.password);
    expect((await (await jibe.get(`/api/gigs/${gigId}`)).json()).isPlayable).toBe(false);

    expect((await jibe.post(`/api/gigs/${gigId}/reminder`)).status()).toBe(200);
    expect(sentPushes().map((push) => push.endpoint.split('/').pop())).toEqual(['zaza-phone']);

    answerOf('Gus', slotId, 'YES');
    expect((await (await jibe.get(`/api/gigs/${gigId}`)).json()).isPlayable).toBe(true);
  });
});

test.describe('what a guest may not do', () => {
  test('rates no song: 403, and nothing is written', async ({ playwright }) => {
    const song = addSong('Toxic');
    const gus = await deviceOf(playwright, email('Gus'));

    const refused = await gus.put(`/api/songs/${song}/levels`, {
      data: { masteryLevel: 4, enjoymentLevel: 5 },
    });

    expect(refused.status()).toBe(403);
    expect(await refused.json()).toEqual({ error: 'forbidden' });
    expect(sql('SELECT COUNT(*) FROM memberSong')).toBe('0');
    // They still see the averages of the band.
    sql(
      `INSERT INTO memberSong (memberId, songId, masteryLevel, ratedOn) VALUES (${memberId('Zaza')}, ${song}, 4, '${day(-1)}')`,
    );
    expect(await (await gus.get(`/api/songs/${song}`)).json()).toMatchObject({
      mastery: { average: 4, count: 1 },
    });
  });

  test('holds no permission: everything a plain member is refused is refused to them', async ({
    playwright,
  }) => {
    const song = addSong('Toxic');
    const draft = addGig('Brouillon', { status: 'DRAFT' });
    const { gigId, slotId } = addGig('Carnaval', { status: 'CONFIRMED' });
    const setlist = addSetlist(gigId, slotId, [song]);
    const gus = await deviceOf(playwright, email('Gus'));
    const zaza = memberId('Zaza');

    expect((await gus.get(`/api/gigs/${draft.gigId}`)).status()).toBe(404);
    const refused: [string, 'get' | 'post' | 'put' | 'delete', string, object?][] = [
      ['overview', 'get', '/api/gigs/overview'],
      ['create a gig', 'post', '/api/gigs', { name: 'Bal', startsOn: day(9) }],
      ['cancel a gig', 'put', `/api/gigs/${gigId}/status`, { status: 'CANCELLED' }],
      ['remind', 'post', `/api/gigs/${gigId}/reminder`],
      ['answer for', 'put', `/api/gigs/${gigId}/slots/${slotId}/answers/${zaza}`, { answer: 'NO' }],
      [
        'comment for',
        'put',
        `/api/gigs/${gigId}/slots/${slotId}/answers/${zaza}/comment`,
        { comment: 'x' },
      ],
      ['write a setlist', 'post', `/api/gigs/${gigId}/setlists`, { songIds: [song] }],
      ['delete a setlist', 'delete', `/api/setlists/${setlist}`],
      ['create a song', 'post', '/api/songs', { name: 'Crazy' }],
      ['delete a song', 'delete', `/api/songs/${song}`],
      ['change a status', 'put', `/api/members/${memberId('Gus')}/status`, { status: 'ACTIVE' }],
      ['take a role', 'put', `/api/members/${memberId('Gus')}/roles`, { roles: ['ADMIN'] }],
      ['invite', 'post', '/api/members', {}],
      ['export', 'post', '/api/transfer/export', {}],
    ];
    for (const [what, method, address, data] of refused) {
      expect((await gus[method](address, data ? { data } : undefined)).status(), what).toBe(403);
    }
    expect(statusOf('Gus')).toBe('GUEST\t0');
  });

  test('a guest who holds a role does what the role grants', async ({ playwright }) => {
    sql(`INSERT INTO memberRole (memberId, role) VALUES (${memberId('Gus')}, 'BOARD')`);
    const gus = await deviceOf(playwright, email('Gus'));
    expect((await gus.get('/api/gigs/overview')).status()).toBe(200);
    // Still no song rated.
    const song = addSong('Toxic');
    const levels = { masteryLevel: 3, enjoymentLevel: null };
    expect((await gus.put(`/api/songs/${song}/levels`, { data: levels })).status()).toBe(403);
  });
});

test.describe('becoming a guest, and no longer being one', () => {
  test('the levels go; the roles, the session, the contact details and the gigs stay', async ({
    playwright,
  }) => {
    const zazaId = memberId('Zaza');
    sql(`UPDATE member SET mobilePhone = '+33612345678' WHERE id = ${zazaId}`);
    const [song, other] = [addSong('Toxic'), addSong('Valerie')];
    for (const [who, what] of [
      ['Zaza', song],
      ['Zaza', other],
      ['Momo', song],
    ] as const) {
      sql(
        `INSERT INTO memberSong (memberId, songId, masteryLevel, ratedOn) VALUES (${memberId(who)}, ${what}, 4, '${day(-1)}')`,
      );
    }
    const { gigId } = addGig('Carnaval');
    organise(gigId, 'Zaza');
    const zaza = await deviceOf(playwright, email('Zaza'));
    const momo = await deviceOf(playwright, email('Momo'));

    const guest = await setStatus(momo, 'Zaza', 'GUEST');

    expect(guest.status()).toBe(200);
    expect(await guest.json()).toMatchObject({ status: 'GUEST', mobilePhone: '+33612345678' });
    expect((await (await zaza.get('/api/me')).json()).status).toBe('GUEST');
    expect(sql('SELECT memberId FROM memberSong')).toBe(String(memberId('Momo')));
    expect(sql('SELECT COUNT(*) FROM gigOrganizer')).toBe('1');

    // Back to a member: without levels, and asked again.
    expect((await setStatus(momo, 'Zaza', 'ACTIVE')).status()).toBe(200);
    const levels = { masteryLevel: 5, enjoymentLevel: null };
    expect((await zaza.put(`/api/songs/${song}/levels`, { data: levels })).status()).toBe(200);
  });

  test('every move of the life cycle from and to a guest', async ({ playwright }) => {
    addMember({ nickname: 'Titi', status: 'INVITED' });
    addMember({ nickname: 'Lolo', status: 'LEFT' });
    const momo = await deviceOf(playwright, email('Momo'));
    for (const next of ['POWER_MEMBER', 'GUEST', 'ACTIVE', 'GUEST', 'LEFT']) {
      expect((await setStatus(momo, 'Gus', next)).status(), next).toBe(200);
    }
    for (const nickname of ['Titi', 'Lolo', 'Gus']) {
      const refused = await setStatus(momo, nickname, 'GUEST');
      expect(refused.status(), nickname).toBe(409);
      expect(await refused.json()).toEqual({ error: 'invalidTransition' });
    }
    // A member who does not manage members makes nobody a guest.
    const zaza = await deviceOf(playwright, email('Zaza'));
    expect((await setStatus(zaza, 'Momo', 'GUEST')).status()).toBe(403);
  });
});

test.describe('invited as a guest', () => {
  const record = (changes: object = {}) => ({
    nickname: 'Kiki',
    firstName: 'Christine',
    lastName: 'Dupré',
    email: 'kiki@example.org',
    instrumentId: instrument(),
    ...changes,
  });
  const arrive = (request: Device, token: string, member?: object) =>
    request.post('/api/passwordLink/use', {
      data: { token, password: 'helicon-en-fa-diese-9', ...(member ? { member } : {}) },
    });

  test('the invitation gives the status of a guest, once', async ({ playwright, request }) => {
    const momo = await deviceOf(playwright, email('Momo'));
    const created = await momo.post('/api/members', { data: record({ isGuestOnArrival: true }) });
    expect(created.status()).toBe(201);
    const kiki = await created.json();
    expect(kiki).toMatchObject({ status: 'INVITED', isGuestOnArrival: true });

    const arrived = await arrive(request, kiki.passwordLinkToken);

    expect(arrived.status()).toBe(200);
    expect((await arrived.json()).status).toBe('GUEST');
    expect(statusOf('Kiki')).toBe('GUEST\t0');
  });

  test('a member is invited as a member unless told otherwise, and it can be changed while they are invited', async ({
    playwright,
    request,
  }) => {
    const momo = await deviceOf(playwright, email('Momo'));
    const kiki = await (await momo.post('/api/members', { data: record() })).json();
    expect(kiki.isGuestOnArrival).toBe(false);
    const save = (changes: object) =>
      momo.put(`/api/members/${kiki.id}`, { data: record(changes) });

    expect((await (await save({ isGuestOnArrival: true })).json()).isGuestOnArrival).toBe(true);
    // Left out, it stays; said false, it goes back.
    expect((await (await save({})).json()).isGuestOnArrival).toBe(true);
    expect((await (await save({ isGuestOnArrival: false })).json()).isGuestOnArrival).toBe(false);
    expect((await (await arrive(request, kiki.passwordLinkToken)).json()).status).toBe('ACTIVE');
    // Once they are here, the record no longer carries it.
    await save({ isGuestOnArrival: true });
    expect(statusOf('Kiki')).toBe('ACTIVE\t0');
  });

  test('the invited member does not choose it themself', async ({ playwright, request }) => {
    const momo = await deviceOf(playwright, email('Momo'));
    const invite = async (changes: object) =>
      (await (await momo.post('/api/members', { data: record(changes) })).json())
        .passwordLinkToken as string;

    const token = await invite({ isGuestOnArrival: true });
    const arrived = await arrive(request, token, record({ isGuestOnArrival: false }));
    expect((await arrived.json()).status).toBe('GUEST');
  });

  test('a password forgotten by a guest leaves them a guest', async ({ playwright, request }) => {
    const momo = await deviceOf(playwright, email('Momo'));
    const link = await (await momo.post(`/api/members/${memberId('Gus')}/passwordLink`)).json();
    expect((await (await arrive(request, link.passwordLinkToken)).json()).status).toBe('GUEST');
  });

  test('a guest who is the last admin cannot leave', async ({ playwright }) => {
    sql("UPDATE member SET status = 'GUEST' WHERE nickname = 'Jibé'");
    const jibe = await deviceOf(playwright, admin.email, admin.password);
    const refused = await setStatus(jibe, 'Jibé', 'LEFT');
    expect(refused.status()).toBe(409);
    expect(await refused.json()).toEqual({ error: 'lastAdmin' });
  });
});
