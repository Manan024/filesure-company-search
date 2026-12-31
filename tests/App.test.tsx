import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import App from '../src/App'

test('identifies the sample directory and explains how to search', () => {
  const html = renderToStaticMarkup(<App />)
  expect(html).toContain('Sample data')
  expect(html).toMatch(/<h1[^>]*>Find a <span[^>]*>company<\/span><\/h1>/)
  expect(html).toContain('company name, previous name or CIN')
})
