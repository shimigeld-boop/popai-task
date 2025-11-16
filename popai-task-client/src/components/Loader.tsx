import React from 'react';

interface LoaderProps {
  className?: string;
}

const Loader = ({ className = '' }: LoaderProps) => {
  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500" />
    </div>
  );
};

export default Loader;