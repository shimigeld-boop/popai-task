import React, { useState, memo } from 'react';
import { useCalls } from '../hooks/useCalls';
import Input from './Input';
import Button from './Button';

const Pagination = memo((): JSX.Element => {
  const { page, pagination, setPage } = useCalls();
  const { totalPages, total, hasNextPage, hasPreviousPage } = pagination || {};
  const [inputPage, setInputPage] = useState<string>('');

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= (totalPages ?? 1)) {
      setPage(newPage);
      const urlParams = new URLSearchParams(window.location.search);
      urlParams.set('page', newPage.toString());
      window.history.pushState({}, '', `?${urlParams.toString()}`);
    }
  };

  const handleInputPageChange = (value: string) => {
    // Only allow numeric input
    if (value === '' || /^\d+$/.test(value)) {
      setInputPage(value);
    }
  };

  const handleGoToPage = () => {
    const pageNum = parseInt(inputPage, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= (totalPages ?? 1)) {
      handlePageChange(pageNum);
      setInputPage(''); // Clear input after successful navigation
    }
  };

  const handleInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleGoToPage();
    }
  };

  return (
    <div className="flex flex-col sm:flex-row justify-between items-center px-4 py-3 bg-gray-50 border-t gap-3">
      <Button
        onClick={() => handlePageChange(page - 1)}
        disabled={!hasPreviousPage}
        className="w-full sm:w-auto"
      >
        <span className="hidden sm:inline">◀ Prev</span>
        <span className="sm:hidden">◀ Previous</span>
      </Button>
      
      <div className="flex flex-col sm:flex-row items-center gap-2 text-sm">
        <span className="text-gray-600 whitespace-nowrap">
          Page {page} of {totalPages ?? 1} ({(total ?? 0).toLocaleString()} total items)
        </span>
        <div className="flex items-center gap-2">
          <span className="text-gray-600">Go to:</span>
          <Input
            id="page-input"
            type="text"
            value={inputPage}
            onChange={handleInputPageChange}
            onKeyUp={handleInputKeyPress}
            placeholder="Page #"
            className="w-16"
            inputClassName="text-center py-1.5"
            pattern="[0-9]*"
            min="1"
            maxLength={(totalPages ?? 1).toString().length}
          />
          <Button
            onClick={handleGoToPage}
            disabled={!inputPage || parseInt(inputPage, 10) < 1 || parseInt(inputPage, 10) > (totalPages ?? 1)}
            className="py-1.5"
          >
            Go
          </Button>
        </div>
      </div>
      
      <Button
        onClick={() => handlePageChange(page + 1)}
        disabled={!hasNextPage}
        className="w-full sm:w-auto"
      >
        <span className="hidden sm:inline">Next ▶</span>
        <span className="sm:hidden">Next ▶</span>
      </Button>
    </div>
  );
});

Pagination.displayName = 'Pagination';

export default Pagination;