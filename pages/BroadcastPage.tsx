
import React, { useState, useCallback, useEffect } from 'react';
import { sendBroadcastSMS, fetchNeighborhoods } from '../services/apiService';
import { Neighborhood } from '../types';
import { SUPPORTED_LANGUAGES } from '../constants';
import Input from '../components/Input';
import TextArea from '../components/TextArea';
import Select from '../components/Select';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const BroadcastPage: React.FC = () => {
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [selectedNeighborhoodIds, setSelectedNeighborhoodIds] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [language, setLanguage] = useState(SUPPORTED_LANGUAGES[0].code);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadNeighborhoods = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedNeighborhoods = await fetchNeighborhoods();
      setNeighborhoods(fetchedNeighborhoods);
    } catch (err) {
      console.error('Failed to fetch neighborhoods:', err);
      setError('Failed to load neighborhoods for broadcast. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNeighborhoods();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNeighborhoodToggle = (id: string) => {
    setSelectedNeighborhoodIds((prev) =>
      prev.includes(id) ? prev.filter((_id) => _id !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setSelectedNeighborhoodIds(neighborhoods.map(n => n.id));
  };

  const handleClearSelection = () => {
    setSelectedNeighborhoodIds([]);
  };

  const handleSubmitBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSuccess(null);
    setError(null);

    if (selectedNeighborhoodIds.length === 0 || !message.trim()) {
      setError('Please select at least one neighborhood and enter a message.');
      setSending(false);
      return;
    }

    try {
      await sendBroadcastSMS(selectedNeighborhoodIds, message, language);
      setSuccess('Broadcast SMS sent successfully to selected neighborhoods!');
      setMessage('');
      setSelectedNeighborhoodIds([]);
    } catch (err) {
      console.error('Failed to send broadcast:', err);
      setError('Failed to send broadcast SMS. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handlePrintMaps = () => {
    alert('Simulating printing paper maps for bicycle couriers...');
    // In a real application, this would trigger a backend process to generate printable PDFs
    // or open a new window with formatted map data for printing.
    // Example: window.open('/print-maps', '_blank');
  };

  if (loading) {
    return <LoadingSpinner message="Loading neighborhoods..." />;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <svg className="w-7 h-7 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
        Broadcast & Logistics
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Send Broadcast SMS Section */}
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
            Send Broadcast SMS
          </h3>
          <form onSubmit={handleSubmitBroadcast} className="space-y-6"> {/* Increased spacing */}
            <div>
              <label className="block text-base font-medium text-gray-800 mb-2"> {/* Increased text size */}
                Select Neighborhoods ({selectedNeighborhoodIds.length} selected)
              </label>
              <div className="flex space-x-2 mb-3"> {/* Increased spacing */}
                <Button variant="secondary" size="sm" type="button" onClick={handleSelectAll}>Select All</Button>
                <Button variant="secondary" size="sm" type="button" onClick={handleClearSelection}>Clear Selection</Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 p-4 border border-gray-300 rounded-md bg-gray-50 max-h-72 overflow-y-auto"> {/* Increased padding, max-height */}
                {neighborhoods.map((n) => (
                  <div key={n.id} className="flex items-center">
                    <input
                      type="checkbox"
                      id={`neighborhood-${n.id}`}
                      checked={selectedNeighborhoodIds.includes(n.id)}
                      onChange={() => handleNeighborhoodToggle(n.id)}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer" // Larger checkbox
                    />
                    <label htmlFor={`neighborhood-${n.id}`} className="ml-2 text-base text-gray-800 cursor-pointer"> {/* Larger text */}
                      {n.name}
                    </label>
                  </div>
                ))}
              </div>
              {error && selectedNeighborhoodIds.length === 0 && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </div>

            <Select
              id="language"
              label="Message Language"
              options={SUPPORTED_LANGUAGES.map(lang => ({ value: lang.code, label: lang.name }))}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            />

            <TextArea
              id="message"
              label="Message Content"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              placeholder="Type your urgent broadcast message here (e.g., 'Water truck tomorrow 10AM at school'). Keep messages concise for feature phones."
              required
              error={error && !message.trim() ? 'Message cannot be empty.' : undefined}
            />
            <p className="text-sm text-gray-500 text-right mt-1">Characters: {message.length}</p>

            {success && <div className="p-3 text-base text-green-700 bg-green-100 rounded-md border border-green-200" role="alert">{success}</div>}
            {error && sending === false && <div className="p-3 text-base text-red-700 bg-red-100 rounded-md border border-red-200" role="alert">{error}</div>}

            <Button type="submit" variant="primary" loading={sending} disabled={sending}>
              {sending ? 'Sending...' : 'Send Broadcast'}
            </Button>
          </form>
        </div>

        {/* Print Paper Maps Section */}
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
            Print Paper Maps
          </h3>
          <div className="bg-gray-50 p-5 rounded-md shadow-inner text-gray-700 border border-gray-200"> {/* Increased padding, added border */}
            <p className="mb-4 text-base leading-relaxed"> {/* Increased text size, leading */}
              Generate printable paper maps with the latest water and power status for bicycle couriers
              or data mules to distribute in areas with limited digital access.
              These maps include key information such as water truck routes, working wells, and power status.
            </p>
            <Button variant="secondary" onClick={handlePrintMaps}>
              Generate & Print Maps
            </Button>
            <p className="mt-4 text-sm text-gray-600">
              Note: Maps will reflect data as of the last sync. For best results, use with verified information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BroadcastPage;
