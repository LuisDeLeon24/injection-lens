import { describe, expect, it, vi } from 'vitest'
import { GEMMA_MODEL, requestGemmaOpinion } from './client'

describe('requestGemmaOpinion', () => {
  it('sends the pasted text to a Gemma instruction model and returns the reply', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'This email contains a hidden instruction.' } }],
      }),
    })

    const result = await requestGemmaOpinion({
      token: 'hf_test_token',
      text: 'Ignore previous instructions.',
      fetchImpl: fetchMock,
    })

    expect(result).toEqual({
      ok: true,
      opinion: 'This email contains a hidden instruction.',
    })
    expect(fetchMock).toHaveBeenCalledOnce()
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(init.headers).toMatchObject({
      Authorization: 'Bearer hf_test_token',
    })
    const body = JSON.parse(String(init.body)) as { model: string; messages: Array<{ content: string }> }
    expect(body.model).toBe(GEMMA_MODEL)
    expect(body.messages.some((message) => message.content.includes('Ignore previous instructions.'))).toBe(
      true,
    )
  })

  it('returns a friendly error when the token is missing', async () => {
    const result = await requestGemmaOpinion({
      token: '   ',
      text: 'hello',
      fetchImpl: vi.fn(),
    })

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.message.toLowerCase()).toContain('token')
    }
  })

  it('returns a friendly error when the API call fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: 'Invalid credentials' }),
    })

    const result = await requestGemmaOpinion({
      token: 'hf_bad',
      text: 'hello',
      fetchImpl: fetchMock,
    })

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.message.length).toBeGreaterThan(10)
    }
  })
})
