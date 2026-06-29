/**
 * Time formatting utilities for account age display.
 */

/**
 * Calculates the difference between two dates and returns a human-readable string.
 * e.g., "2 years, 5 months, 12 days"
 * @param {Date} from - Start date (e.g., account creation)
 * @param {Date} to - End date (defaults to now)
 * @returns {string}
 */
function getRelativeAge(from, to = new Date()) {
    let years = to.getFullYear() - from.getFullYear();
    let months = to.getMonth() - from.getMonth();
    let days = to.getDate() - from.getDate();

    // Adjust for negative days
    if (days < 0) {
        months--;
        const prevMonth = new Date(to.getFullYear(), to.getMonth(), 0);
        days += prevMonth.getDate();
    }

    // Adjust for negative months
    if (months < 0) {
        years--;
        months += 12;
    }

    const parts = [];
    if (years > 0) parts.push(`${years} year${years !== 1 ? 's' : ''}`);
    if (months > 0) parts.push(`${months} month${months !== 1 ? 's' : ''}`);
    if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);

    return parts.length > 0 ? parts.join(', ') : 'Less than a day';
}

/**
 * Returns account age in days (for color-coding risk level).
 * @param {Date} createdAt
 * @returns {number}
 */
function getAccountAgeDays(createdAt) {
    const now = new Date();
    const diffMs = now - createdAt;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Returns a risk color based on account age.
 * - Red (#FF4444): < 7 days old (very suspicious)
 * - Orange (#FFA500): 7-30 days old (somewhat new)
 * - Yellow (#FFD700): 30-90 days old (moderate)
 * - Green (#44FF44): 90-365 days old (established)
 * - Blue (#4488FF): > 1 year old (trusted)
 * @param {Date} createdAt
 * @returns {{ color: number, label: string }}
 */
function getAccountAgeRisk(createdAt) {
    const days = getAccountAgeDays(createdAt);

    if (days < 7)    return { color: 0xFF4444, label: '🔴 Very New Account' };
    if (days < 30)   return { color: 0xFFA500, label: '🟠 New Account' };
    if (days < 90)   return { color: 0xFFD700, label: '🟡 Moderate Account' };
    if (days < 365)  return { color: 0x44FF44, label: '🟢 Established Account' };
    return { color: 0x4488FF, label: '🔵 Trusted Account' };
}

/**
 * Formats a date to a clean string.
 * @param {Date} date
 * @returns {string} e.g., "Jun 29, 2026 at 10:30 PM"
 */
function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }) + ' at ' + date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
}

/**
 * Returns Discord timestamp format for dynamic display in embeds.
 * @param {Date} date
 * @param {'t'|'T'|'d'|'D'|'f'|'F'|'R'} style
 * @returns {string}
 */
function discordTimestamp(date, style = 'f') {
    const unix = Math.floor(date.getTime() / 1000);
    return `<t:${unix}:${style}>`;
}

module.exports = {
    getRelativeAge,
    getAccountAgeDays,
    getAccountAgeRisk,
    formatDate,
    discordTimestamp,
};
