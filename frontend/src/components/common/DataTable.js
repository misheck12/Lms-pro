import React from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  TablePagination 
} from '@mui/material';
import { Edit, Delete, Visibility } from '@mui/icons-material';

const DataTable = ({ columns, data, actions, onEdit, onDelete, onView }) => {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <TableContainer>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead className="bg-muted/50">
            <TableRow>
              {columns.map((col) => (
                <TableCell 
                  key={col.id} 
                  className="font-semibold text-muted-foreground text-xs uppercase tracking-wider"
                  align={col.align || 'left'}
                >
                  {col.label}
                </TableCell>
              ))}
              {actions && <TableCell align="right" className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {data
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row) => (
              <TableRow
                key={row.id}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                className="hover:bg-muted/30 transition-colors"
              >
                {columns.map((col) => (
                  <TableCell key={col.id} align={col.align || 'left'} className="text-sm font-medium text-foreground">
                    {col.render ? col.render(row) : row[col.id]}
                  </TableCell>
                ))}
                {actions && (
                  <TableCell align="right">
                    <div className="flex justify-end gap-2">
                      {onView && (
                        <button onClick={() => onView(row)} className="p-1 hover:bg-accent rounded text-muted-foreground hover:text-foreground transition-colors">
                          <Visibility className="h-4 w-4" />
                        </button>
                      )}
                      {onEdit && (
                        <button onClick={() => onEdit(row)} className="p-1 hover:bg-accent rounded text-muted-foreground hover:text-primary transition-colors">
                          <Edit className="h-4 w-4" />
                        </button>
                      )}
                      {onDelete && (
                        <button onClick={() => onDelete(row)} className="p-1 hover:bg-destructive/10 rounded text-muted-foreground hover:text-destructive transition-colors">
                          <Delete className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={data.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        className="border-t border-border"
      />
    </div>
  );
};

export default DataTable;
