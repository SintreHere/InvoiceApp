import React, { useState, useCallback, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { useClients } from '../../services/hooks';
import { useAuth } from '../AuthContext';


interface CSVRecord {
  client_name: string;
  client_email: string;
  invoice_number: string;
  description: string;
  amount: string;
  due_date: string;
  status: string;
}

interface ImportResult {
  success: number;
  failed: number;
  total: number;
  errors: string[];
}

export function CSVImport() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<CSVRecord[]>([]);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { clients, fetchClients } = useClients();
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      fetchClients().catch(() => {});
    }
  }, [token, fetchClients]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const csvFile = files.find(file => file.type === 'text/csv' || file.name.endsWith('.csv'));
    
    if (csvFile) {
      setFile(csvFile);
      parseCSV(csvFile);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      parseCSV(selectedFile);
    }
  };

  const parseCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e.target?.result as string;
      const lines = csv.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      
      const data = lines.slice(1)
        .filter(line => line.trim())
        .map(line => {
          const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
          const record: any = {};
          headers.forEach((header, index) => {
            record[header.toLowerCase().replace(/\s+/g, '_')] = values[index] || '';
          });
          return record as CSVRecord;
        });
      
      setCsvData(data);
    };
    reader.readAsText(file);
  };

  const processImport = async () => {
    setIsProcessing(true);
    setUploadProgress(0);
    
    // Simulate processing with progress
    for (let i = 0; i <= 100; i += 10) {
      setUploadProgress(i);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Mock processing results
    const successCount = Math.floor(csvData.length * 0.85);
    const failedCount = csvData.length - successCount;
    
    const result: ImportResult = {
      success: successCount,
      failed: failedCount,
      total: csvData.length,
      errors: failedCount > 0 ? [
        'Row 3: Invalid email format',
        'Row 7: Missing due date',
        'Row 12: Invalid amount format'
      ] : []
    };
    
    setImportResult(result);
    setIsProcessing(false);
  };

  const downloadSampleCSV = () => {
    const sampleData = [
      ['Client Name', 'Client Email', 'Invoice Number', 'Description', 'Amount', 'Due Date', 'Status'],
      ['Acme Corporation', 'billing@acme.com', 'INV-001', 'Website Development', '2500.00', '2025-01-15', 'pending'],
      ['TechStart LLC', 'finance@techstart.com', 'INV-002', 'UI/UX Design', '1200.00', '2025-01-20', 'pending'],
      ['Creative Agency', 'accounts@creative.com', 'INV-003', 'Brand Identity', '1800.00', '2025-01-25', 'pending']
    ];

    const csvContent = sampleData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-invoices.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const resetImport = () => {
    setFile(null);
    setCsvData([]);
    setImportResult(null);
    setUploadProgress(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">CSV Bulk Import</h2>
          <p className="text-muted-foreground">Import multiple invoices from a CSV file</p>
        </div>
        <Button variant="outline" onClick={downloadSampleCSV}>
          📥 Download Sample CSV
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upload Section */}
        <div className="lg:col-span-2 space-y-6">
          {!file ? (
            <Card className="p-8">
              <div
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                  isDragging 
                    ? 'border-primary bg-primary/5' 
                    : 'border-muted-foreground/25 hover:border-primary/50'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="text-4xl mb-4">📁</div>
                <h3 className="text-lg font-semibold mb-2">
                  Drop your CSV file here, or click to browse
                </h3>
                <p className="text-muted-foreground mb-4">
                  Supports CSV files up to 10MB
                </p>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="csv-upload"
                />
                <label htmlFor="csv-upload">
                  <Button variant="outline" className="cursor-pointer">
                    Select CSV File
                  </Button>
                </label>
              </div>
            </Card>
          ) : (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold">File Selected</h3>
                  <p className="text-sm text-muted-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB • {csvData.length} records
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={resetImport}>
                    Reset
                  </Button>
                  <Button 
                    onClick={processImport}
                    disabled={isProcessing || csvData.length === 0}
                  >
                    {isProcessing ? 'Processing...' : 'Import Invoices'}
                  </Button>
                </div>
              </div>

              {isProcessing && (
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">Processing invoices...</span>
                    <span className="text-sm">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} />
                </div>
              )}

              {importResult && (
                <div className="mb-4">
                  <Alert className={importResult.failed > 0 ? 'border-destructive' : 'border-primary'}>
                    <AlertDescription>
                      Import completed: {importResult.success} successful, {importResult.failed} failed
                      {importResult.errors.length > 0 && (
                        <div className="mt-2">
                          <p className="font-medium">Errors:</p>
                          <ul className="text-sm list-disc list-inside">
                            {importResult.errors.map((error, index) => (
                              <li key={index}>{error}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                </div>
              )}
            </Card>
          )}

          {/* Data Preview */}
          {csvData.length > 0 && (
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">
                  Data Preview ({csvData.length} records)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {csvData.slice(0, 10).map((record, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          {record.client_name || 'N/A'}
                        </TableCell>
                        <TableCell>{record.client_email || 'N/A'}</TableCell>
                        <TableCell className="font-mono text-sm">
                          {record.invoice_number || 'N/A'}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {record.description || 'N/A'}
                        </TableCell>
                        <TableCell>
                          {record.amount ? `$${parseFloat(record.amount).toLocaleString()}` : 'N/A'}
                        </TableCell>
                        <TableCell>{record.due_date || 'N/A'}</TableCell>
                        <TableCell>
                          <Badge variant={record.status === 'paid' ? 'default' : 'secondary'}>
                            {record.status || 'pending'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {csvData.length > 10 && (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  Showing first 10 records. {csvData.length - 10} more records will be imported.
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Info Panel */}
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">CSV Format Requirements</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium">Required Columns:</p>
                <ul className="text-muted-foreground mt-1 space-y-1">
                  <li>• Client Name</li>
                  <li>• Client Email</li>
                  <li>• Invoice Number</li>
                  <li>• Amount</li>
                </ul>
              </div>
              <div>
                <p className="font-medium">Optional Columns:</p>
                <ul className="text-muted-foreground mt-1 space-y-1">
                  <li>• Description</li>
                  <li>• Due Date</li>
                  <li>• Status</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Import Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Existing Clients</span>
                <span className="text-sm font-medium">{Array.isArray(clients) ? clients.length : 0} in system</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">This Month</span>
                <span className="text-sm font-medium">247 imported</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Success Rate</span>
                <span className="text-sm font-medium">94.2%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Avg. File Size</span>
                <span className="text-sm font-medium">15.3 KB</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Pro Tips</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>💡 Use the sample CSV as a template</p>
              <p>📅 Date format: YYYY-MM-DD</p>
              <p>💰 Amount format: 1234.56 (no currency symbols)</p>
              <p>📧 Ensure valid email addresses</p>
              <p>🔢 Keep invoice numbers unique</p>
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}