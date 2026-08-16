import { getCollection, updateCollection } from '../data/db';
import { makeId } from '../utils/id';

export function listResidents() {
  return getCollection('residents');
}

export function getResidentByUserId(userId) {
  return getCollection('residents').find((r) => r.userId === userId) || null;
}

export function getResidentById(residentId) {
  return getCollection('residents').find((r) => r.id === residentId) || null;
}

export function getFlat(flatId) {
  return getCollection('flats').find((f) => f.id === flatId) || null;
}

export function listFlats() {
  return getCollection('flats');
}

export function listResidentsWithFlats() {
  const flats = listFlats();
  return listResidents().map((r) => ({ ...r, flat: flats.find((f) => f.id === r.flatId) || null }));
}

export function updateResidentProfile(residentId, patch) {
  updateCollection('residents', (rows) => rows.map((r) => (r.id === residentId ? { ...r, ...patch } : r)));
}

export function onboardResident({ name, phone, email, flatId, tenant, username, password }) {
  const residentId = makeId('r');
  const userId = makeId('u');

  updateCollection('users', (rows) => [
    ...rows,
    { id: userId, username, password, role: 'resident', name, flatId, phone },
  ]);
  updateCollection('residents', (rows) => [
    ...rows,
    { id: residentId, userId, flatId, name, phone, email, vehicleNumber: '', tenant: !!tenant, emergencyContact: { name: '', phone: '', relation: '' }, familyMembers: [] },
  ]);
  return residentId;
}

export function offboardResident(residentId) {
  const resident = getResidentById(residentId);
  updateCollection('residents', (rows) => rows.filter((r) => r.id !== residentId));
  if (resident) {
    updateCollection('users', (rows) => rows.filter((u) => u.id !== resident.userId));
  }
}
