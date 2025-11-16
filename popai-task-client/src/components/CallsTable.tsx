import { memo, useMemo } from 'react';
import { CallRecord } from "../types";
import CallDirectionBadge from "./CallDirectionBadge";
import Pagination from "./Pagination";
import { TableSkeleton } from './Skeletons';
import { useCalls } from '../hooks/useCalls';

const CallsTable = (): JSX.Element => {
  const {
    calls: data,
    selectedCall,
    sorting: { field: sortField, direction: sortDirection },
    isLoading,
    setSorting,
    setSelectedCall
  } = useCalls();

  // Memoized sorting function
  const sortedCalls = useMemo(() => {
    if (!sortField || !data.length) {
      return data;
    }

    return [...data].sort((a, b) => {
      let aValue: any = a[sortField as keyof typeof a];
      let bValue: any = b[sortField as keyof typeof b];

      // Handle timestamp fields
      if (sortField.includes('timestamp')) {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      }

      // Handle duration field
      if (sortField === 'duration') {
        aValue = Number(aValue) || 0;
        bValue = Number(bValue) || 0;
      }

      // Handle string fields
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) {
        return sortDirection === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [sortField, sortDirection, data]);

  const getSortIcon = (field: string): string => {
    if (sortField !== field) {
      return '↕️';
    }
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  const handleSort = (field: string) => {
    const currentDirection = sortField === field ? sortDirection : 'asc';
    setSorting(field, currentDirection === 'asc' ? 'desc' : 'asc');
  };

  const handleRowClick = (call: CallRecord) => {
    setSelectedCall(selectedCall?.call_id === call.call_id ? null : call);
  };

  const getTranscriptPreview = (transcript: CallRecord['transcript']) => {
    if (typeof transcript === 'string') {
      return transcript.length > 100 ? transcript.substring(0, 60) + '...' : transcript;
    } else if (Array.isArray(transcript) && transcript.length > 0) {
      const firstLine = transcript[0];
      const preview = `${firstLine.speaker}: ${firstLine.text}`;
      return preview.length > 100 ? preview.substring(0, 60) + '...' : preview;
    }
    return 'No transcript available';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border overflow-hidden w-full">
      <div className="overflow-x-auto min-w-full">
        <table className="w-full text-sm text-left text-gray-700 table-fixed">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th 
                className="px-4 py-3 min-w-[100px] sm:min-w-[120px] cursor-pointer hover:bg-gray-100 select-none text-center font-semibold"
                onClick={() => handleSort('call_id')}
              >
                <span className="hidden sm:inline">Call ID</span>
                <span className="sm:hidden">ID</span> {getSortIcon('call_id')}
              </th>
              <th 
                className="px-2 sm:px-4 py-2 min-w-[80px] sm:min-w-[100px] cursor-pointer hover:bg-blue-200 select-none text-center"
                onClick={() => handleSort('user_id')}
              >
                <span className="hidden sm:inline">User ID</span>
                <span className="sm:hidden">User</span> {getSortIcon('user_id')}
              </th>
              <th 
                className="px-2 sm:px-4 py-2 min-w-[120px] sm:min-w-[160px] cursor-pointer hover:bg-blue-200 select-none hidden md:table-cell text-center"
                onClick={() => handleSort('call_setup_timestamp')}
              >
                Setup Call Timestamp {getSortIcon('call_setup_timestamp')}
              </th>
              <th 
                className="px-2 sm:px-4 py-2 min-w-[120px] sm:min-w-[160px] cursor-pointer hover:bg-blue-200 select-none hidden lg:table-cell text-center"
                onClick={() => handleSort('call_disconnected_timestamp')}
              >
                Disconnected Call Timestamp {getSortIcon('call_disconnected_timestamp')}
              </th>
              <th 
                className="px-2 sm:px-4 py-2 min-w-[80px] sm:min-w-[100px] cursor-pointer hover:bg-blue-200 select-none text-center"
                onClick={() => handleSort('call_direction')}
              >
                Direction {getSortIcon('call_direction')}
              </th>
              <th 
                className="px-2 sm:px-4 py-2 min-w-[80px] sm:min-w-[100px] cursor-pointer hover:bg-blue-200 select-none text-center"
                onClick={() => handleSort('duration')}
              >
                <span className="hidden sm:inline">Duration (s)</span>
                <span className="sm:hidden">Dur.</span> {getSortIcon('duration')}
              </th>
              <th className="px-2 sm:px-4 py-2 min-w-[200px] sm:min-w-[300px] hidden sm:table-cell text-center">Transcript Preview</th>
            </tr>
          </thead>
          <tbody>
            {/* Show loader during data fetching */}
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-2 sm:px-4 py-3"><div className="h-4 bg-gray-200 rounded w-24" /></td>
                  <td className="px-2 sm:px-4 py-3"><div className="h-4 bg-gray-200 rounded w-20" /></td>
                  <td className="px-2 sm:px-4 py-3 hidden md:table-cell"><div className="h-4 bg-gray-200 rounded w-32" /></td>
                  <td className="px-2 sm:px-4 py-3 hidden lg:table-cell"><div className="h-4 bg-gray-200 rounded w-32" /></td>
                  <td className="px-2 sm:px-4 py-3"><div className="h-6 bg-gray-200 rounded w-20" /></td>
                  <td className="px-2 sm:px-4 py-3"><div className="h-4 bg-gray-200 rounded w-12" /></td>
                  <td className="px-2 sm:px-4 py-3 hidden sm:table-cell"><div className="h-4 bg-gray-200 rounded w-48" /></td>
                </tr>
              ))
            ) : Array.isArray(data) && data.length > 0 ? (
              data.map((call: CallRecord) => {
                // Check if this row is currently selected
                const isSelected = selectedCall?.call_id === call.call_id;
                
                return (
                  <tr
                    key={call.call_id}
                    onClick={() => handleRowClick(call)}
                    className={`cursor-pointer border-t transition-colors duration-200 ${
                      isSelected 
                        ? 'bg-blue-50 hover:bg-blue-100' // Highlighted state for selected row
                        : 'hover:bg-gray-50' // Normal hover state for unselected rows
                    }`}
                  >
                <td className="px-2 sm:px-4 py-2 font-mono text-xs text-center">
                  <div className="truncate">{call.call_id}</div>
                </td>
                <td className="px-2 sm:px-4 py-2 text-center">
                  <div className="truncate">{call.user_id}</div>
                </td>
                <td className="px-2 sm:px-4 py-2 text-xs hidden md:table-cell text-center">
                  <div className="truncate">{new Date(call.call_setup_timestamp).toLocaleString()}</div>
                </td>
                <td className="px-2 sm:px-4 py-2 text-xs hidden lg:table-cell text-center">
                  <div className="truncate">{new Date(call.call_disconnected_timestamp).toLocaleString()}</div>
                </td>
                <td className="px-2 sm:px-4 py-2 text-center">
                  <CallDirectionBadge direction={call.call_direction} />
                </td>
                <td className="px-2 sm:px-4 py-2 text-center">{call.duration}</td>
                <td className="px-2 sm:px-4 py-2 max-w-xs truncate text-gray-600 hidden sm:table-cell text-center" title={getTranscriptPreview(call.transcript)}>
                  {getTranscriptPreview(call.transcript)}
                </td>
              </tr>
                );
              })
            ) : (
              // Show message when no data is available
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  {!Array.isArray(data) 
                    ? "Loading calls..." 
                    : data.length === 0 
                    ? "No calls found." 
                    : "Invalid data format."
                  }
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination />
    </div>
  );
};

export default memo(CallsTable);