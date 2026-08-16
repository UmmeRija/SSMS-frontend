import { useState, useMemo } from 'react';
import { Plus, Wrench, Calendar, UserCheck, Paperclip } from 'lucide-react';

import Button from '../../components/ui/Button';
import { Card, CardBody } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { Input, Textarea, Select, FormRow } from '../../components/ui/Field';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';

import { useAuth } from '../../context/AuthContext';
import { getResidentByUserId } from '../../services/residentService';
import { createComplaint } from '../../services/complaintService';
import { listStaff } from '../../services/staffService';
import { useCollection } from '../../hooks/useCollection';
import { formatDateTime } from '../../utils/format';

const CATEGORIES = ['Plumbing', 'Electrical', 'Elevator', 'Cleaning', 'Security', 'Other'];

export default function Complaints() {
  const { user } = useAuth();
  const resident = getResidentByUserId(user?.id);
  const residentId = resident?.id;
  const flatId = resident?.flatId || user?.flatId;

  const complaints = useCollection('complaints');
  const staffList = listStaff();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const [category, setCategory] = useState('Plumbing');
  const [description, setDescription] = useState('');
  const [photoName, setPhotoName] = useState('');

  const residentComplaints = useMemo(() => {
    if (!residentId) return [];
    return complaints
      .filter((c) => c.residentId === residentId)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [complaints, residentId]);

  function handleOpenCreate() {
    setCategory('Plumbing');
    setDescription('');
    setPhotoName('');
    setIsCreateOpen(true);
  }

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoName(file.name);
    } else {
      setPhotoName('');
    }
  }

  function handleCreateSubmit(e) {
    e.preventDefault();
    if (!residentId || !flatId || !description.trim()) return;

    createComplaint({
      residentId,
      flatId,
      category,
      description: description.trim(),
      photo: photoName || null,
    });

    setIsCreateOpen(false);
  }

  function getTechnicianInfo(staffId) {
    if (!staffId) return null;
    const staffMember = staffList.find((s) => s.id === staffId);
    if (!staffMember) return staffId;
    return `${staffMember.name} (${staffMember.specialty})`;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Complaints & Maintenance"
        description="Raise tickets for maintenance issues and track their resolution status."
        action={
          <Button onClick={handleOpenCreate}>
            <Plus size={18} />
            New Complaint
          </Button>
        }
      />

      {residentComplaints.length === 0 ? (
        <Card>
          <CardBody>
            <EmptyState
              icon={Wrench}
              title="No complaints submitted"
              description="Have a maintenance issue in your flat or society? Submit a complaint ticket for staff assistance."
              action={
                <Button variant="secondary" onClick={handleOpenCreate} className="mt-2">
                  <Plus size={16} />
                  New Complaint
                </Button>
              }
            />
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {residentComplaints.map((complaint) => {
            const assignedTech = getTechnicianInfo(complaint.assignedTo);

            return (
              <Card
                key={complaint.id}
                onClick={() => setSelectedComplaint(complaint)}
                className="cursor-pointer transition-all hover:shadow-md hover:border-brand-200"
              >
                <CardBody className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="neutral">{complaint.category}</Badge>
                    <Badge>{complaint.status}</Badge>
                  </div>

                  <p className="text-sm text-ink-800 font-medium line-clamp-3 leading-relaxed">
                    {complaint.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-ink-500 border-t border-ink-100 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-ink-400" />
                        {formatDateTime(complaint.createdAt)}
                      </span>
                      {complaint.photo && (
                        <span className="flex items-center gap-1 text-brand-600 font-medium" title={complaint.photo}>
                          <Paperclip size={12} />
                          Photo
                        </span>
                      )}
                    </div>

                    {assignedTech && (
                      <div className="flex items-center gap-1.5 text-ink-700 font-medium pt-1">
                        <UserCheck size={13} className="text-brand-600" />
                        <span>Assigned: {assignedTech}</span>
                      </div>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {/* New Complaint Modal */}
      <Modal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Raise New Complaint"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateSubmit}>
              Submit Ticket
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <FormRow label="Category">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </FormRow>

          <FormRow label="Description">
            <Textarea
              placeholder="Provide a detailed description of the issue..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
            />
          </FormRow>

          <FormRow label="Attach Photo (Optional)">
            <Input type="file" accept="image/*" onChange={handlePhotoChange} />
            {photoName && <p className="text-xs text-brand-700 mt-1">Attached: {photoName}</p>}
          </FormRow>
        </form>
      </Modal>

      {/* Complaint Detail Modal */}
      {selectedComplaint && (
        <Modal
          open={!!selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
          title="Complaint Details"
          footer={
            <Button variant="secondary" onClick={() => setSelectedComplaint(null)}>
              Close
            </Button>
          }
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3">
              <div className="flex items-center gap-2">
                <Badge tone="neutral">{selectedComplaint.category}</Badge>
                <Badge>{selectedComplaint.status}</Badge>
              </div>
              <span className="text-xs text-ink-500">{formatDateTime(selectedComplaint.createdAt)}</span>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1">Description</h4>
              <p className="text-sm text-ink-900 bg-ink-50 p-3 rounded-lg border border-ink-100 whitespace-pre-wrap leading-relaxed">
                {selectedComplaint.description}
              </p>
            </div>

            {selectedComplaint.photo && (
              <div>
                <h4 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1">Attached Photo</h4>
                <div className="flex items-center gap-2 p-2.5 bg-ink-50 rounded-lg border border-ink-100 text-sm text-ink-700">
                  <Paperclip size={16} className="text-brand-600" />
                  <span>{selectedComplaint.photo}</span>
                </div>
              </div>
            )}

            <div>
              <h4 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1">Assigned Technician</h4>
              <div className="p-3 bg-ink-50 rounded-lg border border-ink-100 text-sm text-ink-800 flex items-center gap-2">
                <UserCheck size={16} className="text-brand-600" />
                <span>
                  {getTechnicianInfo(selectedComplaint.assignedTo) || 'Not yet assigned'}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-3">Status Progression</h4>
              {selectedComplaint.history && selectedComplaint.history.length > 0 ? (
                <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-ink-200">
                  {selectedComplaint.history.map((item, idx) => (
                    <div key={idx} className="relative flex items-start justify-between gap-4 text-xs">
                      <div className="absolute -left-6 top-0.5 w-2.5 h-2.5 rounded-full bg-brand-600 ring-4 ring-white" />
                      <div>
                        <p className="font-semibold text-ink-800">{item.note}</p>
                        <p className="text-ink-400 text-[11px] mt-0.5">{formatDateTime(item.ts)}</p>
                      </div>
                      <Badge className="shrink-0">{item.status}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-ink-500 italic">No history available.</p>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
