import type { Page } from '@playwright/test';
import { emptyDatabase, sql } from './support/database.ts';
import { addGig, answerOf, day, organise } from './support/gigs.ts';
import { addMember, install, memberId, memberPassword } from './support/scenario.ts';
import { expect, test } from './support/test.ts';

// A comment with an answer to a gig (1.2.0, #68). Rules: model/gigs.md, "A
// comment with an answer"; screens: Figma, page Gigs. The gigs and the
// comments are examples; nobody here is real.

test.beforeEach(async ({ playwright, baseURL }) => {
  emptyDatabase();
  const setup = await playwright.request.newContext({ baseURL });
  await install(setup);
  await setup.dispose();
  addMember({ nickname: 'Zaza' });
  addMember({ nickname: 'Lulu' });
  addMember({ nickname: 'Gigi', roles: ['GIG_MANAGER'] });
});

async function asMember(page: Page, nickname: string) {
  const signedIn = await page.request.post('/api/session', {
    data: { email: `${nickname.toLowerCase()}@example.org`, password: memberPassword },
  });
  expect(signedIn.status()).toBe(200);
}

const commentOf = (nickname: string, slotId: number) =>
  sql(
    `SELECT COALESCE(comment, 'none') FROM gigSlotAttendance WHERE gigSlotId = ${slotId} AND memberId = ${memberId(nickname)}`,
  );
const comment = (slotId: number, nickname: string, text: string) =>
  sql(
    `UPDATE gigSlotAttendance SET comment = '${text}' WHERE gigSlotId = ${slotId} AND memberId = ${memberId(nickname)}`,
  );

test('added once answered, edited, kept when the answer changes, deleted after a confirmation', async ({
  page,
}) => {
  const { gigId, slotId } = addGig('Anniversaire de Margaux', { startsOn: day(10) });
  await asMember(page, 'Zaza');
  await page.goto(`/gigs/${gigId}`);
  const answers = page.getByRole('radiogroup', { name: 'Ta réponse' });
  const add = page.getByRole('button', { name: 'Ajouter un commentaire' });
  await expect(answers).toBeVisible();
  // Under the answer; "Qui vient" lists it too.
  const own = page.locator('.AttendanceComment');
  // Nothing to comment before an answer.
  await expect(add).toHaveCount(0);
  await answers.getByRole('radio', { name: 'Peut-être', exact: true }).click();
  await add.click();

  const sheet = page.getByRole('dialog', { name: 'Ton commentaire' });
  const field = sheet.getByRole('textbox', { name: 'Commentaire' });
  await expect(field).toBeFocused();
  await expect(sheet.getByText('Toute la fanfare le voit. 140 caractères au plus.')).toBeVisible();
  await expect(field).toHaveAttribute('maxlength', '140');
  await field.fill('Je sors du boulot à 18 h 🎺');
  await sheet.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(own).toHaveText('Je sors du boulot à 18 h 🎺');
  await expect(add).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Modifier le commentaire' })).toBeFocused();
  expect(commentOf('Zaza', slotId)).toBe('Je sors du boulot à 18 h 🎺');

  // Another answer keeps it.
  await answers.getByRole('radio', { name: 'Non', exact: true }).click();
  await expect(answers.getByRole('radio', { name: 'Non', exact: true })).toBeChecked();
  await expect(own).toHaveText('Je sors du boulot à 18 h 🎺');

  // Edited: Enter saves, it is one line.
  await page.getByRole('button', { name: 'Modifier le commentaire' }).click();
  await expect(field).toHaveValue('Je sors du boulot à 18 h 🎺');
  await field.fill('En vacances.');
  await field.press('Enter');
  await expect(sheet).toHaveCount(0);
  await expect(own).toHaveText('En vacances.');

  // Deleted: asked first.
  await page.getByRole('button', { name: 'Supprimer le commentaire' }).click();
  const confirmation = page.getByRole('dialog', { name: 'Supprimer ce commentaire ?' });
  await confirmation.getByRole('button', { name: 'Garder le commentaire' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(commentOf('Zaza', slotId)).toBe('En vacances.');
  await page.getByRole('button', { name: 'Supprimer le commentaire' }).click();
  await confirmation.getByRole('button', { name: 'Supprimer le commentaire' }).click();
  await expect(add).toBeFocused();
  expect(commentOf('Zaza', slotId)).toBe('none');
  expect(sql(`SELECT answer FROM gigSlotAttendance WHERE gigSlotId = ${slotId}`)).toBe('NO');
});

test('a comment that is not saved is said, and what was typed stays', async ({ page }) => {
  const { gigId, slotId } = addGig('Carnaval', { startsOn: day(10) });
  answerOf('Zaza', slotId, 'YES');
  await asMember(page, 'Zaza');
  await page.goto(`/gigs/${gigId}`);
  await page.route('**/comment', (route) => route.abort());
  await page.getByRole('button', { name: 'Ajouter un commentaire' }).click();
  await page.getByRole('textbox', { name: 'Commentaire' }).fill('Avec le camion.');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Le commentaire n’est pas enregistré.')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Commentaire' })).toHaveValue('Avec le camion.');
});

test('one comment per slot', async ({ page }) => {
  const { gigId, slotIds } = addGig('Fête des Lumières', {
    startsOn: day(40),
    endsOn: day(41),
    slots: ['Samedi', 'Dimanche'],
  });
  for (const slotId of slotIds) answerOf('Zaza', slotId, 'YES');
  await asMember(page, 'Zaza');
  await page.goto(`/gigs/${gigId}`);
  await page.getByRole('button', { name: 'Ajouter un commentaire · Dimanche' }).click();
  await page
    .getByRole('dialog', { name: 'Ton commentaire · Dimanche' })
    .getByRole('textbox')
    .fill('Je pars à 16 h.');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Je pars à 16 h.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ajouter un commentaire · Samedi' })).toBeVisible();
  expect(commentOf('Zaza', slotIds[0] as number)).toBe('none');
  expect(commentOf('Zaza', slotIds[1] as number)).toBe('Je pars à 16 h.');
});

test('every member reads it under who wrote it; whoever answers for that member writes it too', async ({
  page,
}) => {
  const { gigId, slotId } = addGig('Vide-grenier', { startsOn: day(10) });
  organise(gigId, 'Gigi');
  answerOf('Lulu', slotId, 'MAYBE');
  comment(slotId, 'Lulu', 'Je vous dis jeudi.');
  await asMember(page, 'Zaza');
  await page.goto(`/gigs/${gigId}/answers`);
  const line = page.getByRole('listitem').filter({ hasText: 'Lulu' });
  await expect(line).toContainText('Je vous dis jeudi.');
  // Read only: nothing to press on the line of someone else.
  await expect(line.getByRole('button')).toHaveCount(0);

  await page.context().clearCookies();
  await asMember(page, 'Gigi');
  await page.goto(`/gigs/${gigId}/answers`);
  await page.getByRole('button', { name: 'Noter la réponse de Lulu, Peut-être' }).click();
  const sheet = page.getByRole('dialog', { name: 'Réponse de Lulu' });
  await sheet.getByRole('button', { name: 'Modifier le commentaire' }).click();
  await expect(sheet.getByRole('textbox', { name: 'Commentaire' })).toBeFocused();
  await sheet.getByRole('textbox', { name: 'Commentaire' }).fill('C’est bon pour jeudi.');
  await sheet.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(sheet.getByText('C’est bon pour jeudi.')).toBeVisible();
  await expect(sheet.getByRole('button', { name: 'Modifier le commentaire' })).toBeFocused();
  expect(commentOf('Lulu', slotId)).toBe('C’est bon pour jeudi.');
});

test('the member someone designated writes it for them, from the gig', async ({ page }) => {
  const { gigId, slotId } = addGig('Vide-grenier', { startsOn: day(10) });
  sql(`UPDATE member SET proxyMemberId = ${memberId('Zaza')} WHERE id = ${memberId('Lulu')}`);
  answerOf('Lulu', slotId, 'YES');
  await asMember(page, 'Zaza');
  await page.goto(`/gigs/${gigId}`);
  // Hers waits for her answer; the one of Lulu is there to write.
  await page.getByRole('button', { name: 'Ajouter un commentaire' }).click();
  const sheet = page.getByRole('dialog', { name: 'Commentaire de Lulu' });
  await sheet.getByRole('textbox').fill('Arrive avec Zaza.');
  await sheet.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Arrive avec Zaza.')).toBeVisible();
  expect(commentOf('Lulu', slotId)).toBe('Arrive avec Zaza.');
});

test('once the gig is past, it is read and no longer edited', async ({ page }) => {
  const { gigId, slotId } = addGig('Mariage', { status: 'CONFIRMED', startsOn: day(-20) });
  answerOf('Zaza', slotId, 'YES');
  comment(slotId, 'Zaza', 'Avec le camion.');
  await asMember(page, 'Zaza');
  await page.goto(`/gigs/${gigId}`);
  await expect(page.getByRole('heading', { name: 'Qui est venu' })).toBeVisible();
  await expect(page.locator('.AnswerComments')).toContainText('Avec le camion.');
  await expect(page.getByRole('button', { name: /commentaire/ })).toHaveCount(0);
  await page.goto(`/gigs/${gigId}/answers`);
  await expect(page.getByText('Avec le camion.')).toBeVisible();
  await expect(page.getByRole('button', { name: /commentaire/ })).toHaveCount(0);
});

test('“Qui vient” lists the comments under the sections: who wrote, then what', async ({
  page,
}) => {
  const { gigId, slotId } = addGig('Vide-grenier', { startsOn: day(10) });
  answerOf('Lulu', slotId, 'MAYBE');
  answerOf('Gigi', slotId, 'NO');
  answerOf('Zaza', slotId, 'YES');
  await asMember(page, 'Zaza');
  await page.goto(`/gigs/${gigId}`);
  const block = page.locator('.GigSlotWhoComes');
  await expect(block.getByRole('heading', { name: 'Qui vient' })).toBeVisible();
  // Nobody wrote: no block.
  await expect(block.getByRole('heading', { name: 'Commentaires' })).toHaveCount(0);

  comment(slotId, 'Lulu', 'J’attends des news pour savoir');
  comment(slotId, 'Gigi', 'En vacances');
  await page.reload();
  await expect(block.getByRole('heading', { name: 'Commentaires' })).toBeVisible();
  const lines = block.locator('.AnswerComments').getByRole('listitem');
  await expect(lines).toHaveCount(2);
  await expect(lines.filter({ hasText: 'Lulu' })).toContainText('J’attends des news pour savoir');
  // A "no" may say why, as any answer.
  await expect(lines.filter({ hasText: 'Gigi' })).toContainText('En vacances');
});

test('with several slots, the panel of a slot lists its own comments', async ({ page }) => {
  const { gigId, slotIds } = addGig('Fête des Lumières', {
    startsOn: day(40),
    endsOn: day(41),
    slots: ['Samedi', 'Dimanche'],
  });
  for (const slotId of slotIds) answerOf('Lulu', slotId, 'YES');
  comment(slotIds[1] as number, 'Lulu', 'Je pars à 16 h.');
  await asMember(page, 'Zaza');
  await page.goto(`/gigs/${gigId}`);
  const open = page.getByRole('button', { name: '1 oui' });
  await open.nth(1).click();
  const panel = page.getByRole('dialog', { name: 'Qui vient · Dimanche' });
  await expect(panel.locator('.AnswerComments')).toContainText('Je pars à 16 h.');
  await page.keyboard.press('Escape');
  await open.nth(0).click();
  await expect(page.getByRole('dialog', { name: 'Qui vient · Samedi' })).toBeVisible();
  await expect(page.locator('.AnswerComments')).toHaveCount(0);
});
