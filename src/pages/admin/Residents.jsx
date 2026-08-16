import { useState, useMemo } from 'react';
import { Users, Building, Plus, Search, Trash2, ShieldAlert, Phone, Mail, Car } from 'lucide-react';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { Input, Select, Label, FormRow } from '../../components/ui/Field';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';
import { useCollection } from '../../hooks/useCollection';
import { onboardResident, offboardResident } from '../../services/residentService';

export default function Residents() {
  const residents = useCollection('residents');
  const flats = useCollection('flats');

  const [activeTab, setActiveTab] = useState('residents'); // 'residents' | 'flats'
  const [search, setSearch] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [offboardTarget, setOffboardTarget] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    flatId: '',
    tenant: false,
    username: '',
    password: '',
  });
  const [formError, setFormError] = useState('');

  // Map flatId to flat object
  const flatMap = useMemo(() => {
    return (flats || []).reduce((acc, f) => {
      acc[f.id] = f;
      return acc;
    }, {});
  }, [flats]);

  // Combined resident records with flat info
  const residentsWithFlats = useMemo(() => {
    return (residents || []).map((r) => ({
      ...r,
      flat: flatMap[r.flatId] || null,
    }));
  }, [residents, flatMap]);

  // Filtered residents based on search
  const filteredResidents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return residentsWithFlats;
    return residentsWithFlats.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.flat?.number || '').toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        (r.email || '').toLowerCase().includes(q)
    );
  }, [residentsWithFlats, search]);

  // Filtered flats based on search
  const filteredFlats = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return flats || [];
    return (flats || []).filter(
      (f) =>
        f.number.toLowerCase().includes(q) ||
        f.block.toLowerCase().includes(q) ||
        f.occupancyType.toLowerCase().includes(q)
    );
  }, [flats, search]);

  // Map occupied flat IDs
  const assignedFlatIds = useMemo(() => {
    return new Set((residents || []).map((r) => r.flatId));
  }, [residents]);

  const vacantFlats = useMemo(() => {
    return (flats || []).filter((f) => !assignedFlatIds.has(f.id));
  }, [flats, assignedFlatIds]);

  function handleOpenAddModal() {
    setFormData({
      name: '',
      phone: '',
      email: '',
      flatId: vacantFlats[0]?.id || (flats[0]?.id || ''),
      tenant: false,
      username: '',
      password: '',
    });
    setFormError('');
    setAddModalOpen(true);
  }

  function handleAddSubmit(e) {
    e.preventDefault();
    if (!formData.name.trim()) return setFormError('Resident name is required');
    if (!formData.phone.trim()) return setFormError('Phone number is required');
    if (!formData.flatId) return setFormError('Please select a flat');
    if (!formData.username.trim()) return setFormError('Username is required');
    if (!formData.password) return setFormError('Password is required');

    try {
      onboardResident({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        flatId: formData.flatId,
        tenant: formData.tenant,
        username: formData.username.trim(),
        password: formData.password,
      });
      setAddModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to onboard resident');
    }
  }

  function handleConfirmOffboard() {
    if (!offboardTarget) return;
    offboardResident(offboardTarget.id);
    setOffboardTarget(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resident & Flat Management"
        description="Onboard new residents, manage flat assignments, and view occupancy status."
        action={
          <Button onClick={handleOpenAddModal}>
            <Plus size={16} /> Add Resident
          </Button>
        }
      />

      {/* Controls & Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 border-b border-ink-200">
          <button
            onClick={() => setActiveTab('residents')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'residents'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-ink-500 hover:text-ink-900'
            }`}
          >
            <Users size={16} />
            Residents ({residents.length})
          </button>
          <button
            onClick={() => setActiveTab('flats')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'flats'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-ink-500 hover:text-ink-900'
            }`}
          >
            <Building size={16} />
            Flats ({flats.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-2.5 text-ink-400" />
          <Input
            placeholder="Search name, flat, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Residents Tab Content */}
      {activeTab === 'residents' && (
        <Card>
          <div className="overflow-x-auto">
            {filteredResidents.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No residents found"
                description={search ? 'No residents match your search query.' : 'Get started by adding your first resident.'}
              />
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-ink-100 bg-ink-50/50 text-xs font-semibold text-ink-500">
                  <tr>
                    <th className="px-4 py-3">Resident Name</th>
                    <th className="px-4 py-3">Flat</th>
                    <th className="px-4 py-3">Occupancy</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Vehicle</th>
                    <th className="px-4 py-3">Emergency Contact</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filteredResidents.map((res) => (
                    <tr key={res.id} className="hover:bg-ink-50/50">
                      <td className="px-4 py-3 font-semibold text-ink-900">{res.name}</td>
                      <td className="px-4 py-3 font-medium text-ink-800">
                        {res.flat ? res.flat.number : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={res.tenant ? 'brand' : 'neutral'}>
                          {res.tenant ? 'Tenant' : 'Owner'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-0.5 text-xs">
                          <div className="flex items-center gap-1.5 text-ink-700">
                            <Phone size={12} className="text-ink-400" />
                            {res.phone}
                          </div>
                          {res.email && (
                            <div className="flex items-center gap-1.5 text-ink-500">
                              <Mail size={12} className="text-ink-400" />
                              {res.email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink-700">
                        {res.vehicleNumber ? (
                          <span className="flex items-center gap-1.5 text-xs">
                            <Car size={12} className="text-ink-400" />
                            {res.vehicleNumber}
                          </span>
                        ) : (
                          <span className="text-xs text-ink-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-600">
                        {res.emergencyContact?.name ? (
                          <div>
                            <div className="font-medium text-ink-800">{res.emergencyContact.name}</div>
                            <div className="text-ink-400">{res.emergencyContact.phone}</div>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => setOffboardTarget(res)}
                        >
                          <Trash2 size={14} className="mr-1" /> Offboard
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      )}

      {/* Flats Tab Content */}
      {activeTab === 'flats' && (
        <Card>
          <div className="overflow-x-auto">
            {filteredFlats.length === 0 ? (
              <EmptyState
                icon={Building}
                title="No flats found"
                description="No flats match your filter criteria."
              />
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-ink-100 bg-ink-50/50 text-xs font-semibold text-ink-500">
                  <tr>
                    <th className="px-4 py-3">Flat Number</th>
                    <th className="px-4 py-3">Block</th>
                    <th className="px-4 py-3">Default Type</th>
                    <th className="px-4 py-3">Occupancy Status</th>
                    <th className="px-4 py-3">Assigned Resident</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filteredFlats.map((flat) => {
                    const resident = residentsWithFlats.find((r) => r.flatId === flat.id);
                    const isOccupied = !!resident;
                    return (
                      <tr key={flat.id} className="hover:bg-ink-50/50">
                        <td className="px-4 py-3 font-semibold text-ink-900">{flat.number}</td>
                        <td className="px-4 py-3 font-medium text-ink-700">Block {flat.block}</td>
                        <td className="px-4 py-3 text-ink-600">{flat.occupancyType}</td>
                        <td className="px-4 py-3">
                          <Badge tone={isOccupied ? 'success' : 'neutral'}>
                            {isOccupied ? 'Occupied' : 'Vacant'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-medium text-ink-800">
                          {resident ? (
                            <div className="flex items-center gap-2">
                              <span>{resident.name}</span>
                              <span className="text-xs text-ink-400">({resident.phone})</span>
                            </div>
                          ) : (
                            <span className="text-xs text-ink-400">Unassigned</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      )}

      {/* Add Resident Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Resident"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddSubmit}>Onboard Resident</Button>
          </>
        }
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-md bg-red-50 p-3 text-xs text-red-600 border border-red-200">
              {formError}
            </div>
          )}

          <FormRow label="Full Name">
            <Input
              placeholder="e.g. Haris Ahmed"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </FormRow>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormRow label="Phone Number">
              <Input
                placeholder="+92 300 1234567"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </FormRow>
            <FormRow label="Email Address">
              <Input
                type="email"
                placeholder="resident@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </FormRow>
          </div>

          <FormRow label="Select Flat">
            <Select
              value={formData.flatId}
              onChange={(e) => setFormData({ ...formData, flatId: e.target.value })}
            >
              <option value="" disabled>Select a flat...</option>
              {flats.map((f) => {
                const assigned = assignedFlatIds.has(f.id);
                return (
                  <option key={f.id} value={f.id}>
                    Flat {f.number} (Block {f.block}) {assigned ? '— [Occupied]' : '— [Vacant]'}
                  </option>
                );
              })}
            </Select>
          </FormRow>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="tenant-check"
              checked={formData.tenant}
              onChange={(e) => setFormData({ ...formData, tenant: e.target.checked })}
              className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
            />
            <Label htmlFor="tenant-check">Resident is a Tenant (uncheck for Flat Owner)</Label>
          </div>

          <div className="border-t border-ink-100 pt-3">
            <p className="mb-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">
              Portal Account Credentials
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormRow label="Username">
                <Input
                  placeholder="e.g. haris.ahmed"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </FormRow>
              <FormRow label="Password">
                <Input
                  type="password"
                  placeholder="Set initial password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </FormRow>
            </div>
          </div>
        </form>
      </Modal>

      {/* Confirmation Offboard Modal */}
      <Modal
        open={!!offboardTarget}
        onClose={() => setOffboardTarget(null)}
        title="Confirm Offboard Resident"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOffboardTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmOffboard}>
              Confirm Offboard
            </Button>
          </>
        }
      >
        {offboardTarget && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-lg bg-amber-50 p-3 text-amber-800 border border-amber-200">
              <ShieldAlert size={20} className="shrink-0 text-amber-600" />
              <p className="text-xs">
                Offboarding will permanently delete resident profile records and revoke portal access for this account.
              </p>
            </div>
            <p className="text-sm text-ink-700">
              Are you sure you want to offboard <strong className="text-ink-900">{offboardTarget.name}</strong> from Flat{' '}
              <strong className="text-ink-900">{offboardTarget.flat?.number || 'assigned flat'}</strong>?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
