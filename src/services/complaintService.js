import { getCollection, updateCollection } from '../data/db';
import { makeId } from '../utils/id';

export function listComplaints() {
  return getCollection('complaints').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getComplaintsForResident(residentId) {
  return listComplaints().filter((c) => c.residentId === residentId);
}

export function createComplaint({ residentId, flatId, category, description, photo }) {
  const complaint = {
    id: makeId('c'),
    residentId,
    flatId,
    category,
    description,
    photo: photo || null,
    status: 'Pending',
    assignedTo: null,
    createdAt: new Date().toISOString(),
    history: [{ ts: new Date().toISOString(), note: 'Ticket raised by resident', status: 'Pending' }],
  };
  updateCollection('complaints', (rows) => [complaint, ...rows]);
  return complaint;
}

export function assignComplaint(complaintId, staffId, staffName) {
  updateCollection('complaints', (rows) =>
    rows.map((c) =>
      c.id === complaintId
        ? {
            ...c,
            assignedTo: staffId,
            status: c.status === 'Pending' ? 'In-Progress' : c.status,
            history: [...c.history, { ts: new Date().toISOString(), note: `Assigned to ${staffName}`, status: 'In-Progress' }],
          }
        : c
    )
  );
}

export function updateComplaintStatus(complaintId, status, note) {
  updateCollection('complaints', (rows) =>
    rows.map((c) =>
      c.id === complaintId
        ? { ...c, status, history: [...c.history, { ts: new Date().toISOString(), note: note || `Marked ${status}`, status }] }
        : c
    )
  );
}
