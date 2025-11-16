export const config = {
  api: {
    baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    endpoints: {
      calls: '/api/calls'
    }
  },
  pagination: {
    defaultPageSize: 100,
    maxPageSize: 100
  },
  defaultDates: {
    startDate: '',
    endDate: ''
  }
} as const;

export const getApiUrl = (endpoint: keyof typeof config.api.endpoints) => {
  return `${config.api.baseUrl}${config.api.endpoints[endpoint]}`;
};