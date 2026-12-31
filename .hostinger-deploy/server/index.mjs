import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import nodemailer from 'nodemailer'
import { createEnquiryHandler } from './enquiry.mjs'

const transport = nodemailer.createTransport({ host: 'smtp.hostinger.com', port: 465, secure: true, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }, connectionTimeout: 15000, socketTimeout: 30000 })
const enquiry = createEnquiryHandler({ smtpSend: message => transport.sendMail(message) })
const root = resolve('dist')
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' }

createServer(async (request, response) => {
  const path = request.url?.split('?')[0] ?? '/'
  if (path === '/api/enquiry') return void enquiry(request, response)
  if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405); return response.end() }
  let decoded
  try { decoded = decodeURIComponent(path) } catch { response.writeHead(400); return response.end() }
  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '')
  const filename = resolve(root, relative)
  if (!filename.startsWith(root + sep)) { response.writeHead(404); return response.end() }
  try {
    const isRoute = !extname(filename)
    const content = await readFile(isRoute ? resolve(root, 'index.html') : filename)
    response.writeHead(200, { 'Content-Type': isRoute ? mime['.html'] : (mime[extname(filename).toLowerCase()] ?? 'application/octet-stream'), 'X-Content-Type-Options': 'nosniff' })
    response.end(request.method === 'HEAD' ? undefined : content)
  } catch { response.writeHead(404); response.end() }
}).listen(Number(process.env.PORT || 3001), '0.0.0.0')
