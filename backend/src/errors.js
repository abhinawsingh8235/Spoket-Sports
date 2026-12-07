// One error shape for the whole API: { "error": "message for the user" }

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message })
  }
  if (err?.name === 'ZodError') {
    return res.status(400).json({ error: err.issues[0]?.message || 'Please check the form.' })
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request is not valid JSON.' })
  }
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Photo must be 5 MB or smaller.' })
  }
  if (err?.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ error: 'Send one photo only.' })
  }

  console.error(err)
  return res.status(500).json({ error: 'Something went wrong. Please try again.' })
}
