const { EmbedBuilder } = require('discord.js');
const { badgeSummary } = require('./badgeResolver');
const { getRelativeAge, getAccountAgeRisk, discordTimestamp } = require('./timeUtils');

/**
 * Builds a rich embed card for a new member notification.
 * @param {import('discord.js').GuildMember} member - The guild member who joined
 * @param {import('discord.js').User} fetchedUser - The fully fetched user (for banner/accent)
 * @returns {EmbedBuilder}
 */
function buildMemberEmbed(member, fetchedUser) {
    const user = fetchedUser || member.user;
    const risk = getAccountAgeRisk(user.createdAt);
    const accountAge = getRelativeAge(user.createdAt);

    const embed = new EmbedBuilder()
        .setColor(risk.color)
        .setAuthor({
            name: '🆕 New Member Joined',
            iconURL: member.guild.iconURL({ dynamic: true, size: 64 }) || undefined,
        })
        .setTitle(`${user.globalName || user.username}`)
        .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 512 }))
        .setDescription(`A new member just joined **${member.guild.name}**`)
        .addFields(
            {
                name: '👤 Username',
                value: `\`${user.tag}\``,
                inline: true,
            },
            {
                name: '📛 Display Name',
                value: user.globalName || '_Not set_',
                inline: true,
            },
            {
                name: '🆔 User ID',
                value: `\`${user.id}\``,
                inline: true,
            },
            {
                name: '📅 Account Created',
                value: `${discordTimestamp(user.createdAt, 'D')}\n${discordTimestamp(user.createdAt, 'R')}`,
                inline: true,
            },
            {
                name: '⏳ Account Age',
                value: accountAge,
                inline: true,
            },
            {
                name: '📊 Risk Level',
                value: risk.label,
                inline: true,
            },
            {
                name: '📥 Joined Server',
                value: `${discordTimestamp(member.joinedAt, 'f')}\n${discordTimestamp(member.joinedAt, 'R')}`,
                inline: true,
            },
            {
                name: '🏛️ Server',
                value: `${member.guild.name}\n(${member.guild.memberCount} members)`,
                inline: true,
            },
            {
                name: '🤖 Bot Account',
                value: user.bot ? 'Yes' : 'No',
                inline: true,
            },
            {
                name: '🏅 Badges',
                value: badgeSummary(user),
                inline: false,
            },
        )
        .addFields(
            {
                name: '🔗 Quick Actions',
                value: [
                    `**Mention:** <@${user.id}>`,
                    `**Profile:** [Open Profile](https://discord.com/users/${user.id})`,
                ].join('\n'),
                inline: false,
            }
        )
        .setFooter({
            text: `NBNS Bot • ${member.guild.name}`,
            iconURL: member.guild.iconURL({ dynamic: true, size: 32 }) || undefined,
        })
        .setTimestamp();

    // Add banner image if available
    const bannerURL = user.bannerURL({ dynamic: true, size: 1024 });
    if (bannerURL) {
        embed.setImage(bannerURL);
    }

    // Add accent color info if available
    if (user.accentColor) {
        embed.addFields({
            name: '🎨 Accent Color',
            value: `#${user.accentColor.toString(16).padStart(6, '0').toUpperCase()}`,
            inline: true,
        });
    }

    return embed;
}

/**
 * Builds a simple embed for when the bot joins a new server.
 * @param {import('discord.js').Guild} guild
 * @returns {EmbedBuilder}
 */
function buildGuildJoinEmbed(guild) {
    return new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle('🏛️ Joined New Server')
        .setThumbnail(guild.iconURL({ dynamic: true, size: 256 }) || null)
        .addFields(
            { name: 'Server Name', value: guild.name, inline: true },
            { name: 'Server ID', value: `\`${guild.id}\``, inline: true },
            { name: 'Members', value: `${guild.memberCount}`, inline: true },
            { name: 'Owner', value: `<@${guild.ownerId}>`, inline: true },
            { name: 'Created', value: discordTimestamp(guild.createdAt, 'D'), inline: true },
            { name: 'Boost Level', value: `Tier ${guild.premiumTier}`, inline: true },
        )
        .setFooter({ text: 'NBNS Bot • Now monitoring this server' })
        .setTimestamp();
}

/**
 * Builds a status embed showing bot statistics.
 * @param {import('discord.js').Client} client
 * @returns {EmbedBuilder}
 */
function buildStatusEmbed(client) {
    const totalMembers = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);
    const uptime = getRelativeAge(new Date(Date.now() - client.uptime));

    return new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle('📊 NBNS Bot Status')
        .addFields(
            { name: '🏛️ Servers Monitored', value: `${client.guilds.cache.size}`, inline: true },
            { name: '👥 Total Members', value: `${totalMembers}`, inline: true },
            { name: '⏱️ Uptime', value: uptime, inline: true },
            { name: '🏓 Ping', value: `${client.ws.ping}ms`, inline: true },
        )
        .setFooter({ text: 'NBNS Bot' })
        .setTimestamp();
}

/**
 * Builds a lookup embed for a manually searched user.
 * @param {import('discord.js').User} user - Fully fetched user
 * @param {import('discord.js').GuildMember|null} member - Guild member if in a server
 * @returns {EmbedBuilder}
 */
function buildLookupEmbed(user, member = null) {
    const risk = getAccountAgeRisk(user.createdAt);
    const accountAge = getRelativeAge(user.createdAt);

    const embed = new EmbedBuilder()
        .setColor(risk.color)
        .setTitle(`🔍 User Lookup: ${user.globalName || user.username}`)
        .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 512 }))
        .addFields(
            { name: '👤 Username', value: `\`${user.tag}\``, inline: true },
            { name: '📛 Display Name', value: user.globalName || '_Not set_', inline: true },
            { name: '🆔 User ID', value: `\`${user.id}\``, inline: true },
            { name: '📅 Account Created', value: `${discordTimestamp(user.createdAt, 'D')}\n${discordTimestamp(user.createdAt, 'R')}`, inline: true },
            { name: '⏳ Account Age', value: accountAge, inline: true },
            { name: '📊 Risk Level', value: risk.label, inline: true },
            { name: '🤖 Bot Account', value: user.bot ? 'Yes' : 'No', inline: true },
            { name: '🏅 Badges', value: badgeSummary(user), inline: false },
            { name: '🔗 Quick Actions', value: `**Mention:** <@${user.id}>\n**Profile:** [Open Profile](https://discord.com/users/${user.id})`, inline: false },
        )
        .setTimestamp();

    // Add member-specific info if available
    if (member) {
        embed.addFields(
            { name: '📥 Joined Server', value: discordTimestamp(member.joinedAt, 'f'), inline: true },
            { name: '🏛️ Server', value: member.guild.name, inline: true },
            { name: '🎭 Roles', value: member.roles.cache.filter(r => r.id !== member.guild.id).map(r => r.toString()).join(', ') || 'None', inline: false },
        );
    }

    // Banner
    const bannerURL = user.bannerURL({ dynamic: true, size: 1024 });
    if (bannerURL) {
        embed.setImage(bannerURL);
    }

    if (user.accentColor) {
        embed.addFields({
            name: '🎨 Accent Color',
            value: `#${user.accentColor.toString(16).padStart(6, '0').toUpperCase()}`,
            inline: true,
        });
    }

    embed.setFooter({ text: 'NBNS Bot • User Lookup' });

    return embed;
}

module.exports = {
    buildMemberEmbed,
    buildGuildJoinEmbed,
    buildStatusEmbed,
    buildLookupEmbed,
};
