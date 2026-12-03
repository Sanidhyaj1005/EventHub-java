import React from 'react';
import { Edit2, Trash2, Shield, Calendar, User as UserIcon } from 'lucide-react';
import { AdminUserData } from './UserModal';

interface RecentUsersProps {
  users: AdminUserData[];
  onViewAll: () => void;
  onEdit: (user: AdminUserData) => void;
  onDelete: (user: AdminUserData) => void;
  limit?: number;
}

export const RecentUsers: React.FC<RecentUsersProps> = ({
  users,
  onViewAll,
  onEdit,
  onDelete,
  limit,
}) => {
  const displayUsers = limit ? users.slice(0, limit) : users;
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Users</h3>
          <p className="text-xs text-slate-500 mt-0.5">Newly registered platform accounts</p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-semibold text-[#4F6BED] hover:text-[#D946EF] transition-colors cursor-pointer"
        >
          View All Users
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-medium">
              <th className="py-3 px-3">Name</th>
              <th className="py-3 px-3">Email</th>
              <th className="py-3 px-3">Role</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Joined</th>
              <th className="py-3 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {displayUsers.map(user => (
              <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-3 font-semibold text-slate-900 truncate max-w-[150px]">
                  {user.name}
                </td>

                <td className="py-3 px-3 text-slate-500 font-mono text-[11px] truncate max-w-[160px]">
                  {user.email}
                </td>

                <td className="py-3 px-3">
                  <div className="flex items-center gap-1.5">
                    {user.role === 'admin' && <Shield className="w-3.5 h-3.5 text-purple-600" />}
                    {user.role === 'organizer' && <Calendar className="w-3.5 h-3.5 text-amber-600" />}
                    {user.role === 'attendee' && <UserIcon className="w-3.5 h-3.5 text-blue-600" />}
                    <span className="capitalize font-medium text-slate-800">{user.role}</span>
                  </div>
                </td>

                <td className="py-3 px-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      user.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        user.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                    {user.status}
                  </span>
                </td>

                <td className="py-3 px-3 text-slate-500 text-[11px]">
                  {user.joined}
                </td>

                <td className="py-3 px-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(user)}
                      className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
                      title="Edit user"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(user)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Delete user"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
