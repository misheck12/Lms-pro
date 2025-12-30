import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  TextField,
  InputAdornment
} from '@mui/material';
import { Search as SearchIcon, Check as CheckIcon } from '@mui/icons-material';
import { ROLES, ROLE_NAMES, PERMISSIONS } from '../../utils/permissions';

const PermissionMatrix = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredPermissions, setFilteredPermissions] = useState([]);

  useEffect(() => {
    const permissions = Object.entries(PERMISSIONS);
    if (searchTerm) {
      setFilteredPermissions(
        permissions.filter(([perm]) =>
          perm.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredPermissions(permissions);
    }
  }, [searchTerm]);

  const hasPermission = (roleValue, requiredRole) => {
    return roleValue >= requiredRole;
  };

  const roleValues = Object.values(ROLES).sort((a, b) => b - a);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Permission Matrix
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        View all system permissions and which roles have access to them
      </Typography>

      <TextField
        fullWidth
        placeholder="Search permissions..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          )
        }}
      />

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Permission</TableCell>
              {roleValues.map((roleValue) => (
                <TableCell key={roleValue} align="center" sx={{ fontWeight: 'bold' }}>
                  {ROLE_NAMES[roleValue]}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPermissions.map(([permission, requiredRole]) => (
              <TableRow key={permission} hover>
                <TableCell>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                    {permission}
                  </Typography>
                </TableCell>
                {roleValues.map((roleValue) => (
                  <TableCell key={roleValue} align="center">
                    {hasPermission(roleValue, requiredRole) && (
                      <CheckIcon color="success" fontSize="small" />
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Legend
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {Object.entries(ROLE_NAMES).map(([value, name]) => (
            <Chip key={value} label={`${name} (${value})`} />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default PermissionMatrix;
