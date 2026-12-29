import { expect, test } from '@playwright/test';
import { emptyDatabase } from '../support/database.ts';
import { addGig, answerOf, day, organise } from '../support/gigs.ts';
import { addMember, admin, deviceOf, install, memberId } from '../support/scenario.ts';

// The board of the band (role BOARD) and the overview of the gigs to come
// (1.2.0, issue #91). Rules: model/members.md, "The board" and "Roles and
// permissions"; model/gigs.md, "The overview".

// The band: Jibé the admin (saxophone), Bibi of the board, Gigi who manages
// gigs, Zaza a member, Popo a power member, Gus a guest. Nobody here is real.
test.beforeEach(async ({ playwright, baseURL }) => {
  emptyDatabase();
  const setup = await playwright.request.newContext({ baseURL });
  await install(setup);
  await setup.dispose();
  addMember({ nickname: 'Bibi', roles: ['BOARD'] });
  addMember({ nickname: 'Gigi', roles: ['GIG_MANAGER'] });
  addMember({ nickname: 'Zaza' });
  addMember({ nickname: 'Popo', status: 'POWER_MEMBER' });
  addMember({ nickname: 'Gus', status: 'GUEST' });
});

const email = (nickname: string) => `${nickname.toLowerCase()}@example.org`;

test.describe('the board', () => {
  test('manages every gig: sees the drafts, creates, edits, confirms, reminds, notes answers, deletes a draft', async ({
    playwright,
  }) => {
    const bibi = await deviceOf(playwright, email('Bibi'));
    const created = await bibi.post('/api/gigs', { data: { name: 'Bal', startsOn: day(9) } });
    expect(created.status()).toBe(201);
    const gig = await created.json();
    expect(gig).toMatchObject({ status: 'DRAFT', canEdit: true });
    const at = `/api/gigs/${gig.id}`;
    const slotId = gig.slots[0].id;

    const edited = await bibi.put(at, { data: { name: 'Grand bal', startsOn: day(9) } });
    expect(edited.status()).toBe(200);
    const named = await bibi.put(`${at}/slots/${slotId}`, { data: { name: 'Vendredi' } });
    expect(named.status()).toBe(200);
    expect((await bibi.post(`${at}/slots`, { data: { name: 'Samedi' } })).status()).toBe(201);
    expect((await bibi.put(`${at}/status`, { data: { status: 'PROPOSED' } })).status()).toBe(200);
    expect((await bibi.post(`${at}/reminder`)).status()).toBe(200);
    const noted = await bibi.put(`${at}/slots/${slotId}/answers/${memberId('Zaza')}`, {
      data: { answer: 'YES' },
    });
    expect(noted.status()).toBe(200);
    expect((await bibi.put(`${at}/status`, { data: { status: 'CONFIRMED' } })).status()).toBe(200);
    const draft = addGig('Brouillon', { status: 'DRAFT' });
    expect((await bibi.get(`/api/gigs/${draft.gigId}`)).status()).toBe(200);
    const listed = await (await bibi.get('/api/gigs')).json();
    expect(listed.map((one: { name: string }) => one.name)).toContain('Brouillon');
    const zaza = await deviceOf(playwright, email('Zaza'));
    expect((await zaza.get(`/api/gigs/${draft.gigId}`)).status()).toBe(404);
    expect((await bibi.delete(`/api/gigs/${draft.gigId}`)).status()).toBe(200);
  });

  test('does nothing else: members, roles, songs, setlists, costumes and settings stay refused', async ({
    playwright,
  }) => {
    const bibi = await deviceOf(playwright, email('Bibi'));
    const { gigId } = addGig('Carnaval', { status: 'CONFIRMED' });
    const zaza = memberId('Zaza');
    const refused: [string, 'post' | 'put' | 'patch', string, object][] = [
      ['invite', 'post', '/api/members', {}],
      ['change a status', 'put', `/api/members/${zaza}/status`, { status: 'GUEST' }],
      ['give a role', 'put', `/api/members/${zaza}/roles`, { roles: ['BOARD'] }],
      ['create a song', 'post', '/api/songs', { name: 'Crazy' }],
      ['write a setlist', 'post', `/api/gigs/${gigId}/setlists`, { songIds: [] }],
      ['add a costume', 'post', '/api/costumes', { name: 'Jungle' }],
      ['change the band', 'patch', '/api/band', { name: 'Autre' }],
      ['export', 'post', '/api/transfer/export', {}],
    ];
    for (const [what, method, address, data] of refused) {
      expect((await bibi[method](address, { data })).status(), what).toBe(403);
    }
  });

  test('the role is given by the admin only, never by who manages members', async ({
    playwright,
  }) => {
    const momo = await deviceOf(
      playwright,
      addMember({ nickname: 'Momo', roles: ['MEMBER_MANAGER'] }),
    );
    const give = (device: typeof momo) =>
      device.put(`/api/members/${memberId('Zaza')}/roles`, { data: { roles: ['BOARD'] } });
    expect((await give(momo)).status()).toBe(403);
    const jibe = await deviceOf(playwright, admin.email, admin.password);
    expect((await (await give(jibe)).json()).roles).toEqual(['BOARD']);
  });
});

test.describe('the overview', () => {
  test('is for who manages gigs: neither a member, nor a guest, nor an organiser', async ({
    playwright,
    request,
  }) => {
    const { gigId } = addGig('Carnaval');
    organise(gigId, 'Zaza');
    for (const nickname of ['Zaza', 'Popo', 'Gus']) {
      const device = await deviceOf(playwright, email(nickname));
      expect((await device.get('/api/gigs/overview')).status(), nickname).toBe(403);
    }
    expect((await request.get('/api/gigs/overview')).status()).toBe(401);
    for (const nickname of ['Bibi', 'Gigi']) {
      const device = await deviceOf(playwright, email(nickname));
      expect((await device.get('/api/gigs/overview')).status(), nickname).toBe(200);
    }
    const jibe = await deviceOf(playwright, admin.email, admin.password);
    expect((await jibe.get('/api/gigs/overview')).status()).toBe(200);
  });

  test('the gigs to come, the nearest first: no draft, cancelled, past nor to close', async ({
    playwright,
  }) => {
    const bibi = await deviceOf(playwright, email('Bibi'));
    expect(await (await bibi.get('/api/gigs/overview')).json()).toEqual([]);

    addGig('Loin', { startsOn: day(40), status: 'ACCEPTED' });
    addGig('Proche', { startsOn: day(2), status: 'CONFIRMED' });
    addGig('En cours', { startsOn: day(-3), endsOn: day(1), status: 'CONFIRMED' });
    addGig('Brouillon', { status: 'DRAFT' });
    addGig('Annulé', { status: 'CANCELLED' });
    addGig('Passé', { startsOn: day(-5), status: 'CONFIRMED' });
    addGig('À clore', { startsOn: day(-5), status: 'PROPOSED' });

    const gigs = await (await bibi.get('/api/gigs/overview')).json();
    expect(gigs.map((gig: { name: string }) => gig.name)).toEqual(['En cours', 'Proche', 'Loin']);
  });

  test('counts as the screen of the gig does: power members and guests once they answered', async ({
    playwright,
  }) => {
    const bibi = await deviceOf(playwright, email('Bibi'));
    const { gigId, slotIds } = addGig('Festival', { slots: ['Vendredi', 'Samedi'] });
    const [friday, saturday] = slotIds as [number, number];
    // Four members are waited for: Jibé, Bibi, Gigi and Zaza.
    answerOf('Zaza', friday, 'YES');
    answerOf('Zaza', saturday, 'YES');
    answerOf('Bibi', friday, 'NO');
    answerOf('Gus', friday, 'YES');
    answerOf('Popo', saturday, 'IF_NEEDED');

    const [gig] = await (await bibi.get('/api/gigs/overview')).json();
    expect(gig.slots).toMatchObject([
      { yesCount: 2, memberCount: 5, pendingCount: 2, isPlayable: false },
      { yesCount: 1, memberCount: 5, pendingCount: 3, isPlayable: false },
    ]);
    // Everywhere: only Zaza answered both.
    expect(gig).toMatchObject({ pendingCount: 3, remindedAt: null, canEdit: true });

    await bibi.post(`/api/gigs/${gigId}/reminder`);
    for (const nickname of ['Jibé', 'Bibi', 'Gigi']) {
      answerOf(nickname, friday, 'YES');
      answerOf(nickname, saturday, 'YES');
    }
    const [after] = await (await bibi.get('/api/gigs/overview')).json();
    expect(after.pendingCount).toBe(0);
    expect(after.isPlayable).toBe(true);
    expect(Date.now() - Date.parse(after.remindedAt)).toBeLessThan(60_000);
  });
});
