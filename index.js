const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PUBLIC_DIR = path.join(__dirname, 'public');
const SEED_DATA_FILE = path.join(__dirname, 'data', 'keepsake.json');
const DATA_FILE =
  process.env.DATA_FILE ||
  (process.env.RAILWAY_VOLUME_MOUNT_PATH
    ? path.join(process.env.RAILWAY_VOLUME_MOUNT_PATH, 'keepsake.json')
    : SEED_DATA_FILE);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function ensureDataFile(dataFile = DATA_FILE) {
  if (fs.existsSync(dataFile)) return;
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  if (dataFile !== SEED_DATA_FILE && fs.existsSync(SEED_DATA_FILE)) {
    fs.copyFileSync(SEED_DATA_FILE, dataFile);
  }
}

function readData(dataFile = DATA_FILE) {
  try {
    ensureDataFile(dataFile);
    const raw = fs.readFileSync(dataFile, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {
      profile: {
        honoreeName: 'Sis. Titilayo Adeetoke Nzenwa (née Onafujabi)',
        subtitle: 'Celebration of Grace, Joy & Faithful Love',
        datesLabel: 'Forever Cherished in Our Hearts',
        familySignature: 'The Nzenwa & Onafujabi Families',
        thankYouSalutation: 'Dearly Beloved Family, Friends & Well-Wishers,',
        thankYouMessage: '',
        scriptureRef: '1 Thessalonians 5:18',
        scriptureText: '"In every thing give thanks: for this is the will of God in Christ Jesus concerning you."',
        portraitDataUrl: ''
      },
      blessingsCount: 0,
      memoryHearts: { joy: 0, faith: 0, hospitality: 0, legacy: 0 },
      candles: [],
      tributes: []
    };
  }
}

function writeData(data, dataFile = DATA_FILE) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf8');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 2_500_000) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeText(value, maxLen = 600) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function createAppServer({ dataFile = DATA_FILE, publicDir = PUBLIC_DIR } = {}) {
  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname === '/api/state' && req.method === 'GET') {
      return sendJson(res, 200, readData(dataFile));
    }

    if (pathname === '/api/candles' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req, 32_000);
        const name = sanitizeText(body.name, 80);
        const message = sanitizeText(body.message, 240);
        const allowedColors = new Set(['purple', 'gold', 'white']);
        const color = allowedColors.has(body.color) ? body.color : 'purple';

        if (!name || !message) {
          return sendJson(res, 400, { error: 'Please provide both your name and a brief prayer or dedication.' });
        }

        const data = readData(dataFile);
        const candle = {
          id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          message,
          color,
          createdAt: new Date().toISOString()
        };
        data.candles.unshift(candle);
        data.candles = data.candles.slice(0, 120);
        writeData(data, dataFile);
        return sendJson(res, 201, { candle, totalCandles: data.candles.length });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (pathname === '/api/tributes' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req, 32_000);
        const author = sanitizeText(body.author, 80);
        const message = sanitizeText(body.message, 600);
        const allowedRel = new Set(['Family', 'Church Family', 'Friends', 'Colleagues & Neighbors']);
        const relationship = allowedRel.has(body.relationship) ? body.relationship : 'Friends';

        if (!author || !message) {
          return sendJson(res, 400, { error: 'Please enter your name and message.' });
        }

        const data = readData(dataFile);
        const tribute = {
          id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          author,
          relationship,
          message,
          createdAt: new Date().toISOString()
        };
        data.tributes.unshift(tribute);
        data.tributes = data.tributes.slice(0, 200);
        writeData(data, dataFile);
        return sendJson(res, 201, { tribute, totalTributes: data.tributes.length });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (pathname.startsWith('/api/tributes/') && req.method === 'DELETE') {
      const id = pathname.slice('/api/tributes/'.length);
      const data = readData(dataFile);
      const before = data.tributes.length;
      data.tributes = data.tributes.filter((t) => t.id !== id);
      if (data.tributes.length === before) {
        return sendJson(res, 404, { error: 'Tribute not found.' });
      }
      writeData(data, dataFile);
      return sendJson(res, 200, { removedId: id, totalTributes: data.tributes.length });
    }

    if (pathname.startsWith('/api/candles/') && req.method === 'DELETE') {
      const id = pathname.slice('/api/candles/'.length);
      const data = readData(dataFile);
      const before = data.candles.length;
      data.candles = data.candles.filter((c) => c.id !== id);
      if (data.candles.length === before) {
        return sendJson(res, 404, { error: 'Candle not found.' });
      }
      writeData(data, dataFile);
      return sendJson(res, 200, { removedId: id, totalCandles: data.candles.length });
    }

    if (pathname === '/api/bless' && req.method === 'POST') {
      const data = readData(dataFile);
      data.blessingsCount = (Number(data.blessingsCount) || 0) + 1;
      writeData(data, dataFile);
      return sendJson(res, 200, { blessingsCount: data.blessingsCount });
    }

    if (pathname === '/api/memories/heart' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req, 4096);
        const allowedKeys = new Set(['joy', 'faith', 'hospitality', 'legacy']);
        if (!allowedKeys.has(body.key)) {
          return sendJson(res, 400, { error: 'Unknown memory card.' });
        }
        const data = readData(dataFile);
        data.memoryHearts = data.memoryHearts || {};
        data.memoryHearts[body.key] = (Number(data.memoryHearts[body.key]) || 0) + 1;
        writeData(data, dataFile);
        return sendJson(res, 200, { memoryHearts: data.memoryHearts });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (pathname === '/api/profile' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req, 2_200_000);
        const data = readData(dataFile);
        const nextProfile = { ...data.profile };

        if (body.honoreeName !== undefined) nextProfile.honoreeName = sanitizeText(body.honoreeName, 120) || nextProfile.honoreeName;
        if (body.subtitle !== undefined) nextProfile.subtitle = sanitizeText(body.subtitle, 160);
        if (body.datesLabel !== undefined) nextProfile.datesLabel = sanitizeText(body.datesLabel, 120);
        if (body.familySignature !== undefined) nextProfile.familySignature = sanitizeText(body.familySignature, 140);
        if (body.thankYouSalutation !== undefined) nextProfile.thankYouSalutation = sanitizeText(body.thankYouSalutation, 160);
        if (body.thankYouMessage !== undefined) nextProfile.thankYouMessage = sanitizeText(body.thankYouMessage, 2500);
        if (body.scriptureRef !== undefined) nextProfile.scriptureRef = sanitizeText(body.scriptureRef, 80);
        if (body.scriptureText !== undefined) nextProfile.scriptureText = sanitizeText(body.scriptureText, 400);
        if (typeof body.portraitDataUrl === 'string') {
          if (body.portraitDataUrl === '' || /^data:image\/(png|jpeg|jpg|webp);base64,/.test(body.portraitDataUrl)) {
            nextProfile.portraitDataUrl = body.portraitDataUrl;
          }
        }

        data.profile = nextProfile;
        writeData(data, dataFile);
        return sendJson(res, 200, { profile: data.profile });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // Static file serving
    const safeRelative = path.normalize(pathname === '/' ? '/index.html' : pathname).replace(/^(\.\.[/\\])+/, '');
    const filePath = path.join(publicDir, safeRelative);

    if (!filePath.startsWith(publicDir)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        const fallback = path.join(publicDir, 'index.html');
        fs.readFile(fallback, (fallbackErr, content) => {
          if (fallbackErr) {
            res.writeHead(404);
            res.end('Not found');
            return;
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(content);
        });
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const server = createAppServer();
  server.listen(port, () => {
    console.log(`Purple Tribute & Thank-You Keepsake running at http://localhost:${port}`);
  });
}

module.exports = { createAppServer, readData, writeData };
