
import React, { useState, useEffect, useCallback } from 'react';
import { fetchNeighborhoods, submitReport } from '../services/apiService';
import { Neighborhood, ReportType } from '../types';
import Input from '../components/Input';
import TextArea from '../components/TextArea';
import Select from '../components/Select';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const ComplaintPage: React.FC = () => {
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [selectedNeighborhoodId, setSelectedNeighborhoodId] = useState<string>('');
  const [reportType, setReportType] = useState<ReportType | ''>('');
  const [description, setDescription] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  const [loadingInitialData, setLoadingInitialData] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadNeighborhoods = useCallback(async () => {
    setLoadingInitialData(true);
    setError(null);
    try {
      const fetchedNeighborhoods = await fetchNeighborhoods();
      setNeighborhoods(fetchedNeighborhoods);
      if (fetchedNeighborhoods.length > 0) {
        setSelectedNeighborhoodId(fetchedNeighborhoods[0].id); // Pre-select first neighborhood
      }
    } catch (err) {
      console.error('Failed to fetch neighborhoods:', err);
      setError('Failed to load neighborhoods. Please try again later.');
    } finally {
      setLoadingInitialData(false);
    }
  }, []);

  useEffect(() => {
    loadNeighborhoods();
  }, [loadNeighborhoods]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setMediaFile(e.target.files[0]);
    } else {
      setMediaFile(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    if (!selectedNeighborhoodId || !reportType || !description.trim()) {
      setError('Please fill in all required fields: Neighborhood, Report Type, and Description.');
      setSubmitting(false);
      return;
    }

    try {
      await submitReport({
        neighborhoodId: selectedNeighborhoodId,
        type: reportType as ReportType, // Cast because we've checked for ''
        description: description.trim(),
        mediaFile: mediaFile || undefined,
      });
      setSuccess('Complaint reported successfully! It will be reviewed by NGO staff.');
      // Clear form
      setDescription('');
      setMediaFile(null);
      // Optional: Reset neighborhood/type to default or leave as last selected
    } catch (err) {
      console.error('Error submitting report:', err);
      setError('Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const neighborhoodOptions = neighborhoods.map(n => ({ value: n.id, label: n.name }));
  const reportTypeOptions = Object.values(ReportType).map(t => ({
    value: t,
    label: t.replace(/_/g, ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
  }));

  if (loadingInitialData) {
    return <LoadingSpinner message="Loading neighborhoods..." />;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <svg className="w-7 h-7 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
        Report a Complaint
      </h2>

      <p className="text-gray-800 text-base mb-6 leading-relaxed"> {/* Increased text size and leading */}
        Use this form to report critical issues regarding water or power in any neighborhood. Your report helps us
        track conditions and prioritize aid. For urgent issues, please also try to contact local NGO coordinators.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6"> {/* Increased spacing */}
        <Select
          id="neighborhoodSelect"
          label="Affected Neighborhood"
          options={neighborhoodOptions}
          value={selectedNeighborhoodId}
          onChange={(e) => setSelectedNeighborhoodId(e.target.value)}
          required
          error={error && !selectedNeighborhoodId ? 'Please select a neighborhood.' : undefined}
        />

        <Select
          id="reportType"
          label="Complaint Type"
          options={reportTypeOptions}
          value={reportType}
          onChange={(e) => setReportType(e.target.value as ReportType | '')}
          required
          error={error && !reportType ? 'Please select a complaint type.' : undefined}
        />

        <TextArea
          id="description"
          label="Detailed Description of the Issue"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
          placeholder="Describe the problem, when it started, who is affected, and any other relevant details. E.g., 'No clean water for 5 days in the northern part of the neighborhood. Children are getting sick.'"
          required
          error={error && !description.trim() ? 'Description cannot be empty.' : undefined}
        />

        <div>
          <label htmlFor="mediaUpload" className="block text-base font-medium text-gray-800 mb-2"> {/* Increased text size */}
            Upload Photo or Voice Note (Optional)
          </label>
          <div className="flex items-center space-x-4">
            <label className="cursor-pointer bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-md shadow-sm transition-colors duration-200">
              <input
                id="mediaUpload"
                type="file"
                accept="image/*,audio/*"
                onChange={handleFileChange}
                className="hidden" // Hide native file input
              />
              Upload File
            </label>
            {mediaFile && <p className="text-base text-gray-700">Selected file: <span className="font-medium">{mediaFile.name}</span></p>}
            {!mediaFile && <p className="text-base text-gray-500">No file selected</p>}
          </div>
        </div>

        {error && (
          <div className="p-3 text-base text-red-700 bg-red-100 rounded-md border border-red-200" role="alert"> {/* Enhanced alert style */}
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 text-base text-green-700 bg-green-100 rounded-md border border-green-200" role="alert"> {/* Enhanced alert style */}
            {success}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          loading={submitting}
          disabled={submitting || loadingInitialData || !selectedNeighborhoodId || !reportType || !description.trim()}
        >
          {submitting ? 'Submitting Report...' : 'Submit Complaint'}
        </Button>
      </form>
    </div>
  );
};

export default ComplaintPage;
