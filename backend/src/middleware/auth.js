import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { HttpError } from '../errors.js'

export function signAdminToken(adminId) {
  return jwt.sign({ sub: String(adminId), role: 'owner' }, config.jwtSecret, {
    expiresIn: '12h',
  })
}

function readToken(req) {
  const header = req.headers.authorization || ''
  return header.startsWith('Bearer ') ? header.slice(7) : ''
}

// Only the owner can call this route.
export function requireAdmin(req, res, next) {
  const token = readToken(req)
  if (!token) return next(new HttpError(401, 'Please log in.'))
  try {
    req.admin = jwt.verify(token, config.jwtSecret)
    return next()
  } catch {
    return next(new HttpError(401, 'Please log in again.'))
  }
}

// Sets req.isAdmin = true when a valid owner token is sent. Never rejects.
export function optionalAdmin(req, res, next) {
  try {
    req.isAdmin = Boolean(jwt.verify(readToken(req), config.jwtSecret))
  } catch {
    req.isAdmin = false
  }
  next()
}
