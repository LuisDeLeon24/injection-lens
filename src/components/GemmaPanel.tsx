import { useState } from 'react'
import { GEMMA_MODEL, requestGemmaOpinion } from '../gemma/client'

interface GemmaPanelProps {
  text: string
  disabled: boolean
}

export function GemmaPanel({ text, disabled }: GemmaPanelProps) {
  const [token, setToken] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function askGemma() {
    setStatus('loading')
    setMessage('')
    const result = await requestGemmaOpinion({ token, text })
    if (result.ok) {
      setStatus('done')
      setMessage(result.opinion)
      return
    }
    setStatus('error')
    setMessage(result.message)
  }

  return (
    <section className="gemma-panel" aria-labelledby="gemma-heading">
      <h3 id="gemma-heading">Optional Gemma second opinion</h3>
      <p>
        Paste a Hugging Face token to ask <code>{GEMMA_MODEL}</code> for a second opinion. The token
        stays in memory only and is never stored. The rule-based scan does not need this.
      </p>
      <label htmlFor="hf-token">Hugging Face token</label>
      <input
        id="hf-token"
        data-testid="gemma-token"
        type="password"
        autoComplete="off"
        value={token}
        onChange={(event) => setToken(event.target.value)}
        placeholder="hf_…"
      />
      <button
        type="button"
        className="secondary"
        data-testid="gemma-button"
        onClick={() => {
          void askGemma()
        }}
        disabled={disabled || status === 'loading'}
      >
        {status === 'loading' ? 'Asking Gemma…' : 'Ask Gemma'}
      </button>
      {status === 'done' ? (
        <p className="gemma-opinion" data-testid="gemma-result">
          {message}
        </p>
      ) : null}
      {status === 'error' ? (
        <p className="gemma-error" data-testid="gemma-error">
          {message}
        </p>
      ) : null}
    </section>
  )
}
