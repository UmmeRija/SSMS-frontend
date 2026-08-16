import { getCollection, updateCollection } from '../data/db';
import { makeId } from '../utils/id';

export function listBills() {
  return getCollection('bills');
}

export function getBillsForFlat(flatId) {
  return getCollection('bills')
    .filter((b) => b.flatId === flatId)
    .sort((a, b) => new Date(b.period) - new Date(a.period));
}

export function payBill(billId) {
  return updateCollection('bills', (bills) =>
    bills.map((b) => (b.id === billId ? { ...b, paymentStatus: 'Paid', paidOn: new Date().toISOString() } : b))
  );
}

export function markOverdueBills() {
  const now = new Date();
  return updateCollection('bills', (bills) =>
    bills.map((b) => {
      if (b.paymentStatus === 'Unpaid' && new Date(b.dueDate) < now) {
        return { ...b, paymentStatus: 'Overdue' };
      }
      return b;
    })
  );
}

export function generateMonthlyBill(flatId, breakdown) {
  const water = breakdown?.water ?? 1200;
  const security = breakdown?.security ?? 3000;
  const repairs = breakdown?.repairs ?? 1500;
  const other = breakdown?.other ?? 2500;
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 14);

  const bill = {
    id: makeId('bill'),
    flatId,
    period: new Date().toISOString(),
    amountDue: water + security + repairs + other,
    dueDate: dueDate.toISOString(),
    paymentStatus: 'Unpaid',
    paidOn: null,
    breakdown: { water, security, repairs, other },
  };
  updateCollection('bills', (bills) => [bill, ...bills]);
  return bill;
}

export function collectionSummary() {
  const bills = getCollection('bills');
  const totalDue = bills.reduce((sum, b) => sum + b.amountDue, 0);
  const collected = bills.filter((b) => b.paymentStatus === 'Paid').reduce((sum, b) => sum + b.amountDue, 0);
  const overdue = bills.filter((b) => b.paymentStatus === 'Overdue').reduce((sum, b) => sum + b.amountDue, 0);
  const pending = totalDue - collected - overdue;
  return { totalDue, collected, overdue, pending };
}
