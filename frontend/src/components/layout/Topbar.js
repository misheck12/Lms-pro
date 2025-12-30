import React from 'react';
import { Notifications, Search, HelpOutline } from '@mui/icons-material';
import { useLeague } from '../../context/LeagueContext';

const Topbar = () => {
  const { leagues, selectedLeague, selectLeague } = useLeague();

  return (
    <header className="h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10 px-6 flex items-center justify-between gap-4">
      {/* Left: League Selector & Search */}
      <div className="flex items-center gap-4 flex-1">
        
        {/* League Selector */}
        {selectedLeague && (
            <div className="relative min-w-[200px]">
                <select
                    value={selectedLeague._id}
                    onChange={(e) => selectLeague(e.target.value)}
                    className="w-full pl-3 pr-8 py-2 bg-muted/50 border border-input rounded-md text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary appearance-none cursor-pointer hover:bg-muted"
                >
                    {leagues.map(league => (
                        <option key={league._id} value={league._id}>
                            {league.name}
                        </option>
                    ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-muted-foreground">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </div>
        )}

        <div className="relative w-full max-w-md hidden md:block">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input 
              type="text"
              placeholder="Search teams, fixtures, or referees..."
              className="flex h-9 w-full rounded-md border border-input bg-transparent pl-9 pr-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        <button className="rounded-full p-2 hover:bg-accent text-foreground transition-colors relative">
            <Notifications className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive border-2 border-background"></span>
        </button>
        <button className="rounded-full p-2 hover:bg-accent text-foreground transition-colors">
            <HelpOutline className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
