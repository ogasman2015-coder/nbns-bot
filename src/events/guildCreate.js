const { Events } = require('discord.js');
const { buildGuildJoinEmbed } = require('../utils/embedBuilder');

module.exports = {
    name: Events.GuildCreate,
    once: false,

    /**
     * Fires when the bot is added to a new server.
     * Sends a DM to the owner with server details.
     * @param {import('discord.js').Guild} guild
     */
    async execute(guild) {
        const ownerId = process.env.OWNER_ID;

        console.log(`[NBNS] Bot added to new server: ${guild.name} (${guild.memberCount} members)`);

        if (!ownerId) {
            console.warn('  ⚠ OWNER_ID not set — cannot notify about new server');
            return;
        }

        try {
            const owner = await guild.client.users.fetch(ownerId);
            const embed = buildGuildJoinEmbed(guild);
            await owner.send({ embeds: [embed] });
            console.log(`  ✓ Notified owner about new server: ${guild.name}`);
        } catch (error) {
            console.error(`  ✗ Failed to notify owner: ${error.message}`);
        }
    },
};
