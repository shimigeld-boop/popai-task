import { TranscriptLine } from "../types";

// Helper function to escape special regex characters in search text
export const escapeRegExp = (input: string): string => {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Function to highlight search terms in text
export const highlightSearchText = (text: string, query: string): string => {
  if (!query) return text;
  try {
    const regex = new RegExp(`(${escapeRegExp(query)})`, "gi");
    return text.replace(regex, "<mark class='bg-yellow-300'>$1</mark>");
  } catch (err) {
    console.warn("Failed to highlight text:", err);
    return text;
  }
};

// Process a line that starts with spk_
export const processSpeakerLine = (line: string): { speaker: string; text: string } => {
  const [speakerId, ...rest] = line.trim().split(':');
  return {
    speaker: speakerId,
    text: rest.join(':').trim()
  };
};

// Split and normalize transcript text
export const splitTranscriptText = (text: string): string[] => {
  return text.split('\n')
    .flatMap(line => {
      // First check if line contains spk_ markers
      if (line.includes('spk_')) {
        // Split by spk_ markers while preserving them
        return line.split(/(?=(spk_\d+))/)
          .map(part => part.trim())
          .filter(part => part.length > 0);
      }
      return [line.trim()];
    })
    .filter(line => line.length > 0);
};

// Main function to normalize transcript
export const normalizeTranscript = (raw: string | null | undefined): TranscriptLine[] => {
  if (!raw) return [];

  const lines = splitTranscriptText(String(raw));

  // Map each line to a TranscriptLine object
  return lines.map(line => {
    // Special handling for spk_ lines
    if (line.trim().startsWith('spk_')) {
      return {
        speaker: "Speaker",
        text: line.trim()
      };
    }

    const colonIndex = line.indexOf(':');
    
    // If there's a colon in the line, treat the part before it as the speaker
    if (colonIndex > 0) {
      const speaker = line.substring(0, colonIndex).trim();
      const text = line.substring(colonIndex + 1).trim();
      
      // Only use speaker if there's actual text after the colon
      if (text) {
        return { speaker, text };
      }
    }
    
    // Default case: use the whole line as text with "Speaker" as default speaker
    return {
      speaker: "Speaker",
      text: line
    };
  });
};