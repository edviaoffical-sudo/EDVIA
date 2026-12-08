
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY

const OPENROUTER_MODEL =
  process.env.OPENROUTER_MODEL || 'google/gemma-4-26b-a4b-it:free'

async function generateAIText(
  prompt,
  { maxTokens = 4096, timeout = 240000 } = {}
) {
  if (!OPENROUTER_API_KEY) {
    throw new Error(
      'OpenRouter API key is missing from backend .env'
    )
  }

  if (!prompt || typeof prompt !== 'string') {
    throw new Error('AI prompt is missing or invalid.')
  }

  let response

  try {
    response = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',

        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'X-Title': 'EDVIA Learning Platform'
        },

        body: JSON.stringify({
          model: OPENROUTER_MODEL,

          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],

          max_tokens: maxTokens,
          temperature: 0.2,

          reasoning: {
            effort: 'none'
          }
        }),

        signal: AbortSignal.timeout(timeout)
      }
    )
  } catch (error) {
    if (
      error.name === 'TimeoutError' ||
      error.name === 'AbortError'
    ) {
      throw new Error(
        'AI request timed out. Please try again.'
      )
    }

    throw new Error(
      `OpenRouter connection failed: ${error.message}`
    )
  }

  const rawResponse = await response.text()

  let data

  try {
    data = JSON.parse(rawResponse)
  } catch {
    console.error(
      'OpenRouter invalid response:',
      rawResponse.substring(0, 2000)
    )

    throw new Error(
      'OpenRouter returned an invalid response.'
    )
  }

  if (!response.ok) {
    const apiMessage =
      data.error?.message ||
      `HTTP ${response.status}`

    console.error('OpenRouter API error:', apiMessage)

    if (response.status === 429) {
      throw new Error(
        'Free AI model rate limit reached. Please try again shortly.'
      )
    }

    throw new Error(
      `OpenRouter request failed: ${apiMessage}`
    )
  }

  const choice = data.choices?.[0]
  const message = choice?.message

  let generatedText = message?.content

  if (Array.isArray(generatedText)) {
    generatedText = generatedText
      .filter(item => item.type === 'text')
      .map(item => item.text || '')
      .join('')
  }

  if (
    typeof generatedText !== 'string' ||
    !generatedText.trim()
  ) {
    console.error(
      'OpenRouter response details:',
      JSON.stringify(data, null, 2).substring(0, 3000)
    )

    throw new Error(
      `AI returned no usable text. Finish reason: ${
        choice?.finish_reason || 'unknown'
      }.`
    )
  }

  if (choice.finish_reason === 'length') {
    throw new Error(
      'AI output reached the token limit. Reduce the response size or try again.'
    )
  }

  return generatedText.trim()
}

module.exports = {
  generateAIText
}
