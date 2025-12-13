import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import {
  TrendingUp as IncomeIcon,
  TrendingDown as ExpenseIcon,
  AccountBalance as BalanceIcon
} from '@mui/icons-material';
import axios from 'axios';

const TeamFinancials = ({ teamId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [financials, setFinancials] = useState(null);

  useEffect(() => {
    fetchFinancials();
  }, [teamId]);

  const fetchFinancials = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/team-manager/${teamId}/financials`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFinancials(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch financials');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!financials) return null;

  const budgetUsagePercent = (financials.budget.allocated / financials.budget.total) * 100;

  return (
    <Box>
      {/* Budget Overview */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Budget Overview
          </Typography>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                Total Budget
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                {formatCurrency(financials.budget.total)}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                Allocated
              </Typography>
              <Typography variant="h5" fontWeight={700} color="warning.main">
                {formatCurrency(financials.budget.allocated)}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                Remaining
              </Typography>
              <Typography variant="h5" fontWeight={700} color="success.main">
                {formatCurrency(financials.budget.remaining)}
              </Typography>
            </Grid>
          </Grid>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="body2">Budget Usage</Typography>
              <Typography variant="body2" fontWeight={600}>
                {budgetUsagePercent.toFixed(1)}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={budgetUsagePercent}
              sx={{ height: 10, borderRadius: 1 }}
              color={budgetUsagePercent > 90 ? 'error' : budgetUsagePercent > 75 ? 'warning' : 'primary'}
            />
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Expenses Breakdown */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Expenses Breakdown
              </Typography>
              <Box sx={{ mt: 2 }}>
                {Object.entries(financials.expenses).map(([key, value]) => {
                  if (key === 'total') return null;
                  const percentage = ((value / financials.expenses.total) * 100).toFixed(1);
                  return (
                    <Box key={key} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {formatCurrency(value)} ({percentage}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={parseFloat(percentage)}
                        color="error"
                        sx={{ height: 6, borderRadius: 1 }}
                      />
                    </Box>
                  );
                })}
                <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body1" fontWeight={600}>
                      Total Expenses
                    </Typography>
                    <Typography variant="body1" fontWeight={700} color="error.main">
                      {formatCurrency(financials.expenses.total)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Revenue Sources */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Revenue Sources
              </Typography>
              <Box sx={{ mt: 2 }}>
                {Object.entries(financials.revenue).map(([key, value]) => {
                  if (key === 'total') return null;
                  const percentage = ((value / financials.revenue.total) * 100).toFixed(1);
                  return (
                    <Box key={key} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {formatCurrency(value)} ({percentage}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={parseFloat(percentage)}
                        color="success"
                        sx={{ height: 6, borderRadius: 1 }}
                      />
                    </Box>
                  );
                })}
                <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body1" fontWeight={600}>
                      Total Revenue
                    </Typography>
                    <Typography variant="body1" fontWeight={700} color="success.main">
                      {formatCurrency(financials.revenue.total)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Balance Summary */}
      <Card sx={{ mb: 3, bgcolor: financials.balance >= 0 ? 'success.light' : 'error.light' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <BalanceIcon sx={{ mr: 2, fontSize: 40 }} />
              <Box>
                <Typography variant="h6" fontWeight={600}>
                  Net Balance
                </Typography>
                <Typography variant="body2">
                  Revenue - Expenses
                </Typography>
              </Box>
            </Box>
            <Typography variant="h3" fontWeight={700}>
              {formatCurrency(financials.balance)}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Recent Transactions
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="right">Amount</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {financials.transactions.map((transaction) => (
                  <TableRow key={transaction.id} hover>
                    <TableCell>
                      {new Date(transaction.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.type}
                        size="small"
                        color={transaction.type === 'income' ? 'success' : 'error'}
                      />
                    </TableCell>
                    <TableCell>{transaction.category}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color={transaction.type === 'income' ? 'success.main' : 'error.main'}
                      >
                        {transaction.type === 'income' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default TeamFinancials;
