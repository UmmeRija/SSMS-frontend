import { useState } from 'react';
import { UserPlus, LogOut, AlertTriangle, CheckCircle2, Search, Car } from 'lucide-react';
import Button from '../../components/ui/Button';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { Input, Select, FormRow } from '../../components/ui/Field';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import { useCollection } from '../../hooks/useCollection';
import { logWalkIn, checkOutVisitor, flagOverstay } from '../../services/gateService';
import { listResidentsWithFlats, getFlat } from '../../services/residentService';
import { formatDateTime } from '../../utils/format';

const VISITOR_TYPES = ['Guest', 'Delivery', 'Cab', 'Service Staff'];

export default function VisitorLog() {
  const gateLogs = useCollection('gateLogs') || [];
  const residentsWithFlats = listResidentsWithFlats();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [flatId, setFlatId] = useState('');
  const [type, setType] = useState('Guest');

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [searchFilter, setSearchFilter] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter visitor name.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('Please enter phone number.');
      return;
    }
    if (!flatId) {
      setErrorMsg('Please select a flat.');
      return;
    }

    logWalkIn({
      name: name.trim(),
      phone: phone.trim(),
      vehicleNumber: vehicleNumber.trim() || '—',
      flatId,
      type,
    });

    setName('');
    setPhone('');
    setVehicleNumber('');
    setFlatId('');
    setType('Guest');
    setSuccessMsg('Walk-in visitor logged successfully!');

    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  const sortedLogs = [...gateLogs].sort(
    (a, b) => new Date(b.checkIn) - new Date(a.checkIn)
  );

  const filteredLogs = sortedLogs.filter((log) => {
    if (!searchFilter.trim()) return true;
    const query = searchFilter.toLowerCase();
    const flat = getFlat(log.flatId);
    const flatNum = flat ? flat.number.toLowerCase() : '';
    return (
      log.name.toLowerCase().includes(query) ||
      log.phone.toLowerCase().includes(query) ||
      log.vehicleNumber.toLowerCase().includes(query) ||
      log.type.toLowerCase().includes(query) ||
      flatNum.includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Visitor Log Entry"
        description="Log walk-in guests, deliveries, and service providers at the gate."
      />

      <Card>
        <CardHeader
          title="Log Walk-In Visitor"
          subtitle="Record new entry details manually for guests without a pass"
        />
        <CardBody>
          {successMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800 border border-emerald-200">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800 border border-red-200">
              <AlertTriangle size={16} className="text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <FormRow label="Visitor Name *">
                <Input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </FormRow>

              <FormRow label="Phone Number *">
                <Input
                  type="tel"
                  placeholder="+92 300 0000000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </FormRow>

              <FormRow label="Vehicle Number">
                <Input
                  type="text"
                  placeholder="e.g. KHI-1234 (optional)"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                />
              </FormRow>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <FormRow label="Visiting Flat *">
                <Select value={flatId} onChange={(e) => setFlatId(e.target.value)}>
                  <option value="">-- Select Flat --</option>
                  {residentsWithFlats.map((r) => (
                    <option key={r.id} value={r.flatId}>
                      {r.flat ? `${r.flat.number} (${r.name})` : r.flatId}
                    </option>
                  ))}
                </Select>
              </FormRow>

              <FormRow label="Visitor Type">
                <Select value={type} onChange={(e) => setType(e.target.value)}>
                  {VISITOR_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </FormRow>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary">
                <UserPlus size={16} />
                Log Entry
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Gate Logs"
          subtitle={`Showing all recorded entries (${filteredLogs.length})`}
          action={
            <div className="relative w-64">
              <Search size={16} className="absolute left-3 top-2.5 text-ink-400" />
              <Input
                type="text"
                placeholder="Search visitor, vehicle, flat..."
                className="pl-9 text-xs"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
              />
            </div>
          }
        />
        <CardBody className="p-0">
          {filteredLogs.length === 0 ? (
            <EmptyState
              icon={Car}
              title="No visitor logs match filter"
              description="Try adjusting your search or add a new walk-in entry."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-ink-700">
                <thead className="border-b border-ink-100 bg-ink-50 text-xs font-semibold uppercase tracking-wider text-ink-500">
                  <tr>
                    <th className="px-5 py-3">Visitor Name</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">Vehicle</th>
                    <th className="px-5 py-3">Flat</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Check-In</th>
                    <th className="px-5 py-3">Check-Out</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filteredLogs.map((log) => {
                    const flat = getFlat(log.flatId);
                    const isInside = !log.checkOut;

                    return (
                      <tr key={log.id} className="hover:bg-ink-50/50">
                        <td className="px-5 py-3.5 font-medium text-ink-900">
                          {log.name}
                        </td>
                        <td className="px-5 py-3.5 text-ink-600">
                          {log.phone || '—'}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-ink-600">
                          {log.vehicleNumber || '—'}
                        </td>
                        <td className="px-5 py-3.5">
                          {flat ? flat.number : log.flatId || '—'}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge>{log.type}</Badge>
                        </td>
                        <td className="px-5 py-3.5 text-ink-600">
                          {formatDateTime(log.checkIn)}
                        </td>
                        <td className="px-5 py-3.5 text-ink-600">
                          {log.checkOut ? (
                            formatDateTime(log.checkOut)
                          ) : (
                            <span className="inline-flex items-center text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                              Inside
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {isInside ? (
                            <div className="flex justify-end items-center gap-2">
                              <Button
                                variant={log.overstay ? 'danger' : 'secondary'}
                                size="sm"
                                onClick={() => flagOverstay(log.id, !log.overstay)}
                                title={log.overstay ? 'Remove overstay flag' : 'Flag for overstay'}
                              >
                                <AlertTriangle size={14} />
                                {log.overstay ? 'Overstayed' : 'Flag Overstay'}
                              </Button>

                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => checkOutVisitor(log.id)}
                              >
                                <LogOut size={14} />
                                Check Out
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-ink-400 font-medium italic">Checked Out</span>
                          )}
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
    </div>
  );
}
