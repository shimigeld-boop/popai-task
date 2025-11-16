import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const SkeletonPulse: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

export const TableRowSkeleton: React.FC = () => (
  <tr className="border-t">
    <td className="px-2 sm:px-4 py-3"><SkeletonPulse className="h-4 w-24" /></td>
    <td className="px-2 sm:px-4 py-3"><SkeletonPulse className="h-4 w-20" /></td>
    <td className="px-2 sm:px-4 py-3 hidden md:table-cell"><SkeletonPulse className="h-4 w-32" /></td>
    <td className="px-2 sm:px-4 py-3 hidden lg:table-cell"><SkeletonPulse className="h-4 w-32" /></td>
    <td className="px-2 sm:px-4 py-3"><SkeletonPulse className="h-6 w-20" /></td>
    <td className="px-2 sm:px-4 py-3"><SkeletonPulse className="h-4 w-12" /></td>
    <td className="px-2 sm:px-4 py-3 hidden sm:table-cell"><SkeletonPulse className="h-4 w-48" /></td>
  </tr>
);

export const TableSkeleton: React.FC = () => (
  <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-700 table-fixed">
        <thead className="bg-gray-50 text-gray-600 uppercase text-xs tracking-wider">
          <tr>
            <th className="px-4 py-3">Call ID</th>
            <th className="px-4 py-3">User ID</th>
            <th className="px-4 py-3 hidden md:table-cell">Setup Time</th>
            <th className="px-4 py-3 hidden lg:table-cell">End Time</th>
            <th className="px-4 py-3">Direction</th>
            <th className="px-4 py-3">Duration</th>
            <th className="px-4 py-3 hidden sm:table-cell">Transcript</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRowSkeleton key={i} />
          ))}
        </tbody>
      </table>
    </div>
    <div className="px-4 py-3 bg-gray-50 border-t">
      <SkeletonPulse className="h-8 w-full max-w-md mx-auto" />
    </div>
  </div>
);

export const TranscriptSkeleton: React.FC = () => (
  <div className="bg-white rounded-xl shadow-sm border p-4 space-y-4">
    <div className="flex justify-between items-start">
      <div className="space-y-2">
        <SkeletonPulse className="h-6 w-48" />
        <SkeletonPulse className="h-4 w-32" />
      </div>
      <SkeletonPulse className="h-8 w-24" />
    </div>
    <div className="space-y-3 pt-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <SkeletonPulse className="h-6 w-16 flex-shrink-0" />
          <SkeletonPulse className="h-6 flex-grow" />
        </div>
      ))}
    </div>
  </div>
);