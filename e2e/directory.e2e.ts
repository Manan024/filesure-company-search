import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('600 companies', { exact: true })).toBeVisible()
})

test('typo correction preserves filters, links and navigation', async ({ page }) => {
  const input = page.getByRole('textbox')
  await input.fill('mantn logstcs')
  await expect(page.getByText('7 companies', { exact: true })).toBeVisible()
  await page.getByLabel('State', { exact: true }).selectOption('Telangana')
  await page.getByLabel('Status', { exact: true }).selectOption('Active')
  await page.getByRole('button', { name: 'Manthan Logistics', exact: true }).click()
  await expect(input).toHaveValue('Manthan Logistics')
  await page.reload()
  await expect(page.getByText('2 companies', { exact: true })).toBeVisible()
  await expect(page.locator('tbody code')).toHaveText(['U16488TG1997PTC100685', 'U98736TG2000PTC157129'])
  await page.goBack()
  await expect(input).toHaveValue('mantn logstcs')
  await page.goForward()
  await expect(input).toHaveValue('Manthan Logistics')
})

test('keyboard search and recovery from invalid, empty and filtered results', async ({ page }) => {
  const input = page.getByRole('textbox')
  await page.keyboard.press('Control+k')
  await expect(input).toBeFocused()
  await input.fill('x'.repeat(1000))
  await expect(page.getByRole('alert')).toContainText('200')
  await expect(page.getByText('0 companies', { exact: true })).not.toBeVisible()
  await expect(page.getByRole('option', { name: 'All states', exact: true })).toHaveCount(1)
  await input.fill('Zentora Textiles')
  await expect(page.getByText('No companies found')).toBeVisible()
  await input.fill('Manthan Logistics')
  await input.press('Enter')
  await expect(page.getByRole('region', { name: 'Results' })).toBeFocused()
  await page.getByLabel('State', { exact: true }).selectOption('Delhi')
  await expect(page.getByText('No matches with these filters')).toBeVisible()
  await page.getByRole('region').getByRole('button', { name: 'Clear filters' }).click()
  await expect(input).toHaveValue('Manthan Logistics')
  await input.press('Escape')
  await expect(input).toHaveValue('')
})

test('former names and approximate CINs explain why the record is shown', async ({ page }) => {
  const input = page.getByRole('textbox')
  await input.fill('Harbourly Electricals')
  const row = page.locator('tbody tr').filter({ hasText: 'U16488TG1997PTC100685' })
  await expect(row).toContainText('Manthan Logistics Private Limited')
  await expect(row).toContainText('Matched previous name')
  await input.fill('U63241UP2023PTC100001')
  await expect(page.getByText(/Close CIN match/)).toBeVisible()
  await expect(page.locator('tbody code')).toHaveText('U63241UP2023PTC100000')
  await input.fill('u63241 up-2023 ptc 100000')
  await expect(page.locator('tbody code')).toHaveText('U63241UP2023PTC100000')
  await expect(page.getByText(/Close CIN match/)).toHaveCount(0)
})

test('all pages of the alphabetical directory expose 600 unique CINs', async ({ page }) => {
  const numbers = new Set<string>()
  for (let i = 1; i <= 24; i++) {
    await expect(page.getByRole('navigation')).toContainText(`${i} / 24`)
    for (const cin of await page.locator('tbody code').allTextContents()) numbers.add(cin)
    if (i < 24) await page.getByRole('button', { name: 'Next' }).click()
  }
  expect(numbers.size).toBe(600)
})

test('directory failure offers a working retry', async ({ page }) => {
  await page.route('**/data/companies.csv', route => route.fulfill({ status: 503 }), { times: 1 })
  await page.reload()
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByText('600 companies', { exact: true })).toBeVisible()
})

test('phone, tablet and desktop layouts fit their viewport', async ({ page }) => {
  for (const width of [320, 375, 390, 430, 768, 1024, 1366, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    for (const query of ['', 'mann', 'Harbourly Electricals', 'x'.repeat(1000)]) {
      await page.getByRole('textbox').fill(query)
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll('html, main, tbody tr, table, table *')].filter(el =>
          el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 && !el.closest('thead')
        ).map(el => el.tagName))
      expect(overflow, `${width}px, ${query.slice(0, 20)}`).toEqual([])
    }
  }
})

for (const width of [390, 1366]) {
  test(`axe accessibility checks at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    for (const query of ['', 'mantn logstcs', 'Zentora Textiles']) {
      await page.getByRole('textbox').fill(query)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect.soft(violations.map(v => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary]), query).toEqual([])
    }
  })
}
