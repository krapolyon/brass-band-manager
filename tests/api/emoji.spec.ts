import { expect, test } from '@playwright/test';
import { emptyDatabase, sql } from '../support/database.ts';
import {
  botUser,
  channel,
  discordMessages,
  discordServer,
  emptyDiscord,
  server,
  tagApp,
} from '../support/discord.ts';
import { addGig, day } from '../support/gigs.ts';
import { addMember, deviceOf, install, memberId } from '../support/scenario.ts';

// An emoji made of several joined by the invisible U+200D stays one emoji
// (1.2.0, issue #84): a Father Christmas is a person and a tree.
const EMOJIS = '\u{1F9D1}\u200D\u{1F384} \u{1F9D1}\u200D\u{1F373}';

test.beforeEach(async ({ playwright, baseURL }) => {
  emptyDatabase();
  emptyDiscord();
  const setup = await playwright.request.newContext({ baseURL });
  await install(setup);
  await setup.dispose();
  addMember({ nickname: 'Zaza' });
  addMember({ nickname: 'Gigi', roles: ['GIG_MANAGER'] });
});

test('in what is typed or pasted in a gig: its name, its notes, its slot and a comment', async ({
  playwright,
}) => {
  const gigi = await deviceOf(playwright, 'gigi@example.org');
  const created = await gigi.post('/api/gigs', {
    data: { name: `Marché ${EMOJIS}`, startsOn: day(9), notes: `Repas ${EMOJIS}\nPuis ${EMOJIS}` },
  });
  const gig = await created.json();
  expect(gig.name).toBe(`Marché ${EMOJIS}`);
  expect(gig.notes).toBe(`Repas ${EMOJIS}\nPuis ${EMOJIS}`);

  await gigi.put(`/api/gigs/${gig.id}/status`, { data: { status: 'PROPOSED' } });
  const slot = `/api/gigs/${gig.id}/slots/${gig.slots[0].id}`;
  await gigi.put(`${slot}/answer`, { data: { answer: 'YES' } });
  await gigi.put(`${slot}/answer/comment`, { data: { comment: EMOJIS } });
  const read = await (await gigi.get(`/api/gigs/${gig.id}`)).json();
  expect(read.name).toBe(`Marché ${EMOJIS}`);
  expect(read.slots[0].answers[0].comment).toBe(EMOJIS);
});

test('in a message of Discord shown on a gig', async ({ playwright }) => {
  sql(`UPDATE band SET discordServerId = '${server}'`);
  const { gigId } = addGig('Carnaval');
  sql(`UPDATE gig SET discordChannelId = '${channel}' WHERE id = ${gigId}`);
  discordServer();
  discordMessages(channel, [
    {
      id: '9301',
      author: 'Zaza',
      day: '2026-12-20',
      content: `${tagApp} Marché ${EMOJIS}`,
      roles: [],
      users: [botUser],
    },
  ]);
  const zaza = await deviceOf(playwright, 'zaza@example.org');
  const { messages } = await (await zaza.get(`/api/gigs/${gigId}/discord`)).json();
  expect(messages[0].text).toBe(`Marché ${EMOJIS}`);
});

test('the joiner is still removed where it joins nothing: two nicknames never look the same', async ({
  playwright,
}) => {
  const zaza = await deviceOf(playwright, 'zaza@example.org');
  const saved = await zaza.put(`/api/members/${memberId('Zaza')}`, {
    data: {
      nickname: 'Gi\u200Dgi\u200B',
      firstName: 'Prénom',
      lastName: 'Nom',
      email: 'zaza@example.org',
      instrumentId: Number(sql('SELECT MIN(id) FROM instrument')),
    },
  });
  expect(saved.status()).toBe(422);
  expect((await saved.json()).fields).toEqual({ nickname: 'duplicate' });
});
