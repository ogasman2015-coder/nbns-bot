const { SlashCommandBuilder } = require('discord.js');
const { buildStatusEmbed } = require('../utils/embedBuilder');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('status')
        .setDescription('Shows NBNS Bot statistics — servers monitored, members, uptime'),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        const embed = buildStatusEmbed(interaction.client);
        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};
