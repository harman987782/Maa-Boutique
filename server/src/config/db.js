import mongoose from 'mongoose';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export const dbStatus = {
  connected: false,
  mode: 'in-memory-fallback',
  error: null,
};

/**
 * On Windows, Node's built-in DNS resolver sometimes cannot resolve
 * mongodb+srv:// SRV records because it uses 127.0.0.1 as the DNS server.
 * We fall back to PowerShell's Resolve-DnsName (which uses the OS resolver)
 * to convert the +srv URI into a standard mongodb:// URI with explicit hosts.
 */
async function resolveSrvToStandardUri(srvUri) {
  const parsed = new URL(srvUri);
  const host = parsed.hostname;
  const auth =
    parsed.username || parsed.password
      ? `${encodeURIComponent(parsed.username)}:${encodeURIComponent(parsed.password)}@`
      : '';
  const dbPath =
    parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '/maa_boutique';

  const psCmd = `
    try {
      $srv = Resolve-DnsName -Type SRV "_mongodb._tcp.${host}" -ErrorAction Stop |
             ForEach-Object { "$($_.NameTarget):$($_.Port)" };
      $txt = (Resolve-DnsName -Type TXT "${host}" -ErrorAction Stop |
              Select-Object -ExpandProperty Strings) -join "&";
      Write-Output ($srv -join ",");
      Write-Output $txt;
    } catch {
      Write-Error $_.Exception.Message;
      exit 1;
    }
  `;

  const { stdout } = await execFileAsync('powershell.exe', [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    psCmd,
  ]);

  const lines = stdout
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (!lines[0]) {
    throw new Error(`Could not resolve SRV records for ${host}`);
  }

  const hosts = lines[0];
  const txtParams = lines[1] || 'authSource=admin';

  const mergedParams = new URLSearchParams(txtParams);
  if (!mergedParams.has('retryWrites')) mergedParams.set('retryWrites', 'true');
  if (!mergedParams.has('w')) mergedParams.set('w', 'majority');
  mergedParams.set('ssl', 'true');

  return `mongodb://${auth}${hosts}${dbPath}?${mergedParams.toString()}`;
}

export async function connectDatabase() {
  const uri = (process.env.MONGODB_URI || '').trim();

  if (!uri) {
    dbStatus.connected = false;
    dbStatus.mode = 'in-memory-fallback';
    dbStatus.error = 'MONGODB_URI is not set in server/.env';
    console.warn('[DB] MONGODB_URI not set. Running in in-memory fallback mode.');
    return false;
  }

  const connectOptions = {
    dbName: 'maa_boutique',
    serverSelectionTimeoutMS: 15000,
  };

  // --- First attempt: use the URI exactly as configured ---
  try {
    await mongoose.connect(uri, connectOptions);
    dbStatus.connected = true;
    dbStatus.mode = 'mongodb';
    dbStatus.error = null;
    console.log('[DB] MongoDB Atlas connected successfully');
    console.log('[DB] Host:', mongoose.connection.host);
    return true;
  } catch (firstErr) {
    // --- Second attempt (Windows-only): resolve SRV via PowerShell ---
    const isSrvIssue =
      uri.startsWith('mongodb+srv://') &&
      (firstErr.message.includes('querySrv') ||
        firstErr.message.includes('ECONNREFUSED') ||
        firstErr.message.includes('ETIMEOUT') ||
        firstErr.message.includes('ENOTFOUND'));

    if (isSrvIssue && process.platform === 'win32') {
      console.warn(
        '[DB] Node DNS could not resolve SRV record. Trying Windows DNS fallback...'
      );
      try {
        const standardUri = await resolveSrvToStandardUri(uri);
        // Disconnect any partial state before retrying
        await mongoose.disconnect().catch(() => {});
        await mongoose.connect(standardUri, connectOptions);
        dbStatus.connected = true;
        dbStatus.mode = 'mongodb';
        dbStatus.error = null;
        console.log('[DB] MongoDB Atlas connected successfully');
        console.log('[DB] Host:', mongoose.connection.host);
        return true;
      } catch (fallbackErr) {
        dbStatus.connected = false;
        dbStatus.mode = 'in-memory-fallback';
        dbStatus.error = fallbackErr.message;
        console.error('[DB] MongoDB Atlas connection failed:', fallbackErr.message);
        console.warn('[DB] Running with in-memory fallback store.');
        return false;
      }
    }

    dbStatus.connected = false;
    dbStatus.mode = 'in-memory-fallback';
    dbStatus.error = firstErr.message;
    console.error('[DB] MongoDB Atlas connection failed:', firstErr.message);
    console.warn('[DB] Running with in-memory fallback store.');
    return false;
  }
}
