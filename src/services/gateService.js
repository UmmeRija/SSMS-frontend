import { getCollection, updateCollection } from '../data/db';
import { makeId } from '../utils/id';
import { findByPassCode, markPassUsed, isPassExpired } from './visitorService';

export function listGateLogs() {
  return getCollection('gateLogs').sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn));
}

export function logWalkIn({ name, phone, vehicleNumber, flatId, type }) {
  const entry = {
    id: makeId('g'),
    visitorId: null,
    name,
    phone,
    vehicleNumber: vehicleNumber || '—',
    flatId,
    type: type || 'Guest',
    checkIn: new Date().toISOString(),
    checkOut: null,
    overstay: false,
  };
  updateCollection('gateLogs', (logs) => [entry, ...logs]);
  return entry;
}

export function checkOutVisitor(gateLogId) {
  updateCollection('gateLogs', (logs) =>
    logs.map((g) => (g.id === gateLogId ? { ...g, checkOut: new Date().toISOString() } : g))
  );
}

// Returns { ok, reason, pass } - verification result for a code typed/scanned at the gate
export function verifyPassCode(code) {
  const pass = findByPassCode(code);
  if (!pass) {
    return { ok: false, reason: 'No pass found with that code' };
  }
  if (pass.status === 'Used') {
    return { ok: false, reason: 'This pass has already been used', pass };
  }
  if (isPassExpired(pass)) {
    return { ok: false, reason: 'This pass has expired', pass };
  }

  markPassUsed(pass.id);
  const entry = {
    id: makeId('g'),
    visitorId: pass.id,
    name: pass.name,
    phone: pass.phone,
    vehicleNumber: pass.vehicleNumber,
    flatId: pass.flatId,
    type: pass.purpose,
    checkIn: new Date().toISOString(),
    checkOut: null,
    overstay: false,
  };
  updateCollection('gateLogs', (logs) => [entry, ...logs]);

  return { ok: true, pass, entry };
}

export function flagOverstay(gateLogId, overstay = true) {
  updateCollection('gateLogs', (logs) =>
    logs.map((g) => (g.id === gateLogId ? { ...g, overstay } : g))
  );
}

export function overstayAlerts() {
  return getCollection('gateLogs').filter((g) => g.overstay && !g.checkOut);
}
