import React from 'react';
import { Role } from '../../types';
import { Calendar, User as UserIcon, Check } from 'lucide-react';

interface RoleSelectorProps {
  selectedRole: Role;
  onSelectRole: (role: Role) => void;
  mode?: 'register' | 'login';
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({
  selectedRole,
  onSelectRole,
  mode = 'register',
}) => {
  const roles: {
    id: Role;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'organizer',
      label: 'Organizer',
      icon: <Calendar className="w-4 h-4" />,
    },
    {
      id: 'attendee',
      label: 'Attendee',
      icon: <UserIcon className="w-4 h-4" />,
    },
  ];

  return (
    <div>
      {/* Role Selection Bar */}
      <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#F5F6FF] rounded-2xl border border-indigo-100/80">
        {roles.map(r => {
          const isSelected = selectedRole === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectRole(r.id)}
              className={`relative flex flex-col items-center justify-center py-2.5 px-2 rounded-xl transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-r from-[#4F6BED] to-[#A855F7] text-white shadow-md shadow-[#4F6BED]/25 border border-transparent font-bold ring-2 ring-[#D946EF]/40'
                  : 'text-slate-600 hover:text-[#0B1230] hover:bg-white font-medium'
              }`}
            >
              {isSelected && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#D946EF] text-white rounded-full flex items-center justify-center shadow-xs">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
              <div
                className={`p-1.5 rounded-lg mb-1 transition-colors ${
                  isSelected ? 'bg-white/20 text-white' : 'text-slate-400'
                }`}
              >
                {r.icon}
              </div>
              <span className="text-xs font-bold tracking-tight">{r.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

