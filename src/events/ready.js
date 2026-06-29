const { Events } = require('discord.js');

module.exports = {
    name: Events.ClientReady,
    once: true,

    /**
     * Fires once when the bot successfully connects to Discord.
     * @param {import('discord.js').Client} client
     */
    execute(client) {
        console.log('');
        console.log('╔══════════════════════════════════════════════╗');
        console.log('║          NBNS Bot — Online & Ready           ║');
        console.log('╠══════════════════════════════════════════════╣');
        console.log(`║  Bot Tag:    ${client.user.tag.padEnd(31)}║`);
        console.log(`║  Servers:    ${String(client.guilds.cache.size).padEnd(31)}║`);
        console.log(`║  Owner ID:   ${(process.env.OWNER_ID || 'NOT SET').padEnd(31)}║`);
        console.log('╠══════════════════════════════════════════════╣');
        console.log('║  Monitoring servers for new members...       ║');
        console.log('╚══════════════════════════════════════════════╝');
        console.log('');

        // List all servers being monitored
        client.guilds.cache.forEach((guild) => {
            console.log(`  ✓ ${guild.name} (${guild.memberCount} members)`);
        });
        console.log('');
    },
};
