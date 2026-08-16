import { getCollection, updateCollection } from '../data/db';
import { makeId } from '../utils/id';

export function listAmenities() {
  return getCollection('amenities');
}

export function listBookings() {
  return getCollection('bookings');
}

export function getBookingsForResident(residentId) {
  return listBookings()
    .filter((b) => b.residentId === residentId)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

export function getBookingsForAmenityAndDate(amenityId, dateStr) {
  const day = new Date(dateStr).toDateString();
  return listBookings().filter((b) => b.amenityId === amenityId && new Date(b.date).toDateString() === day && b.status !== 'Cancelled');
}

export function isSlotTaken(amenityId, dateStr, slot) {
  return getBookingsForAmenityAndDate(amenityId, dateStr).some((b) => b.slot === slot);
}

export function createBooking({ amenityId, flatId, residentId, date, slot }) {
  if (isSlotTaken(amenityId, date, slot)) {
    return { ok: false, error: 'That slot was just taken, pick another one' };
  }
  const booking = {
    id: makeId('bk'),
    amenityId,
    flatId,
    residentId,
    date,
    slot,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  };
  updateCollection('bookings', (rows) => [booking, ...rows]);
  return { ok: true, booking };
}

export function cancelBooking(bookingId) {
  updateCollection('bookings', (rows) => rows.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b)));
}
