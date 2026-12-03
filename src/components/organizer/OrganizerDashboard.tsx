import React from 'react';
import { OrganizerLayout } from './dashboard/OrganizerLayout';

interface OrganizerDashboardProps {
  onLogout?: () => void;
}

export const OrganizerDashboard: React.FC<OrganizerDashboardProps> = ({ onLogout }) => {
  return <OrganizerLayout onLogoutToHome={onLogout || (() => {})} />;
};
