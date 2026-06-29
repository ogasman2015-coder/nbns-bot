const { SlashCommandBuilder } = require('discord.js');
const { buildLookupEmbed } = require('../utils/embedBuilder');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('lookup')
        .setDescription('Look up detailed profile information for any Discord user')
        .addUserOption((option) =>
            option
                .setName('user')
                .setDescription('The user to look up (mention or ID)')
                .setRequired(true)
        ),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        try {
            const targetUser = interaction.options.getUser('user');

            // Fetch full user data (banner, accent color, etc.)
            const fetchedUser = await targetUser.fetch(true);

            // Try to get guild member data if in a server
            let member = null;
            if (interaction.guild) {
                try {
                    member = await interaction.guild.members.fetch(targetUser.id);
                } catch {
                    // User not in this server — that's fine
                }
            }

            const embed = buildLookupEmbed(fetchedUser, member);
            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(`[NBNS] Lookup error:`, error);
            await interaction.editReply({
                content: `❌ Could not look up that user. They may not exist or there was an API error.\n\`${error.message}\``,
            });
        }
    },
};
