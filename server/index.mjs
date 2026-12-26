import { createServer } from 'node:http'
import { createEnquiryHandler } from './enquiry.mjs'

const enquiry = createEnquiryHandler()
createServer((request, response) => {
  if (request.url?.split('?')[0] === '/api/enquiry') return void enquiry(request, response)
  response.writeHead(404); response.end()
}).listen(Number(process.env.PORT || 3001), '127.0.0.1')
