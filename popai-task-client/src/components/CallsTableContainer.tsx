import React, { useEffect } from "react";
import CallsTable from "./CallsTable";
import Header from "./Header";
import TranscriptPane from "./TranscriptPane";
import { ErrorBoundary } from "./ErrorBoundary";
import { useCalls } from "../hooks/useCalls";

const CallsTableContainer = () => {
  const { 
    calls,
    pagination,
    selectedCall,
    isLoading,
    error,
    page,
    setPage,
    prefetchNextPage
  } = useCalls();

  // Effect for URL syncing on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const pageParam = urlParams.get('page');
    if (pageParam) {
      const pageNumber = parseInt(pageParam, 10);
      if (pageNumber > 0) {
        setPage(pageNumber);
      }
    }
  }, []);

  // Prefetch next page when available
  useEffect(() => {
    if (pagination?.hasNextPage) {
      prefetchNextPage();
    }
  }, [pagination?.hasNextPage, page]);

  return (
    <div className="min-h-screen bg-gray-50">
      <ErrorBoundary>
        <Header />
      </ErrorBoundary>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1920px]">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 py-4 lg:py-6">
          <div className="flex-1 min-w-0 w-full">
            <ErrorBoundary>
              <div className="space-y-4">
                <CallsTable />
              </div>
            </ErrorBoundary>
          </div>
          {selectedCall && (
            <div className="w-full lg:w-[480px] xl:w-[520px]">
              <ErrorBoundary>
                <TranscriptPane />
              </ErrorBoundary>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CallsTableContainer;