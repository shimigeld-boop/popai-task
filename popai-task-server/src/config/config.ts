import path from 'path';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export const config = {
  server: {
    port: process.env.PORT || 5000,
    env: process.env.NODE_ENV || 'development',
  },
  database: {
    path: process.env.DB_PATH || path.join(process.cwd(), 'src/db/harmony_ex_data.db'),
    readonly: true,
  },
  services: {
    callsService: {
      maxPageSize: 100,
      defaultPageSize: 100,
      defaultPage: 1,
    },
  },
  cors: {
    exposedHeaders: [
      'X-Total-Count',
      'X-Total-Pages',
      'X-Current-Page',
      'X-Page-Size',
      'X-Has-Next-Page',
      'X-Has-Previous-Page'
    ]
  }
};