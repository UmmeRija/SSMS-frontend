import { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, Copy, Check, Car, Phone, Clock, Ticket } from 'lucide-react';

import Button from '../../components/ui/Button';
import { Card, CardBody } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { Input, Select, FormRow } from '../../components/ui/Field';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';

import { useAuth } from '../../context/AuthContext';
import { getResidentByUserId } from '../../services/residentService';
import { createVisitorPass, isPassExpired } from '../../services/visitorService';
import { useCollection } from '../../hooks/useCollection';
import { formatDateTime } from '../../utils/format';

function toLocalISOString(date) {
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
}

const PURPOSES = ['Guest', 'Delivery', 'Cab', 'Service Staff'];

export default function VisitorPasses() {
  const { user } = useAuth();
  const resident = getResidentByUserId(user?.id);
  const flatId = resident?.flatId || user?.flatId;

  const visitors = useCollection('visitors');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedPass, setSelectedPass] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [purpose, setPurpose] = useState('Guest');
  const [validFrom, setValidFrom] = useState('');
  const [validTo, setValidTo] = useState('');

  const residentPasses = useMemo(() => {
    if (!flatId) return [];
    return visitors
      .filter((v) => v.flatId === flatId)
      .sort((a, b) => new Date(b.validFrom || 0) - new Date(a.validFrom || 0));
  }, [visitors, flatId]);

  function handleOpenCreate() {
    const now = new Date();
    const later = new Date(now.getTime() + 8 * 3600 * 1000);
    setName('');
    setPhone('');
    setVehicleNumber('');
    setPurpose('Guest');
    setValidFrom(toLocalISOString(now));
    setValidTo(toLocalISOString(later));
    setIsCreateOpen(true);
  }

  function handleCreateSubmit(e) {
    e.preventDefault();
    if (!flatId || !name.trim() || !phone.trim() || !validFrom || !validTo) return;

    createVisitorPass({
      flatId,
      name: name.trim(),
      phone: phone.trim(),
      vehicleNumber: vehicleNumber.trim() || '—',
      purpose,
      validFrom,
      validTo,
    });

    setIsCreateOpen(false);
  }

  function handleCopyCode(code) {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  function getEffectiveStatus(pass) {
    if (pass.status === 'Used') return 'Used';
    if (pass.status === 'Cancelled') return 'Cancelled';
    if (isPassExpired(pass)) return 'Expired';
    return pass.status || 'Active';
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Visitor Passes"
        description="Generate and manage gate passes for guests, deliveries, and services."
        action={
          <Button onClick={handleOpenCreate}>
            <Plus size={18} />
            Generate Pass
          </Button>
        }
      />

      {residentPasses.length === 0 ? (
        <Card>
          <CardBody>
            <EmptyState
              icon={Ticket}
              title="No visitor passes created"
              description="Generate a visitor pass to share a gate QR code or pass code with your guests."
              action={
                <Button variant="secondary" onClick={handleOpenCreate} className="mt-2">
                  <Plus size={16} />
                  Generate Pass
                </Button>
              }
            />
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {residentPasses.map((pass) => {
            const status = getEffectiveStatus(pass);
            const isActive = status === 'Active';

            return (
              <Card
                key={pass.id}
                onClick={() => setSelectedPass(pass)}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  !isActive ? 'opacity-60 bg-ink-50/50 border-ink-200' : 'border-brand-200 hover:border-brand-300'
                }`}
              >
                <CardBody className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-ink-900 text-base">{pass.name}</h3>
                      <p className="text-xs text-ink-500 flex items-center gap-1 mt-0.5">
                        <Phone size={12} />
                        {pass.phone}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge>{status}</Badge>
                      <span className="text-xs font-medium text-ink-600 bg-ink-100 px-2 py-0.5 rounded-md">
                        {pass.purpose}
                      </span>
                    </div>
                  </div>

                  {isActive ? (
                    <div className="p-3 bg-brand-50/70 rounded-lg border border-brand-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-brand-700 font-medium uppercase tracking-wider">Gate Code</p>
                        <p className="text-xl font-mono font-bold text-brand-900 tracking-wider mt-0.5">
                          {pass.passCode}
                        </p>
                      </div>
                      <div className="p-1 bg-white rounded-md border border-brand-200 shadow-2xs">
                        <QRCodeSVG value={pass.passCode} size={52} level="M" />
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-ink-100/70 rounded-lg flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-ink-500 font-medium uppercase tracking-wider">Gate Code</p>
                        <p className="text-lg font-mono font-semibold text-ink-600 tracking-wider mt-0.5">
                          {pass.passCode}
                        </p>
                      </div>
                      <span className="text-xs text-ink-400 italic">{status}</span>
                    </div>
                  )}

                  <div className="space-y-1.5 text-xs text-ink-600 border-t border-ink-100 pt-3">
                    {pass.vehicleNumber && pass.vehicleNumber !== '—' && (
                      <div className="flex items-center gap-2">
                        <Car size={14} className="text-ink-400 shrink-0" />
                        <span>Vehicle: <strong className="text-ink-800">{pass.vehicleNumber}</strong></span>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <Clock size={14} className="text-ink-400 shrink-0 mt-0.5" />
                      <div>
                        <div>Valid from: <span className="text-ink-800">{formatDateTime(pass.validFrom)}</span></div>
                        <div>Valid to: <span className="text-ink-800">{formatDateTime(pass.validTo)}</span></div>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {/* Generate Pass Modal */}
      <Modal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Generate Visitor Pass"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateSubmit}>
              Create Pass
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <FormRow label="Visitor Name">
            <Input
              type="text"
              placeholder="e.g. Tariq Mehmood"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </FormRow>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormRow label="Phone Number">
              <Input
                type="tel"
                placeholder="e.g. +92 300 1234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </FormRow>

            <FormRow label="Vehicle Number (Optional)">
              <Input
                type="text"
                placeholder="e.g. ABC-1234"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
              />
            </FormRow>
          </div>

          <FormRow label="Purpose">
            <Select value={purpose} onChange={(e) => setPurpose(e.target.value)}>
              {PURPOSES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </FormRow>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormRow label="Valid From">
              <Input
                type="datetime-local"
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                required
              />
            </FormRow>

            <FormRow label="Valid To">
              <Input
                type="datetime-local"
                value={validTo}
                onChange={(e) => setValidTo(e.target.value)}
                required
              />
            </FormRow>
          </div>
        </form>
      </Modal>

      {/* Detail & QR Modal */}
      {selectedPass && (
        <Modal
          open={!!selectedPass}
          onClose={() => setSelectedPass(null)}
          title="Visitor Pass Details"
          footer={
            <Button variant="secondary" onClick={() => setSelectedPass(null)}>
              Close
            </Button>
          }
        >
          <div className="space-y-6 text-center">
            <div className="inline-flex flex-col items-center bg-white p-4 rounded-xl border border-ink-200 shadow-2xs">
              <QRCodeSVG value={selectedPass.passCode} size={180} level="H" includeMargin />
              <div className="mt-3 flex items-center justify-center gap-2">
                <span className="font-mono text-2xl font-bold tracking-widest text-brand-700">
                  {selectedPass.passCode}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(selectedPass.passCode)}
                  className="p-1.5 text-ink-500 hover:text-ink-800 hover:bg-ink-100 rounded-md transition-colors"
                  title="Copy Code"
                >
                  {copiedCode ? <Check size={18} className="text-emerald-600" /> : <Copy size={18} />}
                </button>
              </div>
              {copiedCode && <p className="text-xs text-emerald-600 mt-1 font-medium">Code copied to clipboard!</p>}
            </div>

            <div className="bg-ink-50 rounded-lg p-4 text-left space-y-3 text-sm border border-ink-100">
              <div className="flex items-center justify-between border-b border-ink-200/60 pb-2">
                <span className="text-ink-500">Visitor Name</span>
                <span className="font-semibold text-ink-900">{selectedPass.name}</span>
              </div>

              <div className="flex items-center justify-between border-b border-ink-200/60 pb-2">
                <span className="text-ink-500">Phone Number</span>
                <span className="font-medium text-ink-800">{selectedPass.phone}</span>
              </div>

              <div className="flex items-center justify-between border-b border-ink-200/60 pb-2">
                <span className="text-ink-500">Purpose</span>
                <Badge>{selectedPass.purpose}</Badge>
              </div>

              {selectedPass.vehicleNumber && (
                <div className="flex items-center justify-between border-b border-ink-200/60 pb-2">
                  <span className="text-ink-500">Vehicle Number</span>
                  <span className="font-medium text-ink-800">{selectedPass.vehicleNumber}</span>
                </div>
              )}

              <div className="flex items-center justify-between border-b border-ink-200/60 pb-2">
                <span className="text-ink-500">Status</span>
                <Badge>{getEffectiveStatus(selectedPass)}</Badge>
              </div>

              <div className="flex items-center justify-between border-b border-ink-200/60 pb-2">
                <span className="text-ink-500">Valid From</span>
                <span className="font-medium text-ink-800">{formatDateTime(selectedPass.validFrom)}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-ink-500">Valid To</span>
                <span className="font-medium text-ink-800">{formatDateTime(selectedPass.validTo)}</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
