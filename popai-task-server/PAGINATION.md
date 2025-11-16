# Pagination and Filtering Support

This server supports pagination with a maximum page size of 100 records and partial string matching for all filters. The API returns a simple array of results while still supporting pagination parameters for controlling the data returned.

## API Usage

### Query Parameters

**Pagination:**
- `page` (optional): Page number (starts from 1, default: 1)
- `limit` (optional): Number of records per page (1-100, default: 100)

**Filters (all support partial matching):**
- `call_id` (optional): Partial match on call ID
- `user_id` (optional): Partial match on user ID  
- `call_direction` (optional): Partial match on call direction
- `startDate` (optional): Filter calls from this date onwards
- `endDate` (optional): Filter calls up to this date (use with startDate)
- `search` (optional): Global search across call_id, user_id, call_direction, and transcript

**Note**: If you specify a limit greater than 100, it will be automatically capped at 100.

### Example Requests

```bash
# Get first page with default page size (100 records)
GET /api/calls

# Get second page with 50 records per page
GET /api/calls?page=2&limit=50

# Find calls with user IDs containing "123" (partial match)
GET /api/calls?user_id=123

# Find calls with call direction containing "in" (matches "inbound", "incoming", etc.)
GET /api/calls?call_direction=in

# Find calls with call IDs containing "abc" (partial match)
GET /api/calls?call_id=abc

# Combine multiple partial filters with pagination
GET /api/calls?user_id=123&call_direction=in&page=2&limit=25

# Date range filtering
GET /api/calls?startDate=2024-01-01&endDate=2024-12-31

# Global search across all text fields
GET /api/calls?search=error&page=1&limit=50
```

### Response Format

The API returns a simple array of results with pagination information in the response headers:

**Response Body:**
```json
[
  {
    "call_id": "...",
    "user_id": "...",
    "call_setup_timestamp": "...",
    "call_disconnected_timestamp": "...",
    "call_direction": "...",
    "duration": 123,
    "transcript": "..."
  },
  {
    "call_id": "...",
    "user_id": "...",
    "call_setup_timestamp": "...",
    "call_disconnected_timestamp": "...",
    "call_direction": "...",
    "duration": 456,
    "transcript": "..."
  }
]
```

**Response Headers:**
```
X-Total-Count: 1250
X-Total-Pages: 13
X-Current-Page: 2
X-Page-Size: 100
X-Has-Next-Page: true
X-Has-Previous-Page: true
```

### Header Descriptions

- `X-Total-Count`: Total number of records matching the query
- `X-Total-Pages`: Total number of pages based on current limit
- `X-Current-Page`: The current page number
- `X-Page-Size`: Number of records per page for this request
- `X-Has-Next-Page`: Whether there are more pages after the current one (`true`/`false`)
- `X-Has-Previous-Page`: Whether there are pages before the current one (`true`/`false`)

**Note**: Pagination parameters are still processed and validated, with the pagination metadata now available in response headers for easy access by frontend applications.

### Testing Headers

**Using curl:**
```bash
# View headers only
curl -I "http://localhost:5000/api/calls?page=2&limit=10"

# View headers and response
curl -i "http://localhost:5000/api/calls?limit=5"
```

**Using Browser DevTools:**
1. Open browser DevTools (F12)
2. Go to Network tab
3. Make a request to the API
4. Check the Response Headers section

**CORS Configuration:**
The server is configured to expose the pagination headers through CORS `exposedHeaders` setting, making them accessible to client-side JavaScript.

## Implementation Details

- **Maximum Page Size**: 100 records
- **Default Page Size**: 100 records
- **Default Page**: 1
- **Automatic Validation**: Invalid page numbers and limits are automatically corrected
- **Backward Compatibility**: The old `offset` parameter is still supported but using `page` is recommended
- **Partial Matching**: All text-based filters (`call_id`, `user_id`, `call_direction`) use LIKE operations for flexible searching
- **Case Sensitivity**: Filtering is case-insensitive for better user experience
- **Default Behavior**: Returns 100 records per page by default for comprehensive data access
- **Header-Based Metadata**: Pagination information is provided in response headers for clean API design
- **Frontend Friendly**: Headers can be easily accessed by JavaScript fetch API or other HTTP clients

## Error Handling

- Invalid page numbers (< 1) default to page 1
- Invalid limits (< 1) default to 20
- Limits > 100 are capped at 100
- Non-numeric values default to their respective defaults