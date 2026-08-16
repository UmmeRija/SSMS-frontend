import { useState, useEffect, useMemo } from 'react';
import { Plus, FileText, CheckCircle2, AlertTriangle, Clock, Search, Eye } from 'lucide-react';
import Button from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import StatCard from '../../components/ui/StatCard';
import { Input, Select, FormRow } from '../../components/ui/Field';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';
import { useCollection } from '../../hooks/useCollection';
import { formatPKR, formatDate } from '../../utils/format';
import { markOverdueBills, generateMonthlyBill } from '../../services/billingService';

export default function Billing() {
  const bills = useCollection('bills');
  const flats = useCollection('flats');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);

  // Bill Generation Form State
  const [selectedFlatId, setSelectedFlatId] = useState('');
  const [breakdown, setBreakdown] = useState({
    water: 1200,
    security: 3000,
    repairs: 1500,
    other: 2500,
  });
  const [formError, setFormError] = useState('');

  // Auto-mark overdue bills on page load
  useEffect(() => {
    markOverdueBills();
  }, []);

  const flatMap = useMemo(() => {
    return (flats || []).reduce((acc, f) => {
      acc[f.id] = f.number;
      return acc;
    }, {});
  }, [flats]);

  // Compute reactive summary
  const summary = useMemo(() => {
    const totalDue = (bills || []).reduce((sum, b) => sum + (b.amountDue || 0), 0);
    const collected = (bills || [])
      .filter((b) => b.paymentStatus === 'Paid')
      .reduce((sum, b) => sum + (b.amountDue || 0), 0);
    const overdue = (bills || [])
      .filter((b) => b.paymentStatus === 'Overdue')
      .reduce((sum, b) => sum + (b.amountDue || 0), 0);
    const pending = totalDue - collected - overdue;
    return { totalDue, collected, overdue, pending };
  }, [bills]);

  // Filter bills
  const filteredBills = useMemo(() => {
    return (bills || [])
      .filter((b) => {
        const flatNum = flatMap[b.flatId] || '';
        const matchesSearch = flatNum.toLowerCase().includes(search.trim().toLowerCase());
        const matchesStatus = statusFilter === 'All' || b.paymentStatus === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => new Date(b.period) - new Date(a.period));
  }, [bills, flatMap, search, statusFilter]);

  function handleOpenGenerateModal() {
    setSelectedFlatId(flats[0]?.id || '');
    setBreakdown({ water: 1200, security: 3000, repairs: 1500, other: 2500 });
    setFormError('');
    setGenerateModalOpen(true);
  }

  function handleGenerateSubmit(e) {
    e.preventDefault();
    if (!selectedFlatId) {
      setFormError('Please select a flat');
      return;
    }

    const water = Number(breakdown.water) || 0;
    const security = Number(breakdown.security) || 0;
    const repairs = Number(breakdown.repairs) || 0;
    const other = Number(breakdown.other) || 0;

    generateMonthlyBill(selectedFlatId, { water, security, repairs, other });
    setGenerateModalOpen(false);
  }

  const computedTotalBilled = (Number(breakdown.water) || 0) +
    (Number(breakdown.security) || 0) +
    (Number(breakdown.repairs) || 0) +
    (Number(breakdown.other) || 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing & Maintenance Engine"
        description="Generate society maintenance bills, monitor collection summaries, and view invoice history."
        action={
          <Button onClick={handleOpenGenerateModal}>
            <Plus size={16} /> Generate Bill
          </Button>
        }
      />

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Collected"
          value={formatPKR(summary.collected)}
          icon={CheckCircle2}
          tone="brand"
          hint="Received payments"
        />
        <StatCard
          label="Outstanding (Pending)"
          value={formatPKR(summary.pending)}
          icon={Clock}
          tone="warning"
          hint="Awaiting payment before due date"
        />
        <StatCard
          label="Overdue Amount"
          value={formatPKR(summary.overdue)}
          icon={AlertTriangle}
          tone="danger"
          hint="Past payment due date"
        />
      </div>

      {/* Filter and Table Card */}
      <Card>
        <CardHeader
          title="All Flat Bills"
          subtitle="Showing all historical and current maintenance charges across blocks"
          action={
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-48 sm:w-56">
                <Search size={16} className="absolute left-3 top-2.5 text-ink-400" />
                <Input
                  placeholder="Filter by flat..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-32"
              >
                <option value="All">All Status</option>
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
                <option value="Overdue">Overdue</option>
              </Select>
            </div>
          }
        />
        <div className="overflow-x-auto">
          {filteredBills.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No bills found"
              description="No bills match your criteria or no bills generated yet."
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink-100 bg-ink-50/50 text-xs font-semibold text-ink-500">
                <tr>
                  <th className="px-4 py-3">Flat No</th>
                  <th className="px-4 py-3">Billing Period</th>
                  <th className="px-4 py-3">Amount Due</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Paid Date</th>
                  <th className="px-4 py-3 text-right">Breakdown</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filteredBills.map((bill) => (
                  <tr
                    key={bill.id}
                    className="cursor-pointer hover:bg-ink-50/50"
                    onClick={() => setSelectedBill(bill)}
                  >
                    <td className="px-4 py-3 font-semibold text-ink-900">
                      {flatMap[bill.flatId] || '—'}
                    </td>
                    <td className="px-4 py-3 text-ink-700">{formatDate(bill.period)}</td>
                    <td className="px-4 py-3 font-medium text-ink-900">
                      {formatPKR(bill.amountDue)}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-600">{formatDate(bill.dueDate)}</td>
                    <td className="px-4 py-3">
                      <Badge>{bill.paymentStatus}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-500">
                      {bill.paidOn ? formatDate(bill.paidOn) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBill(bill);
                        }}
                      >
                        <Eye size={14} className="mr-1" /> View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Generate Bill Modal */}
      <Modal
        open={generateModalOpen}
        onClose={() => setGenerateModalOpen(false)}
        title="Generate Monthly Bill"
        footer={
          <>
            <Button variant="secondary" onClick={() => setGenerateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleGenerateSubmit}>Issue Bill</Button>
          </>
        }
      >
        <form onSubmit={handleGenerateSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-md bg-red-50 p-3 text-xs text-red-600 border border-red-200">
              {formError}
            </div>
          )}

          <FormRow label="Select Flat">
            <Select
              value={selectedFlatId}
              onChange={(e) => setSelectedFlatId(e.target.value)}
            >
              {flats.map((f) => (
                <option key={f.id} value={f.id}>
                  Flat {f.number} (Block {f.block})
                </option>
              ))}
            </Select>
          </FormRow>

          <div className="space-y-3 rounded-lg bg-ink-50 p-4 border border-ink-100">
            <p className="text-xs font-semibold uppercase text-ink-600">Breakdown Amounts (PKR)</p>

            <div className="grid grid-cols-2 gap-3">
              <FormRow label="Water Supply">
                <Input
                  type="number"
                  value={breakdown.water}
                  onChange={(e) => setBreakdown({ ...breakdown, water: e.target.value })}
                />
              </FormRow>
              <FormRow label="Security Guard">
                <Input
                  type="number"
                  value={breakdown.security}
                  onChange={(e) => setBreakdown({ ...breakdown, security: e.target.value })}
                />
              </FormRow>
              <FormRow label="Repairs & Maintenance">
                <Input
                  type="number"
                  value={breakdown.repairs}
                  onChange={(e) => setBreakdown({ ...breakdown, repairs: e.target.value })}
                />
              </FormRow>
              <FormRow label="Other / Misc Charges">
                <Input
                  type="number"
                  value={breakdown.other}
                  onChange={(e) => setBreakdown({ ...breakdown, other: e.target.value })}
                />
              </FormRow>
            </div>

            <div className="flex items-center justify-between border-t border-ink-200 pt-3">
              <span className="text-sm font-medium text-ink-700">Total Invoice Amount:</span>
              <span className="text-base font-bold text-brand-700">
                {formatPKR(computedTotalBilled)}
              </span>
            </div>
          </div>
        </form>
      </Modal>

      {/* Bill Item Details Breakdown Modal */}
      <Modal
        open={!!selectedBill}
        onClose={() => setSelectedBill(null)}
        title={`Bill Details — ${selectedBill ? flatMap[selectedBill.flatId] || 'Flat' : ''}`}
        footer={
          <Button variant="secondary" onClick={() => setSelectedBill(null)}>
            Close
          </Button>
        }
      >
        {selectedBill && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-lg bg-ink-50 p-3 border border-ink-100">
              <div>
                <span className="text-xs text-ink-500">Invoice Status</span>
                <div className="mt-0.5">
                  <Badge>{selectedBill.paymentStatus}</Badge>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-ink-500">Total Billed</span>
                <p className="font-bold text-ink-900 text-base">
                  {formatPKR(selectedBill.amountDue)}
                </p>
              </div>
            </div>

            <div className="space-y-1 text-xs text-ink-600">
              <p>Billing Period: <strong className="text-ink-800">{formatDate(selectedBill.period)}</strong></p>
              <p>Payment Due Date: <strong className="text-ink-800">{formatDate(selectedBill.dueDate)}</strong></p>
              {selectedBill.paidOn && (
                <p>Payment Received On: <strong className="text-emerald-700">{formatDate(selectedBill.paidOn)}</strong></p>
              )}
            </div>

            <div className="rounded-lg border border-ink-200 overflow-hidden">
              <div className="bg-ink-100/60 px-4 py-2 font-semibold text-xs text-ink-700">
                Itemized Breakdown
              </div>
              <div className="divide-y divide-ink-100">
                <div className="flex justify-between px-4 py-2">
                  <span className="text-ink-600">Water Supply</span>
                  <span className="font-medium text-ink-900">{formatPKR(selectedBill.breakdown?.water || 0)}</span>
                </div>
                <div className="flex justify-between px-4 py-2">
                  <span className="text-ink-600">Security Maintenance</span>
                  <span className="font-medium text-ink-900">{formatPKR(selectedBill.breakdown?.security || 0)}</span>
                </div>
                <div className="flex justify-between px-4 py-2">
                  <span className="text-ink-600">Repairs & Elevator</span>
                  <span className="font-medium text-ink-900">{formatPKR(selectedBill.breakdown?.repairs || 0)}</span>
                </div>
                <div className="flex justify-between px-4 py-2">
                  <span className="text-ink-600">Other / Misc Charges</span>
                  <span className="font-medium text-ink-900">{formatPKR(selectedBill.breakdown?.other || 0)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
