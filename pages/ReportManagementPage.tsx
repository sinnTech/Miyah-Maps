
import React, { useEffect, useState, useCallback } from 'react';
import { fetchReports, updateReportStatus, fetchNeighborhoods } from '../services/apiService';
import { Report, ReportStatus, ReportType, Neighborhood } from '../types';
import Button from '../components/Button';
import Select from '../components/Select';
import Input from '../components/Input';
import LoadingSpinner from '../components/LoadingSpinner';

const ReportManagementPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [filteredReports, setFilteredReports] = useState<Report[]>([]);
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [filterNeighborhood, setFilterNeighborhood] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<ReportStatus | ''>('');
  const [filterType, setFilterType] = useState<ReportType | ''>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedReports = await fetchReports();
      const fetchedNeighborhoods = await fetchNeighborhoods();
      setReports(fetchedReports);
      setNeighborhoods(fetchedNeighborhoods);
    } catch (err) {
      console.error('Failed to fetch reports or neighborhoods:', err);
      setError('Failed to load reports. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let currentFiltered = reports;

    if (filterNeighborhood) {
      currentFiltered = currentFiltered.filter(report => report.neighborhoodId === filterNeighborhood);
    }
    if (filterStatus) {
      currentFiltered = currentFiltered.filter(report => report.status === filterStatus);
    }
    if (filterType) {
      currentFiltered = currentFiltered.filter(report => report.type === filterType);
    }
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      currentFiltered = currentFiltered.filter(report =>
        report.description.toLowerCase().includes(lowerCaseSearchTerm) ||
        report.neighborhoodName.toLowerCase().includes(lowerCaseSearchTerm) ||
        report.type.toLowerCase().replace(/_/g, ' ').includes(lowerCaseSearchTerm)
      );
    }

    setFilteredReports(currentFiltered);
  }, [reports, filterNeighborhood, filterStatus, filterType, searchTerm]);

  const handleStatusChange = async (reportId: string, newStatus: ReportStatus) => {
    try {
      setLoading(true); // Indicate loading for the specific action
      const updatedReport = await updateReportStatus(reportId, newStatus);
      setReports(prevReports =>
        prevReports.map(report => (report.id === reportId ? updatedReport : report))
      );
    } catch (err) {
      console.error('Failed to update report status:', err);
      setError('Failed to update report status.');
    } finally {
      setLoading(false);
    }
  };

  const neighborhoodOptions = [{ value: '', label: 'All Neighborhoods' }, ...neighborhoods.map(n => ({ value: n.id, label: n.name }))];
  const statusOptions = [{ value: '', label: 'All Statuses' }, ...Object.values(ReportStatus).map(s => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))];
  const typeOptions = [{ value: '', label: 'All Types' }, ...Object.values(ReportType).map(t => ({ value: t, label: t.replace(/_/g, ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') }))];

  if (loading && reports.length === 0) {
    return <LoadingSpinner message="Loading reports..." />;
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline"> {error}</span>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <svg className="w-7 h-7 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
        Report Management
      </h2>

      {/* Filters Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"> {/* Increased gap and mb */}
        <Input
          id="search"
          placeholder="Search reports..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="col-span-full md:col-span-2 lg:col-span-1"
          label="Search" // Added label for accessibility
        />
        <Select
          id="filterNeighborhood"
          options={neighborhoodOptions}
          value={filterNeighborhood}
          onChange={(e) => setFilterNeighborhood(e.target.value)}
          label="Neighborhood"
        />
        <Select
          id="filterStatus"
          options={statusOptions}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as ReportStatus | '')}
          label="Status"
        />
        <Select
          id="filterType"
          options={typeOptions}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as ReportType | '')}
          label="Report Type"
        />
      </div>

      {loading && reports.length > 0 && <LoadingSpinner message="Updating reports..." />}

      {/* Reports Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm"> {/* Added border and shadow */}
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100"> {/* Lighter header background */}
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"> {/* Stronger font */}
                Neighborhood
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Type
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Description
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Timestamp
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Verifications
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-4 whitespace-nowrap text-base text-gray-600 text-center font-medium"> {/* Increased text size */}
                  No reports found matching your criteria.
                </td>
              </tr>
            ) : (
              filteredReports.map((report) => (
                <tr key={report.id} className="odd:bg-white even:bg-gray-50 hover:bg-gray-100 transition-colors duration-150"> {/* Striped rows and hover effect */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {report.neighborhoodName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700"> {/* Darker text */}
                    {report.type.replace(/_/g, ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700 max-w-sm truncate"> {/* Darker text, truncate long descriptions */}
                    {report.description}
                    {report.mediaUrl && (
                      <a href={report.mediaUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-2 text-sm font-medium inline-flex items-center"> {/* Larger link, added icon */}
                        (View Media)
                        <svg className="ml-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                      </a>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {new Date(report.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">
                    <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${report.verificationCount >= 3 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {report.verificationCount}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      report.status === ReportStatus.VERIFIED ? 'bg-green-100 text-green-800' :
                      report.status === ReportStatus.PENDING ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                    {report.status === ReportStatus.PENDING && (
                      <div className="flex space-x-2">
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleStatusChange(report.id, ReportStatus.VERIFIED)}
                          loading={loading} // Loading state for the action, not the whole table
                          disabled={loading}
                        >
                          Verify
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleStatusChange(report.id, ReportStatus.DISMISSED)}
                          loading={loading} // Loading state for the action
                          disabled={loading}
                        >
                          Dismiss
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportManagementPage;