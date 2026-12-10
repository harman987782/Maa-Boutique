import mongoose from 'mongoose';
import dns from 'node:dns/promises';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export const dbStatus = {
  connected: false,
  mode: 'in-memory-fallback',
  error: null,
};

function buildStandardUri(parsed, hosts, txtParams) {
  const username = parsed.username
    ? encodeURIComponent(decodeURIComponent(parsed.username))
    : '';
  const password = parsed.password
    ? encodeURIComponent(decodeURIComponent(parsed.password))
    : '';
  const auth = username || password ? `${username}:${password}@` : '';
  const dbPath =
    parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '/maa_boutique';

  const mergedParams = new URLSearchParams(txtParams || 'authSource=admin');
  if (parsed.search) {
    for (const [k, v] of new URLSearchParams(parsed.search.slice(1))) {
      mergedParams.set(k, v);
    }
  }
  mergedParams.set('ssl', 'true');
  if (!mergedParams.has('retryWrites')) mergedParams.set('retryWrites', 'true');
  if (!mergedParams.has('w')) mergedParams.set('w', 'majority');

  return `mongodb://${auth}${hosts}${dbPath}?${mergedParams.toString()}`;
}

async function resolveViaGoogleDoH(host) {
  const srvRes = await fetch(
    `https://dns.google/resolve?name=${encodeURIComponent(`_mongodb._tcp.${host}`)}&type=SRV`
  );
  const srvJson = await srvRes.json();
  if (srvJson.Status === 3 || !srvJson.Answer?.length) {
    throw new Error(
      `DNS SRV lookup returned NXDOMAIN for "_mongodb._tcp.${host}". Verify the cluster exists and is active in MongoDB Atlas, or copy the Standard connection string (mongodb://) from Atlas -> Connect -> Drivers.`
    );
  }

  const hosts = srvJson.Answer.map((ans) => {
    const parts = ans.data.trim().split(/\s+/);
    const port = parts[2] || '27017';
    const target = (parts[3] || '').replace(/\.$/, '');
    return `${target}:${port}`;
  })
    .filter(Boolean)
    .join(',');

  let txtParams = 'authSource=admin';
  const txtRes = await fetch(
    `https://dns.google/resolve?name=${encodeURIComponent(host)}&type=TXT`
  );
  const txtJson = await txtRes.json();
  if (txtJson.Answer?.length) {
    txtParams = txtJson.Answer.map((a) => a.data.replace(/^"|"$/g, '')).join('&');
  }

  return { hosts, txtParams };
}

async function resolveSrvToStandardUri(srvUri) {
  const parsed = new URL(srvUri);
  const host = parsed.hostname;

  if (process.platform === 'win32') {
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
    try {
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
      if (lines[0]) {
        return buildStandardUri(parsed, lines[0], lines[1]);
      }
    } catch {
      // Fall through to authoritative DoH lookup
    }
  }

  const { hosts, txtParams } = await resolveViaGoogleDoH(host);
  return buildStandardUri(parsed, hosts, txtParams);
}

async function runSrvDiagnostics(host) {
  try {
    const records = await dns.resolveSrv(`_mongodb._tcp.${host}`);
    console.log(
      `[DNS] Node SRV resolved _mongodb._tcp.${host} -> ${records.map((r) => `${r.name}:${r.port}`).join(', ')}`
    );
    return { ok: true };
  } catch (err) {
    console.warn(`[DNS] Node SRV lookup failed for _mongodb._tcp.${host} (${err.code || err.message}).`);
    return { ok: false, error: err };
  }
}

function formatMongoError(err) {
  const serverErrors = [];
  if (err?.reason?.servers) {
    for (const [addr, desc] of err.reason.servers) {
      if (desc?.error?.message) {
        serverErrors.push(`${addr}: ${desc.error.message}`);
      }
    }
  }
  if (serverErrors.length > 0) {
    return `${err.message} (${serverErrors[0]})`;
  }
  return err?.message || 'Unknown MongoDB connection error';
}

export async function connectDatabase() {
  const uri = (process.env.MONGODB_URI || '').trim();

  if (!uri) {
    dbStatus.connected = false;
    dbStatus.mode = 'in-memory-fallback';
    dbStatus.error = 'MONGODB_URI is not set in server/.env';
    console.error('[DB] MONGODB_URI is not configured in server/.env.');
    console.warn('[DB] Running with in-memory fallback store.');
    return false;
  }

  let parsedUri = null;
  try {
    parsedUri = new URL(uri);
  } catch {
    dbStatus.connected = false;
    dbStatus.mode = 'in-memory-fallback';
    dbStatus.error = 'Invalid MONGODB_URI format in server/.env';
    console.error('[DB] Invalid MONGODB_URI format in server/.env.');
    console.warn('[DB] Running with in-memory fallback store.');
    return false;
  }

  const host = parsedUri.hostname;
  const hasExplicitDbName =
    parsedUri.pathname && parsedUri.pathname.replace(/\//g, '').length > 0;
  const targetDbName = hasExplicitDbName
    ? parsedUri.pathname.replace(/\//g, '')
    : 'maa_boutique';

  console.log(`[DB] Attempting connection to cluster "${host}" (database: "${targetDbName}")...`);

  if (uri.startsWith('mongodb+srv://')) {
    await runSrvDiagnostics(host);
  }

  const connectOptions = {
    ...(hasExplicitDbName ? {} : { dbName: 'maa_boutique' }),
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
  };

  try {
    await mongoose.connect(uri, connectOptions);
    dbStatus.connected = true;
    dbStatus.mode = 'mongodb';
    dbStatus.error = null;
    console.log('[DB] MongoDB Atlas connected successfully');
    console.log('[DB] Host:', mongoose.connection.host);
    return true;
  } catch (firstErr) {
    const isSrvIssue =
      uri.startsWith('mongodb+srv://') &&
      (firstErr.message.includes('querySrv') ||
        firstErr.message.includes('ECONNREFUSED') ||
        firstErr.message.includes('ETIMEOUT') ||
        firstErr.message.includes('ENOTFOUND'));

    if (isSrvIssue) {
      console.warn(
        '[DB] Retrying via system DNS / DoH SRV resolution...'
      );
      try {
        const standardUri = await resolveSrvToStandardUri(uri);
        await mongoose.disconnect().catch(() => {});
        await mongoose.connect(standardUri, connectOptions);
        dbStatus.connected = true;
        dbStatus.mode = 'mongodb';
        dbStatus.error = null;
        console.log('[DB] MongoDB Atlas connected successfully');
        console.log('[DB] Host:', mongoose.connection.host);
        return true;
      } catch (fallbackErr) {
        const detail = formatMongoError(fallbackErr);
        dbStatus.connected = false;
        dbStatus.mode = 'in-memory-fallback';
        dbStatus.error = detail;
        console.error('[DB] MongoDB Atlas is DISCONNECTED:', detail);
        console.warn(
          '[DB] Tip: If SRV DNS lookup keeps failing, copy the Standard connection string (mongodb://...) from MongoDB Atlas -> Connect -> Drivers into server/.env.'
        );
        console.warn('[DB] Running with in-memory fallback store.');
        return false;
      }
    }

    const detail = formatMongoError(firstErr);
    dbStatus.connected = false;
    dbStatus.mode = 'in-memory-fallback';
    dbStatus.error = detail;
    console.error('[DB] MongoDB Atlas is DISCONNECTED:', detail);
    console.warn('[DB] Running with in-memory fallback store.');
    return false;
  }
}
