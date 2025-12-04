// Football-specific position definitions

const POSITIONS = {
  GOALKEEPER: 'Goalkeeper',
  DEFENDER: 'Defender',
  MIDFIELDER: 'Midfielder',
  FORWARD: 'Forward'
};

const DETAILED_POSITIONS = {
  // Goalkeepers
  GK: { name: 'Goalkeeper', category: 'Goalkeeper', abbreviation: 'GK' },
  
  // Defenders
  CB: { name: 'Centre Back', category: 'Defender', abbreviation: 'CB' },
  LB: { name: 'Left Back', category: 'Defender', abbreviation: 'LB' },
  RB: { name: 'Right Back', category: 'Defender', abbreviation: 'RB' },
  LWB: { name: 'Left Wing Back', category: 'Defender', abbreviation: 'LWB' },
  RWB: { name: 'Right Wing Back', category: 'Defender', abbreviation: 'RWB' },
  SW: { name: 'Sweeper', category: 'Defender', abbreviation: 'SW' },
  
  // Midfielders
  CDM: { name: 'Defensive Midfielder', category: 'Midfielder', abbreviation: 'CDM' },
  CM: { name: 'Central Midfielder', category: 'Midfielder', abbreviation: 'CM' },
  CAM: { name: 'Attacking Midfielder', category: 'Midfielder', abbreviation: 'CAM' },
  LM: { name: 'Left Midfielder', category: 'Midfielder', abbreviation: 'LM' },
  RM: { name: 'Right Midfielder', category: 'Midfielder', abbreviation: 'RM' },
  LW: { name: 'Left Winger', category: 'Midfielder', abbreviation: 'LW' },
  RW: { name: 'Right Winger', category: 'Midfielder', abbreviation: 'RW' },
  
  // Forwards
  ST: { name: 'Striker', category: 'Forward', abbreviation: 'ST' },
  CF: { name: 'Centre Forward', category: 'Forward', abbreviation: 'CF' },
  LF: { name: 'Left Forward', category: 'Forward', abbreviation: 'LF' },
  RF: { name: 'Right Forward', category: 'Forward', abbreviation: 'RF' }
};

const FORMATIONS = [
  '4-4-2',
  '4-3-3',
  '4-2-3-1',
  '3-5-2',
  '3-4-3',
  '5-3-2',
  '4-5-1',
  '4-1-4-1',
  '3-4-2-1',
  '4-3-2-1'
];

module.exports = {
  POSITIONS,
  DETAILED_POSITIONS,
  FORMATIONS
};
