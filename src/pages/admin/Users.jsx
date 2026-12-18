import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { Loader2 } from 'lucide-react';

export const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get('/admin/users');
        setUsers(data.users || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#858585]" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#181818]">Users</h1>
          <p className="text-sm text-[#555555] mt-1">{users.length} registered user{users.length === 1 ? '' : 's'}</p>
        </div>
      </div>

      <div className="bg-white border border-[#DCDCDC] rounded-3xl overflow-hidden shadow-sm">
        {users.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#555555]">No registered users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#EEEEEC] text-xs font-semibold text-[#555555]">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Onboarding</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEEEC]">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-[#FAFAFA]">
                    <td className="px-6 py-4 font-semibold text-[#181818]">{u.name}</td>
                    <td className="px-6 py-4 text-[#555555]">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#F5F5F2] text-[#444444]">
                        {u.onboardingStatus || 'NOT_STARTED'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                        {u.accountStatus || 'active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#555555]">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
