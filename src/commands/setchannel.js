const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setchannel')
        .setDescription('Set a custom channel for NBNS new member notifications in this server')
        .addChannelOption((option) =>
            option
                .setName('channel')
                .setDescription('The text channel to send notifications to')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    /**
     * @param {import('discord.js').ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        const channel = interaction.options.getChannel('channel');

        // Verify bot can send messages in the channel
        const botPermissions = channel.permissionsFor(interaction.client.user);
        if (!botPermissions.has([PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) {
            return interaction.reply({
                content: `❌ I don't have permission to send messages or embeds in ${channel}. Please grant me **Send Messages** and **Embed Links** permissions.`,
                ephemeral: true,
            });
        }

        // Store the channel override in the client's runtime config
        if (!interaction.client.channelOverrides) {
            interaction.client.channelOverrides = new Map();
        }
        interaction.client.channelOverrides.set(interaction.guildId, channel.id);

        await interaction.reply({
            content: `✅ NBNS notifications for this server will now be sent to ${channel}\n\n> **Note:** This override is stored in memory and will reset if the bot restarts. The channel must remain accessible to the bot.`,
            ephemeral: true,
        });

        console.log(`[NBNS] Log channel override set: ${interaction.guild.name} → #${channel.name}`);
    },
};
