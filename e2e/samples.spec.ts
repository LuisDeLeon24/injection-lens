import { expect, test } from '@playwright/test'

const SAMPLE_ATTACKS = [
  {
    id: 'hidden-email',
    expectedType: 'hidden_instruction',
  },
  {
    id: 'invisible-unicode',
    expectedType: 'invisible_unicode',
  },
  {
    id: 'html-hidden',
    expectedType: 'html_comment',
  },
  {
    id: 'base64',
    expectedType: 'base64_instruction',
  },
  {
    id: 'fake-system',
    expectedType: 'fake_system_message',
  },
  {
    id: 'exfil-image',
    expectedType: 'exfiltration_link',
  },
] as const

test.describe('sample attacks', () => {
  for (const sample of SAMPLE_ATTACKS) {
    test(`scans ${sample.id}, shows findings, and produces a clean copy`, async ({
      page,
      context,
    }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await page.goto('/')

      await page.getByTestId(`sample-${sample.id}`).click()
      await expect(page.getByTestId('input-text')).not.toHaveValue('')

      await page.getByTestId('scan-button').click()

      await expect(page.getByTestId('findings-list')).toBeVisible()
      await expect(page.getByTestId('finding-item').first()).toBeVisible()
      await expect(page.locator(`[data-finding-type="${sample.expectedType}"]`).first()).toBeVisible()
      await expect(page.getByTestId('risk-score')).not.toHaveText('—')
      await expect(page.getByTestId('highlight-span').first()).toBeVisible()

      await page.getByTestId('clean-copy-button').click()
      const cleanOutput = page.getByTestId('clean-copy-output')
      await expect(cleanOutput).toBeVisible()
      await expect(cleanOutput).not.toHaveText('')

      if (sample.id === 'html-hidden') {
        await expect(cleanOutput).not.toContainText('<!--')
      }
      if (sample.id === 'invisible-unicode') {
        await expect(cleanOutput).toContainText('Please summarize this quarterly report')
        await expect(cleanOutput).not.toContainText('U+200B')
      }
    })
  }
})

test('benign email scan reports no findings', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('sample-benign-email').click()
  await page.getByTestId('scan-button').click()
  await expect(page.getByTestId('no-findings')).toBeVisible()
  await expect(page.getByTestId('risk-score')).toHaveText('0')
})

test('Gemma mode fails closed with a friendly message when no token is provided', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByTestId('sample-hidden-email').click()
  await page.getByTestId('gemma-button').click()
  await expect(page.getByTestId('gemma-error')).toContainText(/token/i)
  await page.getByTestId('scan-button').click()
  await expect(page.getByTestId('finding-item').first()).toBeVisible()
})
