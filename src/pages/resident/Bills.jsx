import { useEffect, useState } from 'react';
import {
  Receipt,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Eye,
  Clock,
  Check,
  Building,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getResidentByUserId,
  getFlat,
} from '../../services/residentService';
import {
  payBill,
  markOverdueBills,
} from '../../services/billingService';
import { useCollection } from '../../hooks/useCollection';
import StatCard from '../../components/ui/StatCard';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';
import { formatPKR, formatDate } from '../../utils/format';

export default function Bills() {
  const { user } = useAuth();

  const residents = useCollection('residents');
  const flats = useCollection('flats');
  const allBills = useCollection('bills');

  const resident =
    residents.find((r) => r.userId === user?.id) || getResidentByUserId(user?.id);
  const flat =
    flats.find((f) => f.id === resident?.flatId) ||
    (resident?.flatId ? getFlat(resident.flatId) : null);

  const [selectedBill, setSelectedBill] = useState(null);
  const [payingBillId, setPayingBillId] = useState(null);
  const [successToast, setSuccessToast] = useState('');

  // Call markOverdueBills on mount to ensure statuses are updated
  useEffect(() => {
    markOverdueBills();
  }, []);

  // Filter bills for resident flat and sort by period descending
  const residentBills = allBills
    .filter((b) => b.flatId === (resident?.flatId || user?.flatId))
    .sort((a, b) => new Date(b.period) - new Date(a.period));

  // Summary calculations
  const totalPaid = residentBills
    .filter((b) => b.paymentStatus === 'Paid')
    .reduce((sum, b) => sum + (b.amountDue || 0), 0);

  const totalOutstanding = residentBills
    .filter((b) => b.paymentStatus === 'Unpaid' || b.paymentStatus === 'Overdue')
    .reduce((sum, b) => sum + (b.amountDue || 0), 0);

  const overdueAmount = residentBills
    .filter((b) => b.paymentStatus === 'Overdue')
    .reduce((sum, b) => sum + (b.amountDue || 0), 0);

  function handlePayBill(billId) {
    setPayingBillId(billId);
    setTimeout(() => {
      payBill(billId);
      setPayingBillId(null);
      setSuccessToast('Bill payment processed successfully!');
      setTimeout(() => setSuccessToast(''), 4000);

      // If breakdown modal is open for this bill, update its status
      if (selectedBill && selectedBill.id === billId) {
        setSelectedBill((prev) =>
          prev
            ? {
                ...prev,
                paymentStatus: 'Paid',
                paidOn: new Date().toISOString(),
              }
            : null
        );
      }
    }, 450);
  }

  function formatPeriodMonth(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance Bills"
        description={`View utility breakdown, track monthly payments, and settle dues for Flat ${
          flat?.number || '—'
        }.`}
      />

      {successToast && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Summary Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Paid"
          value={formatPKR(totalPaid)}
          icon={CheckCircle2}
          tone="brand"
          hint="Completed payments"
        />
        <StatCard
          label="Total Outstanding"
          value={formatPKR(totalOutstanding)}
          icon={Clock}
          tone={totalOutstanding > 0 ? 'warning' : 'neutral'}
          hint="Pending balance"
        />
        <StatCard
          label="Overdue Amount"
          value={formatPKR(overdueAmount)}
          icon={AlertCircle}
          tone={overdueAmount > 0 ? 'danger' : 'neutral'}
          hint={
            overdueAmount > 0
              ? 'Past due date - action required'
              : 'No overdue bills'
          }
        />
      </div>

      {/* Bills List / Table */}
      <Card>
        <CardHeader
          title="Billing History"
          subtitle={`Showing all issued bills for Flat ${flat?.number || '—'}`}
        />
        <CardBody className="p-0">
          {residentBills.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Receipt}
                title="No bills found"
                description="There are no maintenance bills generated for your flat yet."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-ink-700">
                <thead className="border-b border-ink-100 bg-ink-50/70 text-xs font-semibold uppercase tracking-wider text-ink-500">
                  <tr>
                    <th className="px-5 py-3">Billing Period</th>
                    <th className="px-5 py-3">Amount Due</th>
                    <th className="px-5 py-3">Due Date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Paid Date</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {residentBills.map((bill) => {
                    const isPaid = bill.paymentStatus === 'Paid';
                    const isPaying = payingBillId === bill.id;

                    return (
                      <tr
                        key={bill.id}
                        className="transition hover:bg-ink-50/50"
                      >
                        <td className="px-5 py-4 font-medium text-ink-900">
                          {formatPeriodMonth(bill.period)}
                        </td>
                        <td className="px-5 py-4 font-semibold text-ink-900">
                          {formatPKR(bill.amountDue)}
                        </td>
                        <td className="px-5 py-4 text-ink-600">
                          {formatDate(bill.dueDate)}
                        </td>
                        <td className="px-5 py-4">
                          <Badge>{bill.paymentStatus}</Badge>
                        </td>
                        <td className="px-5 py-4 text-ink-500">
                          {bill.paidOn ? formatDate(bill.paidOn) : '—'}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setSelectedBill(bill)}
                            >
                              <Eye size={14} /> Breakdown
                            </Button>

                            {!isPaid && (
                              <Button
                                variant="primary"
                                size="sm"
                                disabled={isPaying}
                                onClick={() => handlePayBill(bill.id)}
                              >
                                {isPaying ? (
                                  'Processing…'
                                ) : (
                                  <>
                                    <CreditCard size={14} /> Pay Now
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Bill Breakdown Modal */}
      <Modal
        open={Boolean(selectedBill)}
        onClose={() => setSelectedBill(null)}
        title={`Bill Breakdown — ${
          selectedBill ? formatPeriodMonth(selectedBill.period) : ''
        }`}
        footer={
          <div className="flex items-center justify-between w-full">
            <div>
              {selectedBill?.paymentStatus === 'Paid' && (
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <Check size={14} /> Paid on {formatDate(selectedBill.paidOn)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedBill(null)}
              >
                Close
              </Button>
              {selectedBill && selectedBill.paymentStatus !== 'Paid' && (
                <Button
                  variant="primary"
                  size="sm"
                  disabled={payingBillId === selectedBill.id}
                  onClick={() => handlePayBill(selectedBill.id)}
                >
                  {payingBillId === selectedBill.id ? (
                    'Processing…'
                  ) : (
                    <>
                      <CreditCard size={14} /> Pay Now (
                      {formatPKR(selectedBill.amountDue)})
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        }
      >
        {selectedBill && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-ink-50 p-3">
              <div>
                <p className="text-xs text-ink-500">Status</p>
                <div className="mt-0.5">
                  <Badge>{selectedBill.paymentStatus}</Badge>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-500">Due Date</p>
                <p className="text-sm font-medium text-ink-900">
                  {formatDate(selectedBill.dueDate)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                Itemized Charges
              </p>
              <div className="divide-y divide-ink-100 rounded-lg border border-ink-200 bg-white">
                <div className="flex justify-between p-3 text-sm">
                  <span className="text-ink-600">Water Supply & Tank Charges</span>
                  <span className="font-medium text-ink-900">
                    {formatPKR(selectedBill.breakdown?.water)}
                  </span>
                </div>

                <div className="flex justify-between p-3 text-sm">
                  <span className="text-ink-600">Security & Gate Staff</span>
                  <span className="font-medium text-ink-900">
                    {formatPKR(selectedBill.breakdown?.security)}
                  </span>
                </div>

                <div className="flex justify-between p-3 text-sm">
                  <span className="text-ink-600">Repairs & Common Area Maintenance</span>
                  <span className="font-medium text-ink-900">
                    {formatPKR(selectedBill.breakdown?.repairs)}
                  </span>
                </div>

                <div className="flex justify-between p-3 text-sm">
                  <span className="text-ink-600">Other Utilities & Admin Fee</span>
                  <span className="font-medium text-ink-900">
                    {formatPKR(selectedBill.breakdown?.other)}
                  </span>
                </div>

                <div className="flex justify-between bg-ink-50 p-3.5 text-base font-semibold">
                  <span className="text-ink-900">Total Amount Due</span>
                  <span className="text-brand-700">
                    {formatPKR(selectedBill.amountDue)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
