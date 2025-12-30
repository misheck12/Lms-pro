import React, { useState, useEffect } from 'react';
import { Button } from '@mui/material';
import { Add, Search } from '@mui/icons-material';
import DataTable from '../../../components/common/DataTable';
import StatusBadge from '../../../components/common/StatusBadge';
import { useLeague } from '../../../context/LeagueContext';
import api from '../../../services/api';

const Teams = () => {
    const { selectedLeague } = useLeague();
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    
    useEffect(() => {
        if (selectedLeague) {
            fetchTeams();
        }
    }, [selectedLeague, page, rowsPerPage, filterStatus]);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (selectedLeague) fetchTeams();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchTeams = async () => {
        try {
            setLoading(true);
            // Construct query params
            // const params = {
            //     page: page + 1,
            //     limit: rowsPerPage,
            //     search: searchTerm,
            //     status: filterStatus !== 'all' ? filterStatus : undefined
            // };
            // const response = await api.get(`/league-admin/${selectedLeague._id}/teams`, { params });
            // setTeams(response.data.data);
            
             // Simulating API response
             await new Promise(r => setTimeout(r, 600));
             const mockTeams = [
                { id: 1, name: 'Zesco United', city: 'Ndola', stadium: 'Levy Mwanawasa', founded: '1974', status: 'Active', manager: 'George Lwandamina' },
                { id: 2, name: 'Power Dynamos', city: 'Kitwe', stadium: 'Arthur Davies', founded: '1971', status: 'Active', manager: 'Mwenya Chipepo' },
                { id: 3, name: 'Nkana FC', city: 'Kitwe', stadium: 'Nkana Stadium', founded: '1935', status: 'Active', manager: 'Beston Chambeshi' },
                { id: 4, name: 'Green Buffaloes', city: 'Lusaka', stadium: 'Edwin Imboela', founded: '1965', status: 'Active', manager: 'Masauso Tembo' },
                { id: 5, name: 'Forest Rangers', city: 'Ndola', stadium: 'Levy Mwanawasa', founded: '1975', status: 'Pending', manager: 'Ian Bakala' },
                { id: 6, name: 'Red Arrows', city: 'Lusaka', stadium: 'Nkoloma Stadium', founded: '1970', status: 'Active', manager: 'Chisi Mbewe' },
             ].filter(t => 
                 (filterStatus === 'all' || t.status.toLowerCase() === filterStatus.toLowerCase()) &&
                 (t.name.toLowerCase().includes(searchTerm.toLowerCase()) || t.city.toLowerCase().includes(searchTerm.toLowerCase()))
             );
             setTeams(mockTeams);

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        { id: 'name', label: 'Team Name', render: (row) => (
            <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                    {row.name ? row.name.substring(0, 2).toUpperCase() : '??'}
                </div>
                <span className="font-semibold">{row.name}</span>
            </div>
        )},
        { id: 'city', label: 'City' },
        { id: 'stadium', label: 'Home Stadium' },
        { id: 'manager', label: 'Head Coach' },
        { id: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    ];

    const handleEdit = (row) => {
        console.log('Edit', row);
    };

    const handleDelete = (row) => {
        console.log('Delete', row);
    };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Teams Management</h1>
          <p className="text-muted-foreground">{selectedLeague ? selectedLeague.name : 'League'} Teams</p>
        </div>
        <Button 
            variant="contained" 
            startIcon={<Add />}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
            Register Team
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center shadow-sm">
        <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input 
                type="text" 
                placeholder="Search teams..." 
                className="w-full h-9 pl-9 pr-4 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring transition-shadow"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        
        <div className="flex gap-4 w-full md:w-auto ml-auto">
            <select 
                className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
            >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
            </select>
        </div>
      </div>

      {/* Table */}
      <DataTable 
        columns={columns} 
        data={teams} 
        actions 
        onEdit={handleEdit} 
        onDelete={handleDelete}
      />
    </div>
  );
};

export default Teams;
