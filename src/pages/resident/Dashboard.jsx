import { useNavigate } from 'react-router-dom';
import {
  Receipt,
  Wrench,
  QrCode,
  CalendarClock,
  Megaphone,
  Pin,
  ArrowRight,
  Plus,
  Building,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useCollection';
import { getSociety } from '../../data/db';
import StatCard from '../../components/ui/StatCard';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { formatPKR, formatDate } from '../../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const society = getSociety();

  const residents = useCollection('residents');
  const flats = useCollection('flats');
  const bills = useCollection('bills');
  const complaints = useCollection('complaints');
  const visitors = useCollection('visitors');
  const bookings = useCollection('bookings');
  const amenities = useCollection('amenities');
  const notices = useCollection('notices');

  const resident = residents.find((r) => r.userId === user?.id);
  const flat = flats.find((f) => f.id === (resident?.flatId || user?.flatId));

  // Current month bill status
  const flatBills = bills.filter((b) => b.flatId === flat?.id);
  const overdueBill = flatBills.find((b) => b.paymentStatus === 'Overdue');
  const unpaidBill = flatBills.find((b) => b.paymentStatus === 'Unpaid');

  let billStatValue = 'Paid';
  let billStatTone = 'brand';
  let billStatHint = 'All bills settled';

  if (overdueBill) {
    billStatValue = formatPKR(overdueBill.amountDue);
    billStatTone = 'danger';
    billStatHint = `Overdue since ${formatDate(overdueBill.dueDate)}`;
  } else if (unpaidBill) {
    billStatValue = formatPKR(unpaidBill.amountDue);
    billStatTone = 'warning';
    billStatHint = `Due on ${formatDate(unpaidBill.dueDate)}`;
  } else if (flatBills.length > 0) {
    billStatValue = 'Paid';
    billStatTone = 'brand';
    billStatHint = 'Current period paid';
  }

  // Pending complaints count
  const pendingComplaints = complaints.filter(
    (c) => c.residentId === resident?.id && c.status !== 'Resolved'
  );

  // Active visitor passes count
  const activeVisitors = visitors.filter(
    (v) => v.flatId === flat?.id && v.status === 'Active'
  );

  // Upcoming bookings count & list
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingBookings = bookings
    .filter(
      (b) =>
        b.residentId === resident?.id &&
        b.status !== 'Cancelled' &&
        b.date >= todayStr
    )
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const nextTwoBookings = upcomingBookings.slice(0, 2);

  // Latest 3 notices (pinned first, then by date descending)
  const latestNotices = [...notices]
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    })
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-brand-700 to-brand-900 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-200">
              <Building size={14} />
              {society?.name || 'Clifton Heights Society'}
            </div>
            <h1 className="text-2xl font-bold">
              Welcome back, {resident?.name || user?.name || 'Resident'}
            </h1>
            <p className="mt-1 text-sm text-brand-100">
              Flat{' '}
              <span className="font-semibold text-white">
                {flat?.number || '—'}
              </span>{' '}
              • {flat?.occupancyType || 'Resident'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/resident/visitors')}
              className="border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <QrCode size={16} /> New Pass
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/resident/complaints')}
              className="border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <Plus size={16} /> New Ticket
            </Button>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Current Month Bill"
          value={billStatValue}
          icon={Receipt}
          tone={billStatTone}
          hint={billStatHint}
        />
        <StatCard
          label="Pending Complaints"
          value={pendingComplaints.length}
          icon={Wrench}
          tone={pendingComplaints.length > 0 ? 'warning' : 'neutral'}
          hint={
            pendingComplaints.length > 0
              ? 'Active support tickets'
              : 'No open complaints'
          }
        />
        <StatCard
          label="Active Visitor Passes"
          value={activeVisitors.length}
          icon={QrCode}
          tone="brand"
          hint="Valid for entry at gate"
        />
        <StatCard
          label="Upcoming Bookings"
          value={upcomingBookings.length}
          icon={CalendarClock}
          tone="brand"
          hint="Amenity reservations"
        />
      </div>

      {/* Quick Action Buttons */}
      <Card>
        <CardBody className="py-3.5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button
              onClick={() => navigate('/resident/bills')}
              className="flex items-center gap-3 rounded-lg border border-ink-200 bg-white p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Receipt size={20} />
              </div>
              <div>
                <div className="text-sm font-semibold text-ink-900">Bills</div>
                <div className="text-xs text-ink-500">Pay & view dues</div>
              </div>
            </button>

            <button
              onClick={() => navigate('/resident/complaints')}
              className="flex items-center gap-3 rounded-lg border border-ink-200 bg-white p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Wrench size={20} />
              </div>
              <div>
                <div className="text-sm font-semibold text-ink-900">Complaints</div>
                <div className="text-xs text-ink-500">Log an issue</div>
              </div>
            </button>

            <button
              onClick={() => navigate('/resident/visitors')}
              className="flex items-center gap-3 rounded-lg border border-ink-200 bg-white p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <QrCode size={20} />
              </div>
              <div>
                <div className="text-sm font-semibold text-ink-900">Visitors</div>
                <div className="text-xs text-ink-500">Gate passes</div>
              </div>
            </button>

            <button
              onClick={() => navigate('/resident/amenities')}
              className="flex items-center gap-3 rounded-lg border border-ink-200 bg-white p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <CalendarClock size={20} />
              </div>
              <div>
                <div className="text-sm font-semibold text-ink-900">Amenities</div>
                <div className="text-xs text-ink-500">Book slots</div>
              </div>
            </button>
          </div>
        </CardBody>
      </Card>

      {/* Main Content Grid: Notices & Bookings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Latest Notices (2 columns) */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader
              title="Latest Notices & Announcements"
              subtitle="Stay updated with society news and maintenance schedules"
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/resident/notices')}
                  className="gap-1 text-brand-600 hover:text-brand-700"
                >
                  View all <ArrowRight size={14} />
                </Button>
              }
            />
            <CardBody>
              {latestNotices.length === 0 ? (
                <EmptyState
                  icon={Megaphone}
                  title="No notices yet"
                  description="Announcements from the management committee will appear here."
                />
              ) : (
                <div className="divide-y divide-ink-100">
                  {latestNotices.map((notice) => (
                    <div
                      key={notice.id}
                      onClick={() => navigate('/resident/notices')}
                      className="group -mx-2 cursor-pointer rounded-lg p-3 transition hover:bg-ink-50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {notice.pinned && (
                              <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-xs font-medium text-amber-700">
                                <Pin size={12} /> Pinned
                              </span>
                            )}
                            <Badge tone="neutral">{notice.category || 'General'}</Badge>
                            <span className="text-xs text-ink-400">
                              {formatDate(notice.createdAt)}
                            </span>
                          </div>
                          <h4 className="font-semibold text-ink-900 group-hover:text-brand-600">
                            {notice.title}
                          </h4>
                          <p className="line-clamp-2 text-sm text-ink-600">
                            {notice.body}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Upcoming Bookings (1 column) */}
        <div>
          <Card className="h-full">
            <CardHeader
              title="Upcoming Bookings"
              subtitle="Your next 2 scheduled slots"
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/resident/amenities')}
                  className="gap-1 text-brand-600 hover:text-brand-700"
                >
                  View all <ArrowRight size={14} />
                </Button>
              }
            />
            <CardBody>
              {nextTwoBookings.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="No upcoming bookings"
                  description="You haven't reserved any amenities for upcoming days."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate('/resident/amenities')}
                      className="mt-2"
                    >
                      Book an Amenity
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {nextTwoBookings.map((booking) => {
                    const amenity = amenities.find((a) => a.id === booking.amenityId);
                    return (
                      <div
                        key={booking.id}
                        className="rounded-lg border border-ink-200 bg-ink-50/50 p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-ink-900">
                            {amenity?.name || 'Amenity'}
                          </span>
                          <Badge tone="success">
                            <CheckCircle2 size={12} className="mr-1 inline" />
                            {booking.status}
                          </Badge>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs text-ink-600">
                          <span className="font-medium text-brand-700">
                            {formatDate(booking.date)}
                          </span>
                          <span className="font-mono">{booking.slot}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
