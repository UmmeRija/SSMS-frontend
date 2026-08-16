import { useState, useEffect } from 'react';
import {
  User,
  Phone,
  Mail,
  Car,
  Building,
  ShieldAlert,
  Users,
  Edit3,
  Save,
  X,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getResidentByUserId,
  getFlat,
  updateResidentProfile,
} from '../../services/residentService';
import { useCollection } from '../../hooks/useCollection';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { Input, FormRow } from '../../components/ui/Field';
import PageHeader from '../../components/ui/PageHeader';
import { initials } from '../../utils/format';

export default function Profile() {
  const { user } = useAuth();
  
  // Use reactive collection to stay updated on changes
  const residents = useCollection('residents');
  const flats = useCollection('flats');

  const resident = residents.find((r) => r.userId === user?.id) || getResidentByUserId(user?.id);
  const flat = flats.find((f) => f.id === resident?.flatId) || (resident?.flatId ? getFlat(resident.flatId) : null);

  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    vehicleNumber: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: '',
  });

  // Sync form state when resident data changes or edit mode opens
  useEffect(() => {
    if (resident) {
      setFormData({
        name: resident.name || '',
        phone: resident.phone || '',
        email: resident.email || '',
        vehicleNumber: resident.vehicleNumber || '',
        emergencyName: resident.emergencyContact?.name || '',
        emergencyPhone: resident.emergencyContact?.phone || '',
        emergencyRelation: resident.emergencyContact?.relation || '',
      });
    }
  }, [resident, isEditing]);

  function handleInputChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function handleSave(e) {
    e.preventDefault();
    if (!resident) return;

    const patch = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      vehicleNumber: formData.vehicleNumber.trim(),
      emergencyContact: {
        name: formData.emergencyName.trim(),
        phone: formData.emergencyPhone.trim(),
        relation: formData.emergencyRelation.trim(),
      },
    };

    updateResidentProfile(resident.id, patch);
    setIsEditing(false);
    setSuccessMessage('Profile details updated successfully!');
    setTimeout(() => setSuccessMessage(''), 4000);
  }

  function handleCancel() {
    setIsEditing(false);
  }

  if (!resident) {
    return (
      <div className="p-6 text-center text-ink-500">
        Resident record not found. Please contact administration.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="View and update your personal information, contact details, and emergency contacts."
        action={
          !isEditing ? (
            <Button variant="primary" onClick={() => setIsEditing(true)}>
              <Edit3 size={16} /> Edit Profile
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={handleCancel}>
                <X size={16} /> Cancel
              </Button>
              <Button variant="primary" onClick={handleSave}>
                <Save size={16} /> Save Changes
              </Button>
            </div>
          )
        }
      />

      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Header Profile Card */}
      <Card>
        <CardBody className="py-6">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 font-semibold text-white text-xl shadow-sm">
              {initials(resident.name)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-ink-900">{resident.name}</h2>
                <Badge tone={resident.tenant ? 'warning' : 'success'}>
                  {flat?.occupancyType || (resident.tenant ? 'Tenant' : 'Owner')}
                </Badge>
              </div>
              <p className="text-sm text-ink-500">
                Registered Resident • Flat {flat?.number || '—'} (Block {flat?.block || '—'})
              </p>
            </div>
          </div>
        </CardBody>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal & Vehicle Details */}
        <Card>
          <CardHeader
            title="Personal & Vehicle Details"
            subtitle="Editable contact information used for society notifications and entry logs"
          />
          <CardBody>
            {isEditing ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormRow label="Full Name">
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Full Name"
                    required
                  />
                </FormRow>

                <FormRow label="Phone Number">
                  <Input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+92 300 0000000"
                    required
                  />
                </FormRow>

                <FormRow label="Email Address">
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="email@example.com"
                  />
                </FormRow>

                <FormRow label="Vehicle Number">
                  <Input
                    type="text"
                    value={formData.vehicleNumber}
                    onChange={(e) => handleInputChange('vehicleNumber', e.target.value)}
                    placeholder="e.g. KHI-1234"
                  />
                </FormRow>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-600">
                    <User size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-ink-500">Full Name</p>
                    <p className="font-medium text-ink-900">{resident.name || '—'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-600">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-ink-500">Phone Number</p>
                    <p className="font-medium text-ink-900">{resident.phone || '—'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-600">
                    <Mail size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-ink-500">Email Address</p>
                    <p className="font-medium text-ink-900">{resident.email || '—'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-600">
                    <Car size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-ink-500">Vehicle Number</p>
                    <p className="font-medium font-mono text-ink-900">
                      {resident.vehicleNumber || 'No vehicle registered'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Flat Details (Read-only) */}
        <Card>
          <CardHeader
            title="Flat Details"
            subtitle="Property allocation (Read-only)"
            action={
              <span className="flex items-center gap-1 text-xs text-ink-400">
                <Lock size={12} /> Managed by Admin
              </span>
            }
          />
          <CardBody>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Building size={18} />
                </div>
                <div>
                  <p className="text-xs text-ink-500">Flat Number</p>
                  <p className="font-semibold text-ink-900">{flat?.number || '—'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Building size={18} />
                </div>
                <div>
                  <p className="text-xs text-ink-500">Block</p>
                  <p className="font-semibold text-ink-900">Block {flat?.block || '—'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Building size={18} />
                </div>
                <div>
                  <p className="text-xs text-ink-500">Occupancy Type</p>
                  <p className="font-semibold text-ink-900">{flat?.occupancyType || 'Resident'}</p>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Emergency Contact */}
        <Card>
          <CardHeader
            title="Emergency Contact"
            subtitle="Primary contact in case of urgent security or maintenance notifications"
          />
          <CardBody>
            {isEditing ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormRow label="Contact Name">
                  <Input
                    type="text"
                    value={formData.emergencyName}
                    onChange={(e) => handleInputChange('emergencyName', e.target.value)}
                    placeholder="Contact Name"
                  />
                </FormRow>

                <FormRow label="Contact Phone">
                  <Input
                    type="text"
                    value={formData.emergencyPhone}
                    onChange={(e) => handleInputChange('emergencyPhone', e.target.value)}
                    placeholder="+92 300 0000000"
                  />
                </FormRow>

                <FormRow label="Relationship">
                  <Input
                    type="text"
                    value={formData.emergencyRelation}
                    onChange={(e) => handleInputChange('emergencyRelation', e.target.value)}
                    placeholder="e.g. Spouse, Brother"
                  />
                </FormRow>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                    <ShieldAlert size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-ink-500">Emergency Contact</p>
                    <p className="font-medium text-ink-900">
                      {resident.emergencyContact?.name || '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-ink-500">Phone</p>
                    <p className="font-medium text-ink-900">
                      {resident.emergencyContact?.phone || '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                    <User size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-ink-500">Relationship</p>
                    <p className="font-medium text-ink-900">
                      {resident.emergencyContact?.relation || '—'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Family Members (Display Only) */}
        <Card>
          <CardHeader
            title="Family Members"
            subtitle="Registered family members living in this flat (Display only)"
          />
          <CardBody>
            {resident.familyMembers && resident.familyMembers.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {resident.familyMembers.map((member, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-lg border border-ink-200 bg-ink-50/60 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-xs font-semibold">
                        <Users size={16} />
                      </div>
                      <span className="font-medium text-ink-900">{member.name}</span>
                    </div>
                    <Badge tone="neutral">{member.relation}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-500">
                No additional family members registered for this flat.
              </p>
            )}
          </CardBody>
        </Card>

        {/* Form Action Buttons at bottom when editing */}
        {isEditing && (
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={handleCancel} type="button">
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              <Save size={16} /> Save Changes
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
