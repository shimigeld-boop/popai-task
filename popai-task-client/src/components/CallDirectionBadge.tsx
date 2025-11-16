import React, { memo } from 'react';

interface CallDirectionBadgeProps {
  direction: string;
}

const CallDirectionBadge = memo(({ direction }: CallDirectionBadgeProps) => {
    // Get the appropriate icon based on call direction
    const getDirectionIcon = (dir: string) => {
        switch (dir) {
            case 'inbound':
                return '↙️'; // Diagonal arrow down for incoming calls
            case 'outbound':
                return '↗️'; // Diagonal arrow up for outgoing calls
            default:
                return '📞'; // Default phone icon for unknown directions
        }
    };

    return (
        <span className="text-lg" title={direction}>
            {getDirectionIcon(direction)}
        </span>
    );
});

CallDirectionBadge.displayName = 'CallDirectionBadge';

export default CallDirectionBadge;
