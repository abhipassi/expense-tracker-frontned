import { api } from '@/lib/axios';

async function downloadReport(path, filename, params) {
  const { data } = await api.get(path, { params, responseType: 'blob' });
  const url = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function exportTransactionsCsv(params) {
  return downloadReport('/reports/export.csv', 'transactions.csv', params);
}

export function exportTransactionsPdf(params) {
  return downloadReport('/reports/export.pdf', 'transactions.pdf', params);
}
