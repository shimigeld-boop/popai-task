import { memo } from 'react';
import { highlightSearchText as highlight } from '../utils/transcriptUtils';

interface TranscriptLineDisplayProps {
  text: string;
  searchQuery: string;
}

const TranscriptLineDisplay = memo(({ text, searchQuery }: TranscriptLineDisplayProps) => {
  // Handle spk_ lines
  if (text.trim().match(/^spk_\d+/)) {
    const [speakerId, ...rest] = text.trim().split(':');
    const remainingText = rest.join(':').trim();
    
    return (
      <div className="block pt-2 border-t">
        <span 
          className="font-semibold text-blue-700" 
          role="text"
          aria-label={`Speaker ID: ${speakerId}`}
        >
          {speakerId}:
        </span>
        {remainingText && (
          <>
            {" "}
            <span
              role="text"
              dangerouslySetInnerHTML={{
                __html: highlight(remainingText, searchQuery),
              }}
            />
          </>
        )}
      </div>
    );
  }
  
  // Handle regular speaker: text format
  const colonIndex = text.indexOf(':');
  if (colonIndex > 0) {
    const speaker = text.substring(0, colonIndex).trim();
    const remainingText = text.substring(colonIndex + 1).trim();
    
    return (
      <div className="block">
        <span 
          className="font-semibold text-blue-700" 
          role="text" 
          aria-label={`Speaker: ${speaker}`}
        >
          {speaker}:
        </span>{" "}
        <span
          role="text"
          dangerouslySetInnerHTML={{
            __html: highlight(remainingText, searchQuery),
          }}
        />
      </div>
    );
  }
  
  // Plain text without speaker
  return (
    <div
      className="block"
      role="text"
      dangerouslySetInnerHTML={{
        __html: highlight(text.trim(), searchQuery),
      }}
    />
  );
});

TranscriptLineDisplay.displayName = 'TranscriptLineDisplay';

export default TranscriptLineDisplay;