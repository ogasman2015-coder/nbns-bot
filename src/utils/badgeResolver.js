const { UserFlags } = require('discord.js');

/**
 * Maps Discord UserFlags to human-readable badge labels with emoji.
 * Only includes flags that represent visible profile badges.
 */
const BADGE_MAP = new Map([
    [UserFlags.Staff,                   { emoji: '👨‍💼', label: 'Discord Staff' }],
    [UserFlags.Partner,                 { emoji: '🤝', label: 'Discord Partner' }],
    [UserFlags.Hypesquad,               { emoji: '🎉', label: 'HypeSquad Events' }],
    [UserFlags.BugHunterLevel1,         { emoji: '🐛', label: 'Bug Hunter Lv.1' }],
    [UserFlags.BugHunterLevel2,         { emoji: '🐞', label: 'Bug Hunter Lv.2' }],
    [UserFlags.HypeSquadOnlineHouse1,   { emoji: '🏠', label: 'HypeSquad Bravery' }],
    [UserFlags.HypeSquadOnlineHouse2,   { emoji: '🏡', label: 'HypeSquad Brilliance' }],
    [UserFlags.HypeSquadOnlineHouse3,   { emoji: '🏘️', label: 'HypeSquad Balance' }],
    [UserFlags.PremiumEarlySupporter,   { emoji: '💎', label: 'Early Supporter' }],
    [UserFlags.VerifiedBot,             { emoji: '✅', label: 'Verified Bot' }],
    [UserFlags.VerifiedDeveloper,       { emoji: '🛠️', label: 'Early Verified Developer' }],
    [UserFlags.CertifiedModerator,      { emoji: '🛡️', label: 'Certified Moderator' }],
    [UserFlags.ActiveDeveloper,         { emoji: '⚡', label: 'Active Developer' }],
]);

/**
 * Resolves a user's public flags into an array of badge strings.
 * @param {import('discord.js').User} user - The Discord user object
 * @returns {string[]} Array of formatted badge strings (e.g., "🏠 HypeSquad Bravery")
 */
function resolveBadges(user) {
    const badges = [];

    if (!user.flags) return badges;

    for (const [flag, info] of BADGE_MAP) {
        if (user.flags.has(flag)) {
            badges.push(`${info.emoji} ${info.label}`);
        }
    }

    return badges;
}

/**
 * Returns a single-line summary of badges or "None" if empty.
 * @param {import('discord.js').User} user
 * @returns {string}
 */
function badgeSummary(user) {
    const badges = resolveBadges(user);
    return badges.length > 0 ? badges.join('\n') : 'None';
}

module.exports = { resolveBadges, badgeSummary, BADGE_MAP };
