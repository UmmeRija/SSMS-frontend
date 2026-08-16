import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, DollarSign, AlertCircle, Ticket, ArrowRight } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import StatCard from '../../components/ui/StatCard';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import { useCollection } from '../../hooks/useCollection';
import { formatPKR, formatDate, formatDateTime } from '../../utils/format';

export default function Dashboard() {
  const residents = useCollection('residents');
  const bills = useCollection('bills');
  const complaints = useCollection('complaints');
  const visitors = useCollection('visitors');
  const gateLogs = useCollection('gateLogs');
  const flats = useCollection('flats');

  const flatMap = useMemo(() => {
    return (flats || []).reduce((acc, f) => {
      acc[f.id] = f.number;
      return acc;
    }, {});
  }, [flats]);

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

  const openComplaintsCount = useMemo(() => {
    return (complaints || []).filter((c) => c.status !== 'Resolved').length;
  }, [complaints]);

  const activeVisitorsCount = useMemo(() => {
    return (visitors || []).filter((v) => v.status === 'Active').length;
  }, [visitors]);

  const collectionPieData = useMemo(() => {
    return [
      { name: 'Collected', value: summary.collected, color: '#2d8a7d' },
      { name: 'Pending', value: summary.pending, color: '#f59e0b' },
      { name: 'Overdue', value: summary.overdue, color: '#ef4444' },
    ];
  }, [summary]);

  const complaintCategoryData = useMemo(() => {
    const categories = ['Plumbing', 'Electrical', 'Elevator', 'Cleaning', 'Security', 'Other'];
    return categories.map((cat) => {
      const count = (complaints || []).filter((c) => c.category === cat).length;
      return { category: cat, count };
    });
  }, [complaints]);

  const recentComplaints = useMemo(() => {
    return [...(complaints || [])]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [complaints]);

  const recentGateLogs = useMemo(() => {
    return [...(gateLogs || [])]
      .sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn))
      .slice(0, 5);
  }, [gateLogs]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        description="Real-time society management metrics, collections, complaints, and security activity."
      />

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Residents"
          value={residents.length}
          icon={Users}
          tone="brand"
          hint={`${flats.length} total flats`}
        />
        <StatCard
          label="Monthly Collection"
          value={formatPKR(summary.collected)}
          icon={DollarSign}
          tone="brand"
          hint={`Of ${formatPKR(summary.totalDue)} billed`}
        />
        <StatCard
          label="Open Complaints"
          value={openComplaintsCount}
          icon={AlertCircle}
          tone={openComplaintsCount > 0 ? 'warning' : 'neutral'}
          hint="Requires technician action"
        />
        <StatCard
          label="Active Visitor Passes"
          value={activeVisitorsCount}
          icon={Ticket}
          tone="neutral"
          hint="Currently valid visitor passes"
        />
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Collection Overview Chart */}
        <Card>
          <CardHeader
            title="Collection Overview"
            subtitle="Breakdown of paid, pending, and overdue amounts"
            action={
              <Button as={Link} to="/admin/billing" variant="ghost" size="sm">
                Billing <ArrowRight size={14} className="ml-1" />
              </Button>
            }
          />
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={collectionPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {collectionPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [formatPKR(val), 'Amount']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #d5d9de' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex justify-center gap-6 text-sm">
              {collectionPieData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-ink-600">{item.name}:</span>
                  <span className="font-semibold text-ink-900">{formatPKR(item.value)}</span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Complaints Breakdown Chart */}
        <Card>
          <CardHeader
            title="Complaints by Category"
            subtitle="Distribution of reported maintenance & service issues"
            action={
              <Button as={Link} to="/admin/helpdesk" variant="ghost" size="sm">
                Helpdesk <ArrowRight size={14} className="ml-1" />
              </Button>
            }
          />
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={complaintCategoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#687184' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#687184' }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #d5d9de' }} />
                  <Bar dataKey="count" name="Complaints" fill="#2d8a7d" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Latest Complaints */}
        <Card>
          <CardHeader
            title="Recent Complaints"
            subtitle="Latest helpdesk tickets submitted by residents"
            action={
              <Button as={Link} to="/admin/helpdesk" variant="ghost" size="sm">
                View All
              </Button>
            }
          />
          <CardBody className="divide-y divide-ink-100 p-0">
            {recentComplaints.length === 0 ? (
              <div className="p-5 text-center text-sm text-ink-500">No complaints reported yet.</div>
            ) : (
              recentComplaints.map((item) => (
                <div key={item.id} className="flex items-start justify-between p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink-900">
                        {flatMap[item.flatId] || 'Flat'}
                      </span>
                      <span className="text-xs text-ink-400">•</span>
                      <span className="text-xs font-medium text-ink-600">{item.category}</span>
                    </div>
                    <p className="line-clamp-1 text-sm text-ink-600">{item.description}</p>
                    <p className="text-xs text-ink-400">{formatDate(item.createdAt)}</p>
                  </div>
                  <Badge>{item.status}</Badge>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        {/* Latest Gate Logs */}
        <Card>
          <CardHeader
            title="Recent Gate Logs"
            subtitle="Latest visitor & staff check-ins at main gate"
            action={
              <Button as={Link} to="/admin/security-logs" variant="ghost" size="sm">
                View All
              </Button>
            }
          />
          <CardBody className="divide-y divide-ink-100 p-0">
            {recentGateLogs.length === 0 ? (
              <div className="p-5 text-center text-sm text-ink-500">No gate logs recorded today.</div>
            ) : (
              recentGateLogs.map((log) => (
                <div key={log.id} className="flex items-start justify-between p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink-900">{log.name}</span>
                      <Badge tone="neutral" className="text-[10px] uppercase">
                        {log.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-500">
                      Visiting Flat: <span className="font-medium text-ink-700">{flatMap[log.flatId] || '—'}</span>
                      {log.vehicleNumber !== '—' && ` • Vehicle: ${log.vehicleNumber}`}
                    </p>
                    <p className="text-xs text-ink-400">{formatDateTime(log.checkIn)}</p>
                  </div>
                  <div className="text-right">
                    {log.overstay && (
                      <Badge tone="danger" className="mb-1">
                        Overstay
                      </Badge>
                    )}
                    <div>
                      <span className="text-xs text-ink-500">
                        {log.checkOut ? `Out: ${formatDateTime(log.checkOut).split(', ')[1] || formatDateTime(log.checkOut)}` : 'Inside'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
