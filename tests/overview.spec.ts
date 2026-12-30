import type { Page } from '@playwright/test';
import { textSizeOfDevice } from './support/accessibility.ts';
import { emptyDatabase, sql } from './support/database.ts';
import { addGig, answerOf, day, plays } from './support/gigs.ts';
import { addMember, install, memberPassword } from './support/scenario.ts';
import { expect, test } from './support/test.ts';

// The overview of the gigs (1.2.0, #91), for whoever manages gigs: a manager
// of gigs, the board, an admin. Rules: model/gigs.md, "The overview", and
// model/members.md, "Roles and permissions"; screen: Figma, page Gigs. The
// gigs are examples; nobody here is real.

// Jibé the admin (Sax Ténor), Zaza (Trompette), Riton (Souba), and Bubu of
// the board (Trompette). Three sections, each with a member.
test.beforeEach(async ({ playwright, baseURL }) => {
  emptyDatabase();
  const setup = await playwright.request.newContext({ baseURL });
  await install(setup);
  await setup.dispose();
  addMember({ nickname: 'Zaza' });
  addMember({ nickname: 'Riton' });
  plays('Riton', 'Souba');
  addMember({ nickname: 'Bubu', roles: ['BOARD'] });
});

async function asMember(page: Page, nickname: string) {
  const signedIn = await page.request.post('/api/session', {
    data: { email: `${nickname.toLowerCase()}@example.org`, password: memberPassword },
  });
  expect(signedIn.status()).toBe(200);
}

const rows = (page: Page) => page.locator('.GigOverviewRow');
const row = (page: Page, name: string) => rows(page).filter({ hasText: name });
const statusOf = (gigId: number) => sql(`SELECT status FROM gig WHERE id = ${gigId}`);

test('the board opens it from the list: every gig to come, the nearest first, with where it stands', async ({
  page,
}) => {
  const fair = addGig('Vide-grenier', {
    status: 'CONFIRMED',
    startsOn: day(3),
    meetingTime: '09:30',
  });
  for (const nickname of ['Jibé', 'Zaza', 'Riton', 'Bubu']) answerOf(nickname, fair.slotId, 'YES');
  const margaux = addGig('Anniversaire de Margaux', { status: 'ACCEPTED', startsOn: day(10) });
  answerOf('Jibé', margaux.slotId, 'YES');
  answerOf('Zaza', margaux.slotId, 'YES');
  answerOf('Riton', margaux.slotId, 'NO');
  const lights = addGig('Fête des Lumières', {
    startsOn: day(40),
    endsOn: day(42),
    slots: ['Vendredi soir', 'Samedi soir'],
  });
  for (const nickname of ['Jibé', 'Zaza', 'Riton']) {
    answerOf(nickname, lights.slotIds[0] as number, 'YES');
  }
  // None of these is to come and waiting for something here.
  addGig('Soirée au Ninkasi', { status: 'DRAFT', startsOn: day(20) });
  addGig('Fête de la soupe', { status: 'CANCELLED', startsOn: day(15) });
  addGig('Mariage de Clémence', { status: 'CONFIRMED', startsOn: day(-30) });
  addGig('Braderie', { startsOn: day(-5) });
  await asMember(page, 'Bubu');
  await page.goto('/gigs');
  await page.getByRole('button', { name: 'Vue d’ensemble' }).click();
  await expect(page).toHaveURL('/gigs/overview');

  await expect(page.getByText('3 plans à venir, du plus proche au plus lointain.')).toBeVisible();
  await expect(rows(page)).toHaveCount(3);
  await expect(rows(page).nth(0)).toContainText('Vide-grenier');
  await expect(rows(page).nth(0)).toContainText('· RDV 9 h 30');
  await expect(rows(page).nth(0)).toContainText('Validé');
  await expect(rows(page).nth(0)).toContainText('Jouable');
  await expect(rows(page).nth(0)).toContainText('4 oui sur 4 · tout le monde a répondu');
  await expect(rows(page).nth(0).getByRole('button')).toHaveCount(0);

  await expect(rows(page).nth(1)).toContainText('· heure à venir');
  await expect(rows(page).nth(1)).toContainText('Manque : Souba');
  await expect(rows(page).nth(1)).toContainText('2 oui sur 4 · 1 sans réponse');
  await expect(rows(page).nth(1).getByRole('button')).toHaveText(['Valider', 'Relancer']);

  await expect(rows(page).nth(2)).toContainText('· 2 présences');
  await expect(rows(page).nth(2)).toContainText('Jouable sur 1 présence');
  // One line per slot, each with its own counts.
  await expect(rows(page).nth(2)).toContainText('Vendredi soir · 3 oui sur 4 · 1 sans réponse');
  await expect(rows(page).nth(2)).toContainText('Samedi soir · 0 oui sur 4 · 4 sans réponse');

  // The row opens the gig; the way back leads to the list.
  await rows(page).nth(1).getByRole('link', { name: 'Anniversaire de Margaux' }).click();
  await expect(page).toHaveURL(`/gigs/${margaux.gigId}`);
  await page.goto('/gigs/overview');
  await page.getByRole('button', { name: 'Retour' }).click();
  await expect(page).toHaveURL('/gigs');
});

test('“Valider” confirms a playable gig at once, and asks first when a section is missing', async ({
  page,
}) => {
  const ready = addGig('Vide-grenier', { startsOn: day(3) });
  for (const nickname of ['Jibé', 'Zaza', 'Riton']) answerOf(nickname, ready.slotId, 'YES');
  const missing = addGig('Anniversaire de Margaux', { status: 'ACCEPTED', startsOn: day(10) });
  answerOf('Zaza', missing.slotId, 'YES');
  answerOf('Riton', missing.slotId, 'NO');
  await asMember(page, 'Bubu');
  await page.goto('/gigs/overview');

  await page.getByRole('button', { name: 'Valider Vide-grenier' }).click();
  await expect(row(page, 'Vide-grenier')).toContainText('Validé');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Valider Vide-grenier' })).toHaveCount(0);
  await expect(row(page, 'Vide-grenier').getByRole('link')).toBeFocused();
  expect(statusOf(ready.gigId)).toBe('CONFIRMED');

  // Asked, and given up: nothing changed.
  const validate = page.getByRole('button', { name: 'Valider Anniversaire de Margaux' });
  await validate.click();
  const panel = page.getByRole('dialog', { name: 'Valider sans Saxophone et Souba ?' });
  await expect(panel).toContainText('Riton a dit non');
  await panel.getByRole('button', { name: 'Garder « Accepté »' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(statusOf(missing.gigId)).toBe('ACCEPTED');

  await validate.click();
  await panel.getByRole('button', { name: 'Valider quand même' }).click();
  await expect(row(page, 'Anniversaire de Margaux')).toContainText('Validé');
  await expect(page.getByText('Anniversaire de Margaux est validé.')).toBeAttached();
  // Confirmed, it still says what it lacks.
  await expect(row(page, 'Anniversaire de Margaux')).toContainText('Manque : Saxophone, Souba');
  expect(statusOf(missing.gigId)).toBe('CONFIRMED');
});

test('“Relancer” reminds who has not answered, and the row says when', async ({ page }) => {
  const { gigId } = addGig('Fête de la soupe', { startsOn: day(20) });
  await asMember(page, 'Bubu');
  await page.goto('/gigs/overview');
  await expect(row(page, 'Fête de la soupe')).not.toContainText('relancé');
  await page.getByRole('button', { name: 'Relancer pour Fête de la soupe' }).click();
  await expect(row(page, 'Fête de la soupe')).toContainText(/4 sans réponse · relancé /);
  await expect(page.getByText(/^La relance pour .+ est partie\.$/)).toBeAttached();
  expect(sql(`SELECT remindedAt IS NOT NULL FROM gig WHERE id = ${gigId}`)).toBe('1');
});

test('with several slots, “Relancer” is said once, under the lines of the slots', async ({
  page,
}) => {
  const { slotIds } = addGig('Fête des Lumières', {
    startsOn: day(40),
    endsOn: day(41),
    slots: ['Vendredi soir', 'Samedi soir'],
  });
  for (const nickname of ['Jibé', 'Zaza', 'Riton', 'Bubu']) {
    answerOf(nickname, slotIds[0] as number, 'YES');
  }
  await asMember(page, 'Bubu');
  await page.goto('/gigs/overview');
  const gig = row(page, 'Fête des Lumières');
  await expect(gig).toContainText('Vendredi soir · 4 oui sur 4 · tout le monde a répondu');
  await gig.getByRole('button', { name: 'Relancer pour Fête des Lumières' }).click();
  await expect(gig.getByText(/^Dernière relance\s: /)).toHaveCount(1);
  await expect(gig.getByText(/^Samedi soir · 0 oui sur 4 · 4 sans réponse$/)).toBeVisible();
});

test('a member without the right is told so, and gets no gig', async ({ page }) => {
  addGig('Fête de la soupe', { startsOn: day(20) });
  await asMember(page, 'Zaza');
  await page.goto('/gigs/overview');
  await expect(page.getByText('La vue d’ensemble, c’est pour celles et ceux')).toBeVisible();
  await expect(page.getByText('Fête de la soupe')).toHaveCount(0);
});

test('nothing to come: said, with no row', async ({ page }) => {
  await asMember(page, 'Bubu');
  await page.goto('/gigs/overview');
  await expect(page.getByRole('heading', { name: 'Pas de plan à l’horizon' })).toBeVisible();
  await expect(rows(page)).toHaveCount(0);
});

test('at 200 %, the rows wrap; on a wide window they stop at 600', async ({ page }) => {
  addGig('Marché de Noël de Saint-Genis-Laval', {
    startsOn: day(20),
    slots: ['Vendredi soir sur la place', 'Samedi après-midi en déambulation'],
  });
  await asMember(page, 'Bubu');
  await textSizeOfDevice(page, 200);
  await page.goto('/gigs/overview');
  await expect(rows(page)).toHaveCount(1);
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  expect(await overflow()).toBe(0);
  for (const width of [768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await overflow(), `${width}`).toBe(0);
    const list = await page.locator('.gigs-overviewRows').boundingBox();
    expect(Math.round(list?.width ?? 0), `${width}`).toBe(600);
  }
});
