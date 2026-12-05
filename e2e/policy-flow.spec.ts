import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const ACCOUNT_URL = '/accounts/103';
const ROLE_STORAGE_KEY = 'insurance-dashboard.role';

/** A number nobody has used yet in this API process (the mock DB lives in memory). */
const freshPolicyNumber = (): string =>
  `EE-2026-${String(Math.floor(Math.random() * 10_000)).padStart(4, '0')}`;

async function openPoliciesTable(page: Page) {
  const section = page.locator('#policies');
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator('tbody tr').first()).toBeVisible();
  return section;
}

async function policyCount(page: Page): Promise<number> {
  const label = await page.locator('#policies tfoot th').first().innerText();
  return Number(/\((\d+)\)/.exec(label)?.[1]);
}

async function fillRequiredPolicyFields(page: Page, policyNo: string): Promise<void> {
  const dialog = page.getByRole('dialog', { name: 'Add policy' });
  await dialog.getByLabel('Policy number').fill(policyNo);
  await dialog.getByLabel('Line of business').selectOption('Cyber Liability');
  for (const [label, value] of [
    ['Expiring tech', '90000'],
    ['Expiring premium', '95000'],
    ['Renewal to tech', '98000'],
    ['Renewal tech', '99000'],
    ['Renewal premium', '100000'],
  ] as const) {
    await dialog.getByLabel(label, { exact: true }).fill(value);
  }
}

test.describe('policy management', () => {
  test('a picked policy row stays active and can be edited', async ({ page }) => {
    await page.goto(ACCOUNT_URL);
    const table = await openPoliciesTable(page);
    const [first, second] = [table.locator('tbody tr').nth(0), table.locator('tbody tr').nth(1)];

    await first.locator('td').first().click();
    await expect(first).toHaveAttribute('aria-current', 'true');

    await second.focus();
    await page.keyboard.press('Enter');
    await expect(second).toHaveAttribute('aria-current', 'true');
    await expect(first).not.toHaveAttribute('aria-current', 'true');

    // The picked row can be edited from the toolbar.
    const policyNo = (await second.locator('.cell-secondary').innerText()).trim();
    await table.getByRole('link', { name: new RegExp(`^Edit policy .*${policyNo}`) }).click();
    const dialog = page.getByRole('dialog', { name: 'Edit policy' });
    await expect(dialog.getByLabel('Policy number')).toHaveValue(policyNo);
  });

  test('an underwriter finds an account and adds a policy', async ({ page }) => {
    await page.goto('/dashboard');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await nav.getByRole('link', { name: 'Accounts' }).click();
    await expect(page).toHaveURL('/accounts');
    await expect(nav.getByRole('link', { name: 'Accounts' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await page
      .getByRole('link', { name: /Maritime Logistics Corp/ })
      .first()
      .click();
    await expect(page).toHaveURL(ACCOUNT_URL);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maritime Logistics Corp');

    const table = await openPoliciesTable(page);
    const before = await policyCount(page);

    await table.getByRole('link', { name: 'Add policy' }).click();
    const dialog = page.getByRole('dialog', { name: 'Add policy' });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(`${ACCOUNT_URL}/policies/new`);
    await expect(dialog.getByLabel('Policy number')).toBeFocused();

    // Async validator: an existing number is rejected by the server check.
    await dialog.getByLabel('Policy number').fill('mc-2026-0212');
    await expect(dialog.getByText('This policy number is already in use.')).toBeVisible();

    const policyNo = freshPolicyNumber();
    await fillRequiredPolicyFields(page, policyNo);
    await dialog.getByRole('button', { name: 'Add policy' }).click();

    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(ACCOUNT_URL);
    await expect(table.getByRole('rowheader', { name: new RegExp(policyNo) })).toBeVisible();
    await expect(page.getByText(`Policy ${policyNo} added.`)).toBeVisible();
    await expect.poll(() => policyCount(page)).toBe(before + 1);
  });

  test('a rejected save is rolled back and the form is restored', async ({ page }) => {
    await page.goto(ACCOUNT_URL);
    const table = await openPoliciesTable(page);
    const before = await policyCount(page);

    await table.getByRole('link', { name: 'Add policy' }).click();
    await fillRequiredPolicyFields(page, 'FAIL-2026-0001');
    await page.getByRole('dialog').getByRole('button', { name: 'Add policy' }).click();

    // The server answers 500 for the FAIL- prefix: the optimistic row disappears
    // and the dialog comes back with the user's entries.
    const dialog = page.getByRole('dialog', { name: 'Add policy' });
    await expect(dialog.getByRole('alert')).toContainText('did not go through');
    await expect(dialog.getByLabel('Policy number')).toHaveValue('FAIL-2026-0001');
    await expect(dialog.getByLabel('Renewal premium')).toHaveValue('100000');
    await expect(table.getByText('FAIL-2026-0001')).toHaveCount(0);
    expect(await policyCount(page)).toBe(before);

    // The restored entries are unsaved, so closing asks first; a second Escape discards.
    await page.keyboard.press('Escape');
    await expect(dialog.getByRole('alert').last()).toHaveText('Discard your unsaved changes?');
    await expect(dialog.getByRole('button', { name: 'Keep editing' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(ACCOUNT_URL);
  });

  test('a refused delete puts the policy back', async ({ page }) => {
    // Fail the DELETE in the browser, so the suite never removes real (or production) data.
    await page.route('**/api/policies/*', (route) =>
      route.request().method() === 'DELETE'
        ? route.fulfill({ status: 500, json: { message: 'Simulated server failure.' } })
        : route.fallback(),
    );
    await page.goto(ACCOUNT_URL);
    const table = await openPoliciesTable(page);
    const before = await policyCount(page);
    const row = table.getByRole('rowheader', { name: /MC-2026-0212/ });

    await table.getByRole('button', { name: 'Actions for Marine Cargo MC-2026-0212' }).click();
    await page.getByRole('menuitem', { name: 'Delete policy' }).click();
    const confirm = page.getByRole('alertdialog', { name: 'Delete policy?' });
    await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await confirm.getByRole('button', { name: 'Delete policy' }).click();

    await expect(page.getByText('Something went wrong on our side')).toBeVisible();
    await expect(row).toBeVisible();
    expect(await policyCount(page)).toBe(before);
  });

  test('a viewer cannot open the policy form', async ({ page }) => {
    await page.addInitScript(([key]) => localStorage.setItem(key, 'viewer'), [ROLE_STORAGE_KEY]);
    await page.goto(`${ACCOUNT_URL}/policies/new`);

    await expect(page).toHaveURL(ACCOUNT_URL);
    await expect(page.getByText('This area requires the Underwriter role.')).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const table = await openPoliciesTable(page);
    await expect(table.getByRole('link', { name: 'Add policy' })).toHaveCount(0);
  });
});

test.describe('accessibility', () => {
  for (const url of ['/dashboard', ACCOUNT_URL]) {
    test(`${url} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.goto(url);
      await expect(page.locator('main h1, main h2').first()).toBeVisible();
      // Let deferred sections and data settle before auditing.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState('networkidle');

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map(({ id, nodes }) => `${id} (${nodes.length})`)).toEqual([]);
    });
  }
});
