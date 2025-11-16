type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: any;
}

class Logger {
  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private formatMessage(entry: LogEntry): string {
    const base = `[${entry.timestamp}] [${entry.level.toUpperCase()}] ${entry.message}`;
    return entry.data ? `${base}\n${JSON.stringify(entry.data, null, 2)}` : base;
  }

  debug(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      const entry: LogEntry = {
        level: 'debug',
        message,
        timestamp: this.getTimestamp(),
        data
      };
      console.debug(this.formatMessage(entry));
    }
  }

  info(message: string, data?: any): void {
    const entry: LogEntry = {
      level: 'info',
      message,
      timestamp: this.getTimestamp(),
      data
    };
    console.log(this.formatMessage(entry));
  }

  warn(message: string, data?: any): void {
    const entry: LogEntry = {
      level: 'warn',
      message,
      timestamp: this.getTimestamp(),
      data
    };
    console.warn(this.formatMessage(entry));
  }

  error(message: string, error?: Error | unknown): void {
    const entry: LogEntry = {
      level: 'error',
      message,
      timestamp: this.getTimestamp(),
      data: error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack
      } : error
    };
    console.error(this.formatMessage(entry));
  }
}

export const logger = new Logger();