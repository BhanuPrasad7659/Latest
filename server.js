/**
 * CogMedi Hospital Management System - Local Development Server
 * A pure Node.js static file server with ZERO external dependencies.
 * Serves HTML, CSS, JS, SVG, and other assets on port 3000.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// Supported MIME types for static assets
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  // Parse request URL and translate to local path
  let filePath = '.' + req.url.split('?')[0]; // Strip query parameters
  if (filePath === './') {
    filePath = './index.html';
  }

  // Resolve absolute paths to prevent directory traversal security issues
  const absolutePath = path.resolve(filePath);
  const workspacePath = path.resolve('.');

  if (!absolutePath.startsWith(workspacePath)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Access Denied: Path is outside workspace bounds.');
    return;
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        // If file not found, serve a clean response or default to index.html for spa behavior
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 File Not Found</h1><p>The requested asset does not exist on the CogMedi server.</p>');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error: ' + error.code);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log('==================================================');
  console.log('  CogMedi Hospital Management System Local Server');
  console.log(`  Running at: http://localhost:${PORT}/`);
  console.log('  Press Ctrl+C to stop the server.');
  console.log('==================================================');
});
