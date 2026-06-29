const { Events, ChannelType, PermissionFlagsBits } = require('discord.js');
const { buildMemberEmbed } = require('../utils/embedBuilder');

module.exports = {
    name: Events.GuildMemberAdd,
    once: false,

    /**
     * Fires every time a new member joins ANY server the bot is in.
     * Sends a detailed notification via DM to the owner AND posts in the log channel.
     * @param {import('discord.js').GuildMember} member
     */
    async execute(member) {
        const ownerId = process.env.OWNER_ID;
        const logChannelName = process.env.LOG_CHANNEL_NAME || 'nbns-log';

        console.log(`[NBNS] New member: ${member.user.tag} joined ${member.guild.name}`);

        try {
            // ─── Step 1: Fetch full user profile (banner, accent color) ───
            const fetchedUser = await member.user.fetch(true);

            // ─── Step 2: Build the notification embed ───
            const embed = buildMemberEmbed(member, fetchedUser);

            // ─── Step 3: Send DM to bot owner ───
            if (ownerId) {
                try {
                    const owner = await member.client.users.fetch(ownerId);
                    await owner.send({ embeds: [embed] });
                    console.log(`  ✓ DM sent to owner`);
                } catch (dmError) {
                    console.error(`  ✗ Failed to DM owner: ${dmError.message}`);
                }
            } else {
                console.warn('  ⚠ OWNER_ID not set in .env — skipping DM');
            }

            // ─── Step 4: Post in server log channel ───
            try {
                // Check for /setchannel override first
                let logChannel = null;
                const overrideId = member.client.channelOverrides?.get(member.guild.id);

                if (overrideId) {
                    logChannel = member.guild.channels.cache.get(overrideId);
                }

                // Fall back to finding by name
                if (!logChannel) {
                    logChannel = member.guild.channels.cache.find(
                        (ch) => ch.name === logChannelName && ch.type === ChannelType.GuildText
                    );
                }

                // Create the log channel if it doesn't exist
                if (!logChannel) {
                    const botMember = await member.guild.members.fetchMe();
                    
                    if (botMember.permissions.has(PermissionFlagsBits.ManageChannels)) {
                        logChannel = await member.guild.channels.create({
                            name: logChannelName,
                            type: ChannelType.GuildText,
                            topic: '📋 NBNS Bot — New member notifications. Automatically created.',
                            permissionOverwrites: [
                                {
                                    // Hide from @everyone
                                    id: member.guild.id,
                                    deny: [PermissionFlagsBits.ViewChannel],
                                },
                                {
                                    // Allow the bot to see & send
                                    id: member.client.user.id,
                                    allow: [
                                        PermissionFlagsBits.ViewChannel,
                                        PermissionFlagsBits.SendMessages,
                                        PermissionFlagsBits.EmbedLinks,
                                    ],
                                },
                            ],
                        });

                        // If owner is in this server, give them access too
                        if (ownerId) {
                            try {
                                const ownerMember = await member.guild.members.fetch(ownerId);
                                if (ownerMember) {
                                    await logChannel.permissionOverwrites.create(ownerMember, {
                                        ViewChannel: true,
                                        SendMessages: true,
                                    });
                                }
                            } catch {
                                // Owner not in this server — that's fine
                            }
                        }

                        console.log(`  ✓ Created #${logChannelName} in ${member.guild.name}`);
                    } else {
                        console.warn(`  ⚠ Missing ManageChannels permission in ${member.guild.name}`);
                    }
                }

                // Send the notification to the log channel
                if (logChannel) {
                    await logChannel.send({ embeds: [embed] });
                    console.log(`  ✓ Posted in #${logChannelName}`);
                }
            } catch (channelError) {
                console.error(`  ✗ Log channel error: ${channelError.message}`);
            }

        } catch (error) {
            console.error(`[NBNS] Error processing member join:`, error);
        }
    },
};
