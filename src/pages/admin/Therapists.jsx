import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { Loader2 } from 'lucide-react';

export const AdminTherapists = () => {
  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTherapists = async () => {
      try {
        const { data } = await API.get('/admin/therapists');
        setTherapists(data.therapists || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTherapists();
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#181818]">Therapists</h1>
          <p className="text-sm text-[#555555] mt-1">{therapists.length} registered therapist{therapists.length === 1 ? '' : 's'}</p>
        </div>
        <Link
          to="/admin/verification"
          className="bg-[#202020] text-white px-5 py-2.5 rounded-full text-xs font-semibold hover:bg-[#333333] transition-colors self-start sm:self-auto"
        >
          Review Pending Applications
        </Link>
      </div>

      <div className="bg-white border border-[#DCDCDC] rounded-3xl overflow-hidden shadow-sm">
        {therapists.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#555555]">No registered therapists found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#EEEEEC] text-xs font-semibold text-[#555555]">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Qualification</th>
                  <th className="px-6 py-4">Experience</th>
                  <th className="px-6 py-4">Session Fee</th>
                  <th className="px-6 py-4">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEEEC]">
                {therapists.map((t) => {
                  const status = t.therapistProfile?.verificationStatus || 'INCOMPLETE';
                  const statusClass =
                    status === 'APPROVED'
                      ? 'bg-emerald-50 text-emerald-700'
                      : status === 'PENDING_APPROVAL'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-[#F5F5F2] text-[#555555]';

                  return (
                    <tr key={t._id} className="hover:bg-[#FAFAFA]">
                      <td className="px-6 py-4 font-semibold text-[#181818]">{t.name}</td>
                      <td className="px-6 py-4 text-[#555555]">{t.email}</td>
                      <td className="px-6 py-4 text-[#444444]">{t.therapistProfile?.qualifications || '—'}</td>
                      <td className="px-6 py-4 text-[#444444]">
                        {t.therapistProfile?.yearsExperience != null ? `${t.therapistProfile.yearsExperience} yrs` : '—'}
                      </td>
                      <td className="px-6 py-4 text-[#444444]">
                        {t.therapistProfile?.hourlyRate != null ? `₹${t.therapistProfile.hourlyRate}` : '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusClass}`}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
