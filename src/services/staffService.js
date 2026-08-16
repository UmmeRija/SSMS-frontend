import { getCollection } from '../data/db';

export function listStaff() {
  return getCollection('staff');
}

export function getEmergencyContacts() {
  return getCollection('emergencyContacts');
}
