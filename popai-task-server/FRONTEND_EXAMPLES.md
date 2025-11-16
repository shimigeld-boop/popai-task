# Accessing Pagination Headers in Frontend

## JavaScript Fetch API Example

```javascript
// Making a request with pagination
const response = await fetch('/api/calls?page=2&limit=50&user_id=admin');
const data = await response.json();

// Accessing pagination headers
const totalCount = response.headers.get('X-Total-Count');
const totalPages = response.headers.get('X-Total-Pages');
const currentPage = response.headers.get('X-Current-Page');
const pageSize = response.headers.get('X-Page-Size');
const hasNextPage = response.headers.get('X-Has-Next-Page') === 'true';
const hasPreviousPage = response.headers.get('X-Has-Previous-Page') === 'true';

console.log(`Page ${currentPage} of ${totalPages} (${totalCount} total records)`);
console.log(`Showing ${data.length} records`);

// Building pagination controls
const pagination = {
  totalCount: parseInt(totalCount),
  totalPages: parseInt(totalPages),
  currentPage: parseInt(currentPage),
  pageSize: parseInt(pageSize),
  hasNextPage,
  hasPreviousPage,
  data
};
```

## Axios Example

```javascript
import axios from 'axios';

try {
  const response = await axios.get('/api/calls', {
    params: { page: 1, limit: 25, call_direction: 'inbound' }
  });
  
  const paginationInfo = {
    totalCount: parseInt(response.headers['x-total-count']),
    totalPages: parseInt(response.headers['x-total-pages']),
    currentPage: parseInt(response.headers['x-current-page']),
    pageSize: parseInt(response.headers['x-page-size']),
    hasNextPage: response.headers['x-has-next-page'] === 'true',
    hasPreviousPage: response.headers['x-has-previous-page'] === 'true'
  };
  
  return {
    data: response.data,
    pagination: paginationInfo
  };
} catch (error) {
  console.error('API Error:', error);
}
```

## React Hook Example

```javascript
import { useState, useEffect } from 'react';

function usePaginatedCalls(page = 1, limit = 100, filters = {}) {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCalls = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page, limit, ...filters });
        const response = await fetch(`/api/calls?${params}`);
        const callsData = await response.json();

        setData(callsData);
        setPagination({
          totalCount: parseInt(response.headers.get('X-Total-Count')),
          totalPages: parseInt(response.headers.get('X-Total-Pages')),
          currentPage: parseInt(response.headers.get('X-Current-Page')),
          pageSize: parseInt(response.headers.get('X-Page-Size')),
          hasNextPage: response.headers.get('X-Has-Next-Page') === 'true',
          hasPreviousPage: response.headers.get('X-Has-Previous-Page') === 'true'
        });
      } catch (error) {
        console.error('Failed to fetch calls:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCalls();
  }, [page, limit, JSON.stringify(filters)]);

  return { data, pagination, loading };
}

// Usage in component
function CallsList() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ user_id: '', call_direction: '' });
  
  const { data, pagination, loading } = usePaginatedCalls(currentPage, 50, filters);

  return (
    <div>
      <div>
        Page {pagination.currentPage} of {pagination.totalPages} 
        ({pagination.totalCount} total calls)
      </div>
      
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div>
          {data.map(call => (
            <div key={call.call_id}>{call.user_id} - {call.call_direction}</div>
          ))}
        </div>
      )}
      
      <div>
        <button 
          disabled={!pagination.hasPreviousPage}
          onClick={() => setCurrentPage(currentPage - 1)}
        >
          Previous
        </button>
        <button 
          disabled={!pagination.hasNextPage}
          onClick={() => setCurrentPage(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
```

## cURL Examples

```bash
# Check headers with curl
curl -I "http://localhost:5000/api/calls?page=2&limit=25"

# See both headers and data
curl -i "http://localhost:5000/api/calls?limit=10" | head -20
```