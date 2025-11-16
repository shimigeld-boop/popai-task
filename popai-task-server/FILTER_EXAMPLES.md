# Filter Examples - Before and After

## Before (Exact Matching)
```bash
# This would only match exact call_id "12345"
GET /api/calls?call_id=12345

# This would only match exact user_id "user_001"  
GET /api/calls?user_id=user_001

# This would only match exact call_direction "inbound"
GET /api/calls?call_direction=inbound
```

## After (Partial Matching)
```bash
# This now matches call_ids containing "123" anywhere
# Matches: "call_12345", "abc123def", "123", etc.
GET /api/calls?call_id=123

# This now matches user_ids containing "user" anywhere
# Matches: "user_001", "test_user_123", "userABC", etc.
GET /api/calls?user_id=user

# This now matches call_directions containing "in" anywhere
# Matches: "inbound", "incoming", "internal", etc.
GET /api/calls?call_direction=in
```

## Advanced Examples
```bash
# Find all calls with user IDs ending in specific pattern
GET /api/calls?user_id=_001

# Find all calls with call directions starting with "out"
GET /api/calls?call_direction=out

# Combine partial filters
GET /api/calls?user_id=admin&call_direction=in&call_id=urgent

# Use with pagination
GET /api/calls?user_id=test&page=2&limit=50
```

## Benefits of Partial Matching
- **Flexible Search**: Users don't need to know exact values
- **Better UX**: More forgiving search experience
- **Prefix/Suffix Matching**: Can search by patterns like prefixes or suffixes
- **Combined Filters**: Multiple partial filters work together effectively