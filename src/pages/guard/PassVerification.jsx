import { useState, useRef, useEffect } from 'react';
import { ShieldCheck, QrCode, CheckCircle2, XCircle, Clock, RotateCcw, AlertTriangle } from 'lucide-react';
import Button from '../../components/ui/Button';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import { useCollection } from '../../hooks/useCollection';
import { verifyPassCode } from '../../services/gateService';
import { getFlat } from '../../services/residentService';
import { formatDateTime, formatDate } from '../../utils/format';

export default function PassVerification() {
  const gateLogs = useCollection('gateLogs') || [];
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleVerify = (e) => {
    e.preventDefault();
    if (!code.trim()) return;

    const res = verifyPassCode(code.trim());
    setResult(res);
  };

  const handleReset = () => {
    setCode('');
    setResult(null);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const recentVerifications = [...gateLogs]
    .filter((log) => Boolean(log.visitorId))
    .sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Passcode Terminal & Verification"
        description="Verify resident-issued visitor passes and automatically log approved entry."
      />

      <Card className="border-brand-200 shadow-sm">
        <CardHeader
          title="Terminal Gate Verification"
          subtitle="Scan or manually enter the 6-digit visitor pass code"
        />
        <CardBody className="space-y-6">
          <form onSubmit={handleVerify} className="max-w-xl mx-auto space-y-4">
            <div className="text-center space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink-500">
                Visitor Gate Pass Code
              </label>
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  maxLength={10}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. 482913"
                  className="w-full text-center font-mono text-3xl font-bold tracking-widest px-4 py-4 rounded-xl border-2 border-brand-300 bg-brand-50/30 text-brand-900 placeholder:text-ink-300 focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100 transition-all uppercase"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="flex-1 py-3 text-base shadow-xs"
                disabled={!code.trim()}
              >
                <ShieldCheck size={20} />
                Verify Passcode
              </Button>
              {result && (
                <Button type="button" variant="secondary" size="lg" onClick={handleReset}>
                  <RotateCcw size={18} />
                  Reset
                </Button>
              )}
            </div>
          </form>

          {result && (
            <div className="max-w-2xl mx-auto pt-2">
              {result.ok ? (
                <div className="rounded-xl border-2 border-emerald-500 bg-emerald-50/80 p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-3 text-emerald-800 pb-3 border-b border-emerald-200">
                    <CheckCircle2 size={32} className="text-emerald-600 shrink-0" />
                    <div>
                      <h3 className="text-lg font-bold text-emerald-950">PASS VERIFIED - ENTRY GRANTED</h3>
                      <p className="text-xs text-emerald-700">Gate entry log has been created automatically.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-emerald-700 font-medium">Visitor Name</p>
                      <p className="font-semibold text-emerald-950">{result.pass.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-emerald-700 font-medium">Phone</p>
                      <p className="font-semibold text-emerald-950">{result.pass.phone || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-emerald-700 font-medium">Vehicle</p>
                      <p className="font-semibold text-emerald-950 font-mono text-xs">{result.pass.vehicleNumber || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-emerald-700 font-medium">Visiting Flat</p>
                      <p className="font-semibold text-emerald-950">
                        {getFlat(result.pass.flatId)?.number || result.pass.flatId}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-emerald-700 font-medium">Purpose / Type</p>
                      <p className="font-semibold text-emerald-950">{result.pass.purpose}</p>
                    </div>
                    <div>
                      <p className="text-xs text-emerald-700 font-medium">Valid Dates</p>
                      <p className="text-xs font-semibold text-emerald-950">
                        {formatDate(result.pass.validFrom)} - {formatDate(result.pass.validTo)}
                      </p>
                    </div>
                  </div>

                  {result.entry && (
                    <div className="mt-2 rounded-lg bg-emerald-100/70 p-3 text-xs text-emerald-900 flex items-center justify-between">
                      <span className="font-medium">Checked-in timestamp:</span>
                      <span className="font-semibold">{formatDateTime(result.entry.checkIn)}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border-2 border-red-400 bg-red-50/90 p-6 shadow-sm space-y-3">
                  <div className="flex items-center gap-3 text-red-800">
                    <XCircle size={32} className="text-red-600 shrink-0" />
                    <div>
                      <h3 className="text-lg font-bold text-red-950">VERIFICATION FAILED</h3>
                      <p className="text-sm font-semibold text-red-800">{result.reason}</p>
                    </div>
                  </div>

                  {result.pass && (
                    <div className="mt-3 rounded-lg border border-red-200 bg-white/80 p-3 text-xs text-ink-700 space-y-1">
                      <p className="font-semibold text-ink-900">Associated Pass Information:</p>
                      <p>Visitor: <span className="font-medium">{result.pass.name}</span> ({result.pass.phone})</p>
                      <p>Flat: <span className="font-medium">{getFlat(result.pass.flatId)?.number || result.pass.flatId}</span></p>
                      <p>Status: <span className="font-medium">{result.pass.status}</span></p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Recent Pass Verifications"
          subtitle="Last 5 visitors admitted using a passcode"
        />
        <CardBody className="p-0">
          {recentVerifications.length === 0 ? (
            <EmptyState
              icon={QrCode}
              title="No recent verifications"
              description="Passcodes verified at this terminal will appear here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-ink-700">
                <thead className="border-b border-ink-100 bg-ink-50 text-xs font-semibold uppercase tracking-wider text-ink-500">
                  <tr>
                    <th className="px-5 py-3">Visitor</th>
                    <th className="px-5 py-3">Flat</th>
                    <th className="px-5 py-3">Purpose</th>
                    <th className="px-5 py-3">Check-In Time</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {recentVerifications.map((log) => {
                    const flat = getFlat(log.flatId);
                    return (
                      <tr key={log.id} className="hover:bg-ink-50/50">
                        <td className="px-5 py-3.5 font-medium text-ink-900">
                          <div>{log.name}</div>
                          {log.phone && <div className="text-xs text-ink-500 font-normal">{log.phone}</div>}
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
                        <td className="px-5 py-3.5 text-right">
                          {log.checkOut ? (
                            <Badge tone="neutral">Checked Out</Badge>
                          ) : (
                            <Badge tone="success">Inside</Badge>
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
