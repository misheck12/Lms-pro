import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Box,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  SportsSoccer as FixtureIcon,
  Groups as TeamIcon,
  SportsScore as RefereeIcon,
  Assessment as ReportIcon,
  CalendarMonth as ScheduleIcon,
  CheckCircle as ClaimIcon,
  Edit as EditIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import usePermissions from '../hooks/usePermissions';
import { ROLES } from '../utils/permissions';

const QuickActionsPanel = () => {
  const navigate = useNavigate();
  const { hasRole, hasPermission } = usePermissions();

  // Define role-specific quick actions
  const getQuickActions = () => {
    const actions = [];

    // SUPERADMIN & LEAGUE_ADMIN actions
    if (hasRole(ROLES.LEAGUE_ADMIN)) {
      actions.push(
        {
          label: 'Create League',
          icon: <AddIcon />,
          color: 'primary',
          onClick: () => navigate('/leagues/create')
        },
        {
          label: 'Manage Roles',
          icon: <EditIcon />,
          color: 'secondary',
          onClick: () => navigate('/admin/roles')
        }
      );
    }

    // LEAGUE_MANAGER actions
    if (hasRole(ROLES.LEAGUE_MANAGER)) {
      actions.push(
        {
          label: 'Generate Fixtures',
          icon: <ScheduleIcon />,
          color: 'primary',
          onClick: () => navigate('/fixtures/generate')
        },
        {
          label: 'Assign Referees',
          icon: <RefereeIcon />,
          color: 'info',
          onClick: () => navigate('/referees')
        },
        {
          label: 'Enter Results',
          icon: <FixtureIcon />,
          color: 'success',
          onClick: () => navigate('/fixtures')
        },
        {
          label: 'View Reports',
          icon: <ReportIcon />,
          color: 'warning',
          onClick: () => navigate('/statistics')
        }
      );
    }

    // TEAM_MANAGER actions
    if (hasRole(ROLES.TEAM_MANAGER) && !hasRole(ROLES.LEAGUE_MANAGER)) {
      actions.push(
        {
          label: 'Manage Team',
          icon: <TeamIcon />,
          color: 'primary',
          onClick: () => navigate('/teams')
        },
        {
          label: 'View Fixtures',
          icon: <FixtureIcon />,
          color: 'info',
          onClick: () => navigate('/fixtures')
        },
        {
          label: 'Team Statistics',
          icon: <ReportIcon />,
          color: 'success',
          onClick: () => navigate('/statistics')
        }
      );
    }

    // REFEREE actions
    if (hasRole(ROLES.REFEREE)) {
      actions.push(
        {
          label: 'Claim Fixtures',
          icon: <ClaimIcon />,
          color: 'primary',
          onClick: () => navigate('/referees/available-fixtures')
        },
        {
          label: 'My Assignments',
          icon: <ViewIcon />,
          color: 'info',
          onClick: () => navigate(`/referees/${localStorage.getItem('userId')}`)
        },
        {
          label: 'Update Availability',
          icon: <EditIcon />,
          color: 'secondary',
          onClick: () => navigate('/profile')
        }
      );
    }

    // COACH actions
    if (hasRole(ROLES.COACH) && !hasRole(ROLES.TEAM_MANAGER)) {
      actions.push(
        {
          label: 'View Team',
          icon: <TeamIcon />,
          color: 'primary',
          onClick: () => navigate('/teams')
        },
        {
          label: 'View Fixtures',
          icon: <FixtureIcon />,
          color: 'info',
          onClick: () => navigate('/fixtures')
        }
      );
    }

    // VIEWER actions (default for all)
    if (actions.length === 0) {
      actions.push(
        {
          label: 'View Leagues',
          icon: <ViewIcon />,
          color: 'primary',
          onClick: () => navigate('/leagues')
        },
        {
          label: 'View Fixtures',
          icon: <FixtureIcon />,
          color: 'info',
          onClick: () => navigate('/fixtures')
        },
        {
          label: 'View Statistics',
          icon: <ReportIcon />,
          color: 'success',
          onClick: () => navigate('/statistics')
        }
      );
    }

    return actions;
  };

  const quickActions = getQuickActions();

  return (
    <Card elevation={2}>
      <CardContent>
        <Typography variant="h6" gutterBottom fontWeight={600}>
          Quick Actions
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Grid container spacing={2}>
          {quickActions.map((action, index) => (
            <Grid item xs={12} sm={6} md={quickActions.length > 4 ? 4 : 6} key={index}>
              <Button
                fullWidth
                variant="outlined"
                color={action.color}
                startIcon={action.icon}
                onClick={action.onClick}
                sx={{
                  py: 1.5,
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  fontWeight: 500
                }}
              >
                {action.label}
              </Button>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default QuickActionsPanel;
