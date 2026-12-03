import React from 'react';
import { AttendeeLayout } from './dashboard/AttendeeLayout';

interface AttendeeDashboardProps {
  onLogout?: () => void;
}

export const AttendeeDashboard: React.FC<AttendeeDashboardProps> = ({ onLogout }) => {
  return <AttendeeLayout onLogoutToHome={onLogout || (() => {})} />;
};
