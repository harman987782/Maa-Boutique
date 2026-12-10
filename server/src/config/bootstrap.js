import dns from 'node:dns/promises';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env before any database module is initialized
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Check Node.js DNS servers and configure public resolvers if needed (e.g. Windows 127.0.0.1 default)
const initialServers = dns.getServers();
if (initialServers.length === 0 || (initialServers.length === 1 && initialServers[0] === '127.0.0.1')) {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
  console.log('[DNS] Node default DNS was', initialServers, '-> configured to ["1.1.1.1", "8.8.8.8"]');
} else {
  console.log('[DNS] Active Node DNS servers:', initialServers);
}
