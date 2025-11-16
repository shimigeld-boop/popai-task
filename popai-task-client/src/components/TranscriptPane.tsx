
import { useCallback, useEffect, useRef, memo, type KeyboardEvent } from "react";
import { CallRecord, TranscriptLine } from "../types";
import { normalizeTranscript } from "../utils/transcriptUtils";
import TranscriptLineDisplay from "./TranscriptLineDisplay";
import { TranscriptSkeleton } from "./Skeletons";
import { ErrorBoundary } from "./ErrorBoundary";
import { useCalls } from "../hooks/useCalls";

interface TranscriptPaneProps {
  className?: string;
}

/**
 * TranscriptPane component displays a call transcript in a side panel.
 * It supports search highlighting, keyboard navigation, and accessibility features.
 */
const TranscriptPane = ({
  className = ""
}: TranscriptPaneProps): JSX.Element => {
  const { selectedCall: call, globalSearch: searchQuery, setSelectedCall, isLoading } = useCalls();
  const paneRef = useRef<HTMLDivElement>(null);

  // Focus management
  useEffect(() => {
    const pane = paneRef.current;
    if (pane) {
      // Store the previously focused element
      const previousFocus = document.activeElement;
      // Focus the pane
      pane.focus();

      // Restore focus when component unmounts
      return () => {
        if (previousFocus instanceof HTMLElement) {
          previousFocus.focus();
        }
      };
    }
  }, []);
  
  // Handle keyboard navigation
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setSelectedCall(null);
    }
  }, [setSelectedCall]);

  if (isLoading) {
    return <TranscriptSkeleton />;
  }

  if (!call) return null as any;

  // Function to convert raw transcript data into a standard format
  // Handles different data types: arrays, JSON strings, plain text
  const normalizeTranscript = (raw: CallRecord['transcript']): TranscriptLine[] => {
    // If no transcript data exists, return empty array
    if (!raw) {
      return [];
    }

    // Case 1: Data is already an array of transcript lines
    if (Array.isArray(raw)) {
      return raw
        // Keep only valid lines that have text content
        .filter((line): line is TranscriptLine => !!line && typeof line.text === "string")
        // Ensure each line has proper speaker and text properties
        .map((line) => ({
          // Use provided speaker name, or default to "Speaker" if empty
          speaker: typeof line.speaker === "string" && line.speaker.trim() ? line.speaker : "Speaker",
          // Keep the original text content
          text: line.text,
        }));
    }

    // Case 2: Data is a string (could be JSON or plain text)
    if (typeof raw === "string") {
      // Remove whitespace from beginning and end
      const trimmedRaw = raw.trim();
      // If empty string, return empty array
      if (!trimmedRaw) {
        return [];
      }
      
      // If it's not JSON but has colon format, treat as plain text
      if (!trimmedRaw.startsWith('[') && !trimmedRaw.startsWith('{') && trimmedRaw.includes(':')) {
        // Return as single transcript entry
        return [{ speaker: "Transcript", text: trimmedRaw }];
      }
      
      // If text starts with [ or {, it might be JSON - try to parse it
      if (trimmedRaw.startsWith('[') || trimmedRaw.startsWith('{')) {
        try {
          // Attempt to parse the JSON string
          const parsed = JSON.parse(trimmedRaw);

          // If parsed result is an array, process each item
          if (Array.isArray(parsed)) {
            return parsed
              // Keep only valid transcript line objects
              .filter((line): line is TranscriptLine => 
                line && 
                typeof line === "object" && 
                typeof line.text === "string"
              )
              // Format each line with speaker and text
              .map((line) => ({
                speaker: typeof line.speaker === "string" && line.speaker.trim() ? line.speaker : "Speaker",
                text: line.text,
              }));
          }

          // If parsed result is just a string, wrap it as transcript
          if (typeof parsed === "string") {
            return [{ speaker: "Transcript", text: parsed }];
          }

          // If parsed result is an object with text property, extract it
          if (parsed && typeof parsed === "object" && "text" in parsed) {
            const speaker = typeof (parsed as any).speaker === "string" ? (parsed as any).speaker : "Speaker";
            const text = typeof (parsed as any).text === "string" ? (parsed as any).text : String(parsed);
            return [{ speaker, text }];
          }
        } catch (err) {
          // If JSON parsing fails, log the error and treat as plain text
          console.warn("Failed to parse transcript JSON:", err instanceof Error ? err.message : String(err));
          // Fall back to treating the entire string as plain text transcript
          return [{ speaker: "Transcript", text: trimmedRaw }];
        }
      }

      // If we reach here, treat any remaining text as plain transcript
      if (trimmedRaw) {
        return [{ speaker: "Transcript", text: trimmedRaw }];
      }
    }

    // If none of the above cases match, return empty array
    return [];
  };

  // Process the raw transcript data into a clean, standardized format
  const transcript = normalizeTranscript(call.transcript);

  // Split and render transcript lines
  const renderTranscriptText = (text: string) => {
    const lines = text.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (lines.length <= 1) {
      return <TranscriptLineDisplay text={text} searchQuery={searchQuery} />;
    }

    return (
      <div className="space-y-2">
        {lines.map((line, idx) => (
          <TranscriptLineDisplay 
            key={idx} 
            text={line} 
            searchQuery={searchQuery} 
          />
        ))}
      </div>
    );
  };

  return (
    <div 
      ref={paneRef}
      role="dialog"
      aria-label="Call Transcript"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`w-full bg-white shadow-sm rounded-xl border p-4 flex flex-col 
        max-h-[calc(100vh-180px)] lg:sticky lg:top-[140px] ${className}`.trim()}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-3 pb-2 border-b">
        <h3 className="font-semibold text-base sm:text-lg truncate pr-2">
          <span className="hidden sm:inline">Transcript — </span>
          <span className="sm:hidden" aria-hidden="true">📄 </span>
          <span>{call.call_id}</span>
        </h3>
        <button 
          aria-label="Close transcript"
          className="text-gray-500 hover:text-red-500 text-xl flex-shrink-0 p-1 rounded 
            hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" 
          onClick={() => setSelectedCall(null)}
        >
          ✖
        </button>
      </div>

      {/* Transcript Content */}
      <div 
        className="overflow-y-auto flex-1 space-y-3"
        role="log"
        aria-live="polite"
      >
        {transcript.length > 0 ? (
          transcript.map((line, idx) => (
            <div key={`${line.speaker}-${idx}`} className="text-sm leading-relaxed">
              {renderTranscriptText(line.text)}
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500" role="status">
            No transcript available for this call.
          </p>
        )}
      </div>
    </div>
  );
};

export default memo(TranscriptPane);