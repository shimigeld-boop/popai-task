import { useEffect, useState, useCallback } from "react";
import { useDebounce } from "../hooks/useDebounce";
import Input from "./Input";

const DEBOUNCE_DELAY = 500; // milliseconds
const MAX_QUERY_LENGTH = 100;

interface GlobalSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  className?: string;
}

const GlobalSearch = ({
  onSearch, 
  placeholder = "🔍 Search calls, transcripts...",
  className = "" 
}: GlobalSearchProps): JSX.Element => {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, DEBOUNCE_DELAY);

  const handleSearchChange = useCallback((value: string) => {
    if (value.length <= MAX_QUERY_LENGTH) {
      setSearchTerm(value);
    }
  }, []);

  useEffect(() => {
    const trimmedValue = debouncedSearchTerm.trim();
    if (trimmedValue !== searchTerm.trim()) {
      onSearch(trimmedValue);
    }
  }, [debouncedSearchTerm, onSearch, searchTerm]);

  return (
    <div className="relative mb-4">
      <Input
        id="global-search"
        type="search"
        aria-label="Global search"
        placeholder={placeholder}
        value={searchTerm}
        onChange={handleSearchChange}
        maxLength={MAX_QUERY_LENGTH}
        className={className}
        error={searchTerm.length >= MAX_QUERY_LENGTH ? "Maximum search length reached" : undefined}
      />
    </div>
  );
};

export default GlobalSearch;