import React from 'react';

const StatusBadge = ({ status }) => {
  const getStyles = (status) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'completed':
      case 'verified':
      case 'approved':
      case 'win':
        return 'bg-sport-win/10 text-sport-win border-sport-win/20';
      case 'pending':
      case 'upcoming':
      case 'scheduled':
      case 'draw':
        return 'bg-sport-draw/10 text-sport-draw border-sport-draw/20';
      case 'cancelled':
      case 'banned':
      case 'loss':
      case 'rejected':
      case 'inactive':
        return 'bg-sport-loss/10 text-sport-loss border-sport-loss/20';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${getStyles(status)} capitalize`}>
      {status}
    </span>
  );
};

export default StatusBadge;
