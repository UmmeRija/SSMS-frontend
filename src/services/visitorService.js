import { getCollection, updateCollection } from '../data/db';
import { makeId, gatePassCode } from '../utils/id';

export function listVisitors() {
  return getCollection('visitors');
}

export function getVisitorsForFlat(flatId) {
  return getCollection('visitors')
    .filter((v) => v.flatId === flatId)
    .sort((a, b) => new Date(b.validFrom) - new Date(a.validFrom));
}

export function createVisitorPass({ flatId, name, phone, vehicleNumber, purpose, validFrom, validTo }) {
  const pass = {
    id: makeId('v'),
    flatId,
    name,
    phone,
    vehicleNumber: vehicleNumber || '—',
    purpose,
    passCode: gatePassCode(),
    validFrom,
    validTo,
    status: 'Active',
  };
  updateCollection('visitors', (visitors) => [pass, ...visitors]);
  return pass;
}

export function findByPassCode(code) {
  return getCollection('visitors').find((v) => v.passCode === code.trim());
}

export function markPassUsed(visitorId) {
  updateCollection('visitors', (visitors) =>
    visitors.map((v) => (v.id === visitorId ? { ...v, status: 'Used' } : v))
  );
}

export function isPassExpired(pass) {
  return new Date(pass.validTo) < new Date();
}
