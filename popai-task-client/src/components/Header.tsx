import GlobalSearch from "./GlobalSearch";
import FiltersPanel from "./FiltersPanel";

import { useCallback } from "react";
import { useCallsContext } from "../context/CallsContext";
import { type Filters } from "./FiltersPanel";
import { setFilters, setGlobalSearch, setPage } from "../reducers/callsReducer";

const Header = (): JSX.Element => {
  const { state, dispatch } = useCallsContext();

  const handleSearch = useCallback((query: string) => {
    if (query !== state.globalSearch) {
      dispatch(setGlobalSearch(query));
      if (state.pagination.page !== 1) {
        dispatch(setPage(1));
      }
    }
  }, [dispatch, state.globalSearch, state.pagination.page]);

  const handleFilterChange = (newFilters: Filters) => {
    Object.entries(newFilters).forEach(([field, value]) => {
      dispatch(setFilters(field, value));
    });
    dispatch(setPage(1));
  };
  return (
    <header className="sticky top-0 z-50 shadow-sm bg-white">
      <div className="border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-[1920px]">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">Calls</h1>
          </div>
          <GlobalSearch onSearch={handleSearch} className="max-w-3xl w-full" />
        </div>
      </div>
      <div className="border-b bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 max-w-[1920px]">
          <FiltersPanel filters={state.filters} onFilterChange={handleFilterChange} />
        </div>
      </div>
    </header>
  );
};

export default Header;