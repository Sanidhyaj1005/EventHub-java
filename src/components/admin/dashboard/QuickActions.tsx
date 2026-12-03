import React from 'react';
import {
  UserPlus,
  CheckSquare,
  Users,
  Ticket,
  Sliders,
  ChevronRight,
} from 'lucide-react';

interface QuickActionsProps {
  onAddUser: () => void;
  onReviewApprovals: () => void;
  onViewRegistrations: () => void;
  onViewTicketSales: () => void;
  onManageSettings: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onAddUser,
  onReviewApprovals,
  onViewRegistrations,
  onViewTicketSales,
  onManageSettings,
}) => {
  const actions = [
    {
      title: '+ Add New User',
      icon: <UserPlus className="w-4 h-4 text-[#4F6BED]" />,
      iconBg: 'bg-indigo-50',
      onClick: onAddUser,
    },
    {
      title: 'Review Event Approvals',
      icon: <CheckSquare className="w-4 h-4 text-amber-600" />,
      iconBg: 'bg-amber-50',
      onClick: onReviewApprovals,
    },
    {
      title: 'View Registrations',
      icon: <Users className="w-4 h-4 text-blue-600" />,
      iconBg: 'bg-blue-50',
      onClick: onViewRegistrations,
    },
    {
      title: 'View Ticket Sales',
      icon: <Ticket className="w-4 h-4 text-emerald-600" />,
      iconBg: 'bg-emerald-50',
      onClick: onViewTicketSales,
    },
    {
      title: 'Manage System Settings',
      icon: <Sliders className="w-4 h-4 text-purple-600" />,
      iconBg: 'bg-purple-50',
      onClick: onManageSettings,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900 tracking-tight">Quick Actions</h3>
        <p className="text-xs text-slate-500 mt-0.5">Shortcuts for frequent administrative tasks</p>
      </div>

      <div className="space-y-2">
        {actions.map((act, index) => (
          <button
            key={index}
            type="button"
            onClick={act.onClick}
            className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/70 transition-all duration-150 group cursor-pointer text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg ${act.iconBg} flex items-center justify-center shrink-0`}>
                {act.icon}
              </div>
              <span className="text-xs font-semibold text-slate-800 group-hover:text-slate-900">
                {act.title}
              </span>
            </div>

            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all" />
          </button>
        ))}
      </div>
    </div>
  );
};
