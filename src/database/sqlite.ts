import type { SQLiteDatabase } from 'expo-sqlite';
import { DEFAULT_ASSETS, DEFAULT_LOGS, DEFAULT_RACKS } from './demoData';
import type { Asset, AssetStatus, LogType, OperationLog, Rack } from '@/types';

export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS assets (
      code TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      serial TEXT NOT NULL,
      hostname TEXT NOT NULL,
      holder TEXT NOT NULL,
      dept TEXT NOT NULL,
      rackLoc TEXT NOT NULL,
      status TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS racks_json (
      id TEXT PRIMARY KEY NOT NULL,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS logs (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      rack TEXT NOT NULL,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      qty INTEGER NOT NULL,
      actor TEXT NOT NULL,
      note TEXT NOT NULL,
      time TEXT NOT NULL,
      createdAt INTEGER NOT NULL
    );
  `);

  const countRow = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM assets');
  if (!countRow || countRow.cnt === 0) {
    await seedDemoData(db);
  }
}

export async function seedDemoData(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync('DELETE FROM assets; DELETE FROM racks_json; DELETE FROM logs;');

    for (const a of DEFAULT_ASSETS) {
      await db.runAsync(
        'INSERT INTO assets (code, name, serial, hostname, holder, dept, rackLoc, status, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [a.code, a.name, a.serial, a.hostname, a.holder, a.dept, a.rackLoc, a.status, a.updatedAt]
      );
    }

    for (const r of DEFAULT_RACKS) {
      await db.runAsync('INSERT INTO racks_json (id, data) VALUES (?, ?)', [r.id, JSON.stringify(r)]);
    }

    const now = Date.now();
    for (let i = 0; i < DEFAULT_LOGS.length; i++) {
      const l = DEFAULT_LOGS[i];
      await db.runAsync(
        'INSERT INTO logs (id, type, rack, code, name, qty, actor, note, time, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [l.id, l.type, l.rack, l.code, l.name, l.qty, l.actor, l.note, l.time, now - i * 1000]
      );
    }
  });
}

export function nowLabel(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export async function getLocalAssets(db: SQLiteDatabase): Promise<Asset[]> {
  return await db.getAllAsync<Asset>('SELECT * FROM assets');
}

export async function getLocalRacks(db: SQLiteDatabase): Promise<Rack[]> {
  const rows = await db.getAllAsync<{ id: string; data: string }>('SELECT id, data FROM racks_json ORDER BY id ASC');
  return rows.map((r) => JSON.parse(r.data) as Rack);
}

export async function getLocalLogs(db: SQLiteDatabase): Promise<OperationLog[]> {
  return await db.getAllAsync<OperationLog>('SELECT id, type, rack, code, name, qty, actor, note, time FROM logs ORDER BY createdAt DESC');
}

export async function updateLocalAssetStatus(
  db: SQLiteDatabase,
  code: string,
  newStatus: AssetStatus,
  actor: string,
  oldLabel: string,
  newLabel: string
): Promise<void> {
  const asset = await db.getFirstAsync<Asset>('SELECT * FROM assets WHERE code = ?', [code]);
  if (!asset) throw new Error('Không tìm thấy tài sản');

  let rackLoc = asset.rackLoc;
  let dept = asset.dept;
  if (newStatus === 'pending' && !rackLoc) {
    rackLoc = 'A-01';
    dept = 'Kho IT';
  }
  if (newStatus === 'using') {
    rackLoc = '';
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE assets SET status = ?, holder = ?, rackLoc = ?, dept = ?, updatedAt = ? WHERE code = ?',
      [newStatus, actor, rackLoc, dept, 'Vừa xong', code]
    );
    const logId = `LOG-${Math.floor(1000 + Math.random() * 8999)}`;
    await db.runAsync(
      'INSERT INTO logs (id, type, rack, code, name, qty, actor, note, time, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [logId, 'STATUS', rackLoc || '-', asset.code, asset.name, 1, actor, `${oldLabel} → ${newLabel}`, nowLabel(), Date.now()]
    );
  });
}

export async function executeLocalRackTransaction(
  db: SQLiteDatabase,
  params: { rackId: string; binCode: string; sku: string; action: 'PICK' | 'RETURN'; actor: string; note: string }
): Promise<void> {
  const row = await db.getFirstAsync<{ data: string }>('SELECT data FROM racks_json WHERE id = ?', [params.rackId]);
  if (!row) throw new Error('Không tìm thấy kệ');

  const rack = JSON.parse(row.data) as Rack;
  const bin = rack.bins.find((b) => b.code === params.binCode);
  const item = bin?.items.find((i) => i.sku === params.sku);
  if (!bin || !item) throw new Error('Không tìm thấy thiết bị trong ô kệ');

  if (params.action === 'PICK' && item.qty <= 0) {
    throw new Error(`Ô ${params.binCode} đã hết ${item.name}!`);
  }

  item.qty += params.action === 'PICK' ? -1 : 1;

  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE racks_json SET data = ? WHERE id = ?', [JSON.stringify(rack), rack.id]);

    const linkedAsset = await db.getFirstAsync<Asset>('SELECT * FROM assets WHERE code = ?', [item.sku]);
    if (linkedAsset) {
      if (params.action === 'PICK') {
        await db.runAsync(
          'UPDATE assets SET rackLoc = ?, status = ?, holder = ?, updatedAt = ? WHERE code = ?',
          ['', 'using', params.actor, 'Vừa xong', linkedAsset.code]
        );
      } else {
        await db.runAsync(
          'UPDATE assets SET rackLoc = ?, status = ?, holder = ?, updatedAt = ? WHERE code = ?',
          [params.binCode, 'pending', `Kệ ${params.binCode}`, 'Vừa xong', linkedAsset.code]
        );
      }
    }

    const logId = `LOG-${Math.floor(1000 + Math.random() * 8999)}`;
    await db.runAsync(
      'INSERT INTO logs (id, type, rack, code, name, qty, actor, note, time, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [logId, params.action as LogType, params.binCode, item.sku, item.name, 1, params.actor, params.note, nowLabel(), Date.now()]
    );
  });
}
