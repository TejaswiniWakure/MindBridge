import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supportCircleAPI } from '../../api/endpoints';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import {
  Users,
  Phone,
  ShieldAlert,
  Lock,
  Plus,
  Trash2,
  X,
  MessageCircleHeart,
  Activity,
  Sparkles,
  CheckCircle2,
  Send
} from 'lucide-react';

const RELATIONS = ['Friend', 'Family Member', 'Partner', 'Sibling', 'Parent', 'Mentor', 'Trusted Adult'];

export const SupportCircle = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [circle, setCircle] = useState([]);
  const [activities, setActivities] = useState([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [savingMember, setSavingMember] = useState(false);
  const [form, setForm] = useState({
    name: '',
    relation: 'Friend',
    phone: '',
    email: '',
    permissions: {
      emergencyAlerts: true,
      planProgress: false,
      wellnessSummary: false
    }
  });

  // Support activity composer
  const [activityType, setActivityType] = useState('CHECK_IN_PING');
  const [activityMemberId, setActivityMemberId] = useState('');
  const [activityNote, setActivityNote] = useState('');
  const [loggingActivity, setLoggingActivity] = useState(false);

  const fetchCircle = async () => {
    try {
      const { data } = await supportCircleAPI.get();
      const loadedMembers = data?.members || [];
      setCircle(loadedMembers);
      setActivities(data?.activities || []);
      if (loadedMembers.length > 0 && !activityMemberId) {
        setActivityMemberId(loadedMembers[0]._id);
      }
    } catch (err) {
      console.error(err);
      addToast('Failed to load Support Circle.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCircle();
  }, []);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      return addToast('Please enter a name and phone number.', 'error');
    }
    setSavingMember(true);
    try {
      const { data } = await supportCircleAPI.addMember(form);
      if (data?.member) {
        setCircle((prev) => [data.member, ...prev]);
        setActivityMemberId((prev) => prev || data.member._id);
      }
      if (data?.activity) {
        setActivities((prev) => [data.activity, ...prev]);
      }
      addToast(`${form.name} added to your Support Circle.`, 'success');
      setShowAddModal(false);
      setForm({
        name: '',
        relation: 'Friend',
        phone: '',
        email: '',
        permissions: { emergencyAlerts: true, planProgress: false, wellnessSummary: false }
      });
    } catch (err) {
      addToast(err?.response?.data?.message || 'Could not add member.', 'error');
    } finally {
      setSavingMember(false);
    }
  };

  const handleTogglePermission = async (member, key) => {
    const updatedPermissions = {
      ...(member.permissions || {}),
      [key]: !member.permissions?.[key]
    };
    setCircle((prev) =>
      prev.map((m) => (m._id === member._id ? { ...m, permissions: updatedPermissions } : m))
    );
    try {
      const { data } = await supportCircleAPI.updateMember(member._id, {
        permissions: updatedPermissions
      });
      if (data?.activity) {
        setActivities((prev) => [data.activity, ...prev]);
      }
      addToast('Privacy permission updated.', 'success');
    } catch (err) {
      // Revert on failure
      setCircle((prev) => prev.map((m) => (m._id === member._id ? member : m)));
      addToast('Failed to update permission.', 'error');
    }
  };

  const handleRemoveMember = async (member) => {
    try {
      const { data } = await supportCircleAPI.removeMember(member._id);
      setCircle((prev) => prev.filter((m) => m._id !== member._id));
      if (data?.activity) setActivities((prev) => [data.activity, ...prev]);
      addToast(`${member.name} removed from Support Circle.`, 'success');
    } catch {
      addToast('Could not remove member.', 'error');
    }
  };

  const handleLogActivity = async (e) => {
    e.preventDefault();
    if (loggingActivity) return;
    setLoggingActivity(true);
    try {
      const { data } = await supportCircleAPI.logActivity({
        memberId: activityMemberId || null,
        type: activityType,
        note: activityNote.trim()
      });
      if (data?.activity) {
        setActivities((prev) => [data.activity, ...prev]);
      }
      setActivityNote('');
      addToast('Support activity recorded!', 'success');
    } catch {
      addToast('Could not log activity.', 'error');
    } finally {
      setLoggingActivity(false);
    }
  };

  const handleQuickMemberReachOut = async (member) => {
    try {
      const { data } = await supportCircleAPI.logActivity({
        memberId: member._id,
        type: 'CHECK_IN_PING',
        note: `Reached out to ${member.name} (${member.relation}).`
      });
      if (data?.activity) setActivities((prev) => [data.activity, ...prev]);
      addToast(`Logged support check-in with ${member.name}.`, 'success');
    } catch {
      addToast('Could not record reach-out.', 'error');
    }
  };

  const handleEmergencyTrustedContact = async () => {
    const emergencyMember = circle.find((m) => m.permissions?.emergencyAlerts) || circle[0];
    if (!emergencyMember) {
      addToast('Add a trusted person first to enable instant emergency contact.', 'error');
      setShowAddModal(true);
      return;
    }
    try {
      const { data } = await supportCircleAPI.logActivity({
        memberId: emergencyMember._id,
        type: 'EMERGENCY_PING',
        note: `Prepared immediate outreach to ${emergencyMember.name} (${emergencyMember.phone}).`
      });
      if (data?.activity) setActivities((prev) => [data.activity, ...prev]);
      addToast(`Ready to contact ${emergencyMember.name}: ${emergencyMember.phone}`, 'success');
    } catch {
      // still show phone number
      addToast(`Contact ${emergencyMember.name}: ${emergencyMember.phone}`, 'success');
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 space-y-8 pb-20 animate-in fade-in duration-500 font-sans pt-4">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[#DCE7F2] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight mb-1">Support Circle</h1>
          <p className="text-[#475569] text-sm">
            Manage trusted connections, privacy permissions, and meaningful check-in activities.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-[#0F172A] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#1E3A5F] transition-colors flex items-center gap-2 shadow-sm shrink-0"
        >
          <Plus size={16} /> Add Member
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: MEMBERS + ACTIVITY */}
        <div className="lg:col-span-2 space-y-6">
          {circle.length === 0 ? (
            <div className="bg-white border border-[#DCE7F2] rounded-3xl p-10 text-center shadow-sm">
              <div className="w-14 h-14 bg-[#EAF2FA] rounded-full flex items-center justify-center mx-auto mb-4 text-[#1E3A5F]">
                <Users size={26} />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-2">No trusted connections yet</h3>
              <p className="text-[#475569] text-sm max-w-sm mx-auto mb-6">
                Add someone you trust so they can support you when you need them. You always control what they can see.
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-[#0F172A] text-white px-7 py-2.5 rounded-full text-sm font-semibold hover:bg-[#1E3A5F] transition-colors"
              >
                Invite Trusted Person
              </button>
            </div>
          ) : (
            circle.map((member) => (
              <div key={member._id} className="bg-white border border-[#DCE7F2] rounded-3xl p-6 shadow-sm">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 border-b border-[#EAF2FA] pb-5">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-[#EAF2FA] flex items-center justify-center text-[#0F172A] font-bold text-base">
                      {member.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-[#0F172A]">{member.name}</h4>
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                          {member.status || 'ACTIVE'}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#475569] mt-0.5">
                        {member.relation} · {member.phone}
                        {member.email ? ` · ${member.email}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickMemberReachOut(member)}
                      className="px-3 py-1.5 rounded-lg bg-[#F4F8FB] border border-[#DCE7F2] text-xs font-semibold text-[#0F172A] hover:bg-[#EAF2FA] flex items-center gap-1.5 transition-colors"
                    >
                      <MessageCircleHeart size={13} /> Reach Out
                    </button>
                    <a
                      href={`tel:${member.phone}`}
                      className="px-3 py-1.5 rounded-lg bg-[#F4F8FB] border border-[#DCE7F2] text-xs font-semibold text-[#0F172A] hover:bg-[#EAF2FA] flex items-center gap-1.5 transition-colors"
                    >
                      <Phone size={13} /> Call
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member)}
                      className="p-2 rounded-lg text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Remove member"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div>
                  <h5 className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Lock size={12} /> Sharing Permissions (Click to toggle)
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="flex items-center gap-3 p-3 bg-[#F4F8FB] rounded-xl border border-[#DCE7F2] cursor-pointer hover:border-[#94A3B8] transition-colors">
                      <input
                        type="checkbox"
                        checked={Boolean(member.permissions?.emergencyAlerts)}
                        onChange={() => handleTogglePermission(member, 'emergencyAlerts')}
                        className="accent-[#0F172A] w-4 h-4"
                      />
                      <span className="text-xs font-semibold text-[#0F172A]">Emergency Alerts</span>
                    </label>

                    <label className="flex items-center gap-3 p-3 bg-[#F4F8FB] rounded-xl border border-[#DCE7F2] cursor-pointer hover:border-[#94A3B8] transition-colors">
                      <input
                        type="checkbox"
                        checked={Boolean(member.permissions?.planProgress)}
                        onChange={() => handleTogglePermission(member, 'planProgress')}
                        className="accent-[#0F172A] w-4 h-4"
                      />
                      <span className="text-xs font-semibold text-[#0F172A]">Plan Progress</span>
                    </label>

                    <label className="flex items-center gap-3 p-3 bg-[#F4F8FB] rounded-xl border border-[#DCE7F2] cursor-pointer hover:border-[#94A3B8] transition-colors">
                      <input
                        type="checkbox"
                        checked={Boolean(member.permissions?.wellnessSummary)}
                        onChange={() => handleTogglePermission(member, 'wellnessSummary')}
                        className="accent-[#0F172A] w-4 h-4"
                      />
                      <span className="text-xs font-semibold text-[#0F172A]">Wellness Summary</span>
                    </label>

                    <div className="flex items-center gap-3 p-3 bg-red-50/60 rounded-xl border border-red-100 opacity-60">
                      <input type="checkbox" checked={false} disabled className="accent-red-500 w-4 h-4" />
                      <span className="text-xs font-semibold text-red-900 line-through">Private Journal (Never Shared)</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* SUPPORT CIRCLE ACTIVITY SECTION */}
          <div className="bg-white border border-[#DCE7F2] rounded-3xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-[#EAF2FA] pb-4">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-[#1E3A5F]" />
                <h3 className="text-sm font-bold text-[#0F172A]">Support Circle Activity</h3>
              </div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Stay connected & log meaningful check-ins
              </span>
            </div>

            {/* Log Support Activity Form */}
            <form onSubmit={handleLogActivity} className="bg-[#F4F8FB] border border-[#DCE7F2] rounded-2xl p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="bg-white border border-[#DCE7F2] rounded-xl px-3 py-2 text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#1E3A5F]"
                >
                  <option value="CHECK_IN_PING">Send Support Check-In</option>
                  <option value="SHARE_WIN">Share Wellness Plan Milestone</option>
                  <option value="CALL_LOGGED">Log Supportive Call / Talk</option>
                </select>

                <select
                  value={activityMemberId}
                  onChange={(e) => setActivityMemberId(e.target.value)}
                  className="bg-white border border-[#DCE7F2] rounded-xl px-3 py-2 text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#1E3A5F]"
                >
                  <option value="">General Support Circle</option>
                  {circle.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.relation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={activityNote}
                  onChange={(e) => setActivityNote(e.target.value)}
                  placeholder="Optional note (e.g., Shared today's progress or had a 10-min chat)..."
                  className="flex-1 bg-white border border-[#DCE7F2] rounded-xl px-3.5 py-2 text-xs text-[#0F172A] focus:outline-none focus:border-[#1E3A5F]"
                />
                <button
                  type="submit"
                  disabled={loggingActivity}
                  className="bg-[#0F172A] text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-[#1E3A5F] transition-colors flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                >
                  <Send size={13} /> Record
                </button>
              </div>
            </form>

            {/* Activity Timeline */}
            <div className="space-y-3">
              {activities.length === 0 ? (
                <p className="text-xs text-[#64748B] italic py-2">
                  No activity yet. Add a trusted member or record your first supportive check-in above.
                </p>
              ) : (
                activities.map((act, idx) => (
                  <div
                    key={act._id || idx}
                    className="flex items-start justify-between gap-4 p-3.5 rounded-2xl bg-[#FAFCFF] border border-[#DCE7F2]/80"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[#EAF2FA] text-[#1E3A5F] flex items-center justify-center shrink-0 mt-0.5">
                        {act.type === 'EMERGENCY_PING' ? (
                          <ShieldAlert size={14} className="text-red-600" />
                        ) : act.type === 'SHARE_WIN' ? (
                          <Sparkles size={14} />
                        ) : (
                          <CheckCircle2 size={14} />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#0F172A]">{act.title}</p>
                        {act.note && <p className="text-xs text-[#475569] mt-0.5">{act.note}</p>}
                      </div>
                    </div>
                    <span className="text-[10px] font-medium text-[#64748B] shrink-0">
                      {act.createdAt
                        ? new Date(act.createdAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        : 'Just now'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: EMERGENCY SUPPORT PATHWAY */}
        <div className="lg:col-span-1">
          <div className="bg-red-50 border border-red-100 rounded-3xl p-6 md:p-7 sticky top-8">
            <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center text-red-500 mb-5 shadow-sm">
              <ShieldAlert size={22} />
            </div>
            <h3 className="text-lg font-bold text-red-900 mb-2">Emergency Pathway</h3>
            <p className="text-xs font-medium text-red-800/80 mb-6 leading-relaxed">
              Not feeling safe or overwhelmed right now? Reach out directly using one of these immediate options.
            </p>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleEmergencyTrustedContact}
                className="w-full bg-white border border-red-200 text-red-900 font-semibold py-3 rounded-xl hover:bg-red-100 transition-colors shadow-sm text-xs"
              >
                Contact Trusted Person
              </button>
              <button
                type="button"
                onClick={() => setShowCrisisModal(true)}
                className="w-full bg-red-600 text-white font-semibold py-3 rounded-xl hover:bg-red-700 transition-colors shadow-sm text-xs"
              >
                Call Crisis Support
              </button>
              <button
                type="button"
                onClick={() => navigate('/app/professionals')}
                className="w-full bg-white border border-red-200 text-red-900 font-semibold py-3 rounded-xl hover:bg-red-100 transition-colors shadow-sm text-xs flex items-center justify-center gap-2"
              >
                <Phone size={14} /> Contact Professional
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ADD MEMBER MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCE7F2] rounded-3xl max-w-md w-full p-6 md:p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EAF2FA] pb-3">
              <h3 className="text-lg font-bold text-[#0F172A]">Add Trusted Person</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#64748B] hover:text-[#0F172A]">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Aarav / Mom / Priya"
                  className="w-full bg-[#F4F8FB] border border-[#DCE7F2] rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569] uppercase tracking-wider mb-1">
                    Relationship *
                  </label>
                  <select
                    value={form.relation}
                    onChange={(e) => setForm({ ...form, relation: e.target.value })}
                    className="w-full bg-[#F4F8FB] border border-[#DCE7F2] rounded-xl px-3 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:border-[#1E3A5F]"
                  >
                    {RELATIONS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#475569] uppercase tracking-wider mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#F4F8FB] border border-[#DCE7F2] rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:border-[#1E3A5F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#475569] uppercase tracking-wider mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full bg-[#F4F8FB] border border-[#DCE7F2] rounded-xl px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-semibold text-[#475569] uppercase tracking-wider">Permissions</p>
                <label className="flex items-center gap-2.5 text-xs font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.permissions.emergencyAlerts}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        permissions: { ...form.permissions, emergencyAlerts: e.target.checked }
                      })
                    }
                    className="accent-[#0F172A]"
                  />
                  Emergency Alerts
                </label>
                <label className="flex items-center gap-2.5 text-xs font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.permissions.planProgress}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        permissions: { ...form.permissions, planProgress: e.target.checked }
                      })
                    }
                    className="accent-[#0F172A]"
                  />
                  Share Plan Progress Milestones
                </label>
                <label className="flex items-center gap-2.5 text-xs font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.permissions.wellnessSummary}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        permissions: { ...form.permissions, wellnessSummary: e.target.checked }
                      })
                    }
                    className="accent-[#0F172A]"
                  />
                  Share Weekly Focus Summary
                </label>
              </div>

              <button
                type="submit"
                disabled={savingMember}
                className="w-full bg-[#0F172A] text-white py-3 rounded-xl text-sm font-semibold hover:bg-[#1E3A5F] transition-colors disabled:opacity-50"
              >
                {savingMember ? 'Adding...' : 'Add to Support Circle'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CRISIS SUPPORT MODAL */}
      {showCrisisModal && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-red-100 rounded-3xl max-w-md w-full p-6 md:p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-red-100 pb-3">
              <div className="flex items-center gap-2 text-red-700 font-bold">
                <ShieldAlert size={18} /> Immediate Crisis Support
              </div>
              <button onClick={() => setShowCrisisModal(false)} className="text-[#64748B] hover:text-[#0F172A]">
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">
              If you are in immediate danger or feeling unsafe, please call local emergency services or speak to a free, confidential helpline right away:
            </p>

            <div className="space-y-2.5">
              <a
                href="tel:988"
                className="flex items-center justify-between p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-900 hover:bg-red-100 transition-colors"
              >
                <div>
                  <p className="text-sm font-bold">988 Suicide & Crisis Lifeline</p>
                  <p className="text-xs text-red-700">24/7 Free Confidential Support (US & Canada)</p>
                </div>
                <Phone size={16} />
              </a>
              <a
                href="tel:9152987821"
                className="flex items-center justify-between p-3.5 rounded-xl bg-[#F4F8FB] border border-[#DCE7F2] text-[#0F172A] hover:bg-[#EAF2FA] transition-colors"
              >
                <div>
                  <p className="text-sm font-bold">iCall Helpline: 9152987821</p>
                  <p className="text-xs text-[#475569]">Psychosocial Support (India)</p>
                </div>
                <Phone size={16} />
              </a>
              <a
                href="tel:112"
                className="flex items-center justify-between p-3.5 rounded-xl bg-[#F4F8FB] border border-[#DCE7F2] text-[#0F172A] hover:bg-[#EAF2FA] transition-colors"
              >
                <div>
                  <p className="text-sm font-bold">112 / 911 Emergency Services</p>
                  <p className="text-xs text-[#475569]">Immediate Medical or Safety Emergency</p>
                </div>
                <Phone size={16} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
