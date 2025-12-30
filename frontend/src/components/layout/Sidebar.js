import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Dashboard, 
  CalendarMonth, 
  Groups, 
  EmojiEvents, 
  SportsSoccer, 
  Campaign, 
  Settings, 
  Logout 
} from '@mui/icons-material';

const menuItems = [
  { label: 'Overview', icon: Dashboard, path: '/dashboard' },
  { label: 'Fixtures', icon: CalendarMonth, path: '/dashboard/fixtures' },
  { label: 'Teams', icon: Groups, path: '/dashboard/teams' },
  { label: 'Divisions', icon: EmojiEvents, path: '/dashboard/divisions' },
  { label: 'Referees', icon: SportsSoccer, path: '/dashboard/referees' },
  { label: 'Broadcasts', icon: Campaign, path: '/dashboard/announcements' },
];

const Sidebar = () => {
  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col fixed inset-y-0 z-50 transition-transform duration-300 md:translate-x-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg">
             <SportsSoccer className="text-primary h-6 w-6" />
          </div>
          <span className="font-bold text-lg tracking-tight text-sidebar-foreground">LeagueOS</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <div className="mb-4">
             <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Menu
             </p>
             {menuItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors
                    ${isActive 
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm ring-1 ring-inset ring-sidebar-border' 
                      : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                    }
                  `}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
             ))}
        </div>

        <div>
           <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              System
           </p>
           <NavLink
              to="/dashboard/settings"
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors
                ${isActive 
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground' 
                  : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                }
              `}
            >
              <Settings className="h-4 w-4" />
              Settings
            </NavLink>
        </div>
      </nav>

      {/* Footer / User Profile snippet */}
      <div className="p-4 border-t border-sidebar-border">
        <button className="flex items-center gap-3 w-full p-2 rounded-md hover:bg-sidebar-accent transition-colors text-left group">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs ring-2 ring-background">
                AD
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate">Admin User</p>
                <p className="text-xs text-muted-foreground truncate">admin@league.com</p>
            </div>
            <Logout className="h-4 w-4 text-muted-foreground group-hover:text-destructive transition-colors" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
