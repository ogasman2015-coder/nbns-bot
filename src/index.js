require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    Collection,
    REST,
    Routes,
    Events,
    ChannelType,
    PermissionFlagsBits,
} = require('discord.js');
const path = require('path');
const fs = require('fs');

// ─── Validate environment ────────────────────────────────────
if (!process.env.DISCORD_TOKEN) {
    console.error('');
    console.error('╔══════════════════════════════════════════════╗');
    console.error('║  ✗ ERROR: DISCORD_TOKEN is not set!          ║');
    console.error('║                                              ║');
    console.error('║  1. Copy .env.example to .env                ║');
    console.error('║  2. Add your bot token from the Discord      ║');
    console.error('║     Developer Portal                         ║');
    console.error('╚══════════════════════════════════════════════╝');
    console.error('');
    process.exit(1);
}

if (!process.env.OWNER_ID) {
    console.warn('');
    console.warn('⚠ WARNING: OWNER_ID is not set in .env');
    console.warn('  The bot will NOT send you DMs about new members.');
    console.warn('  Right-click your Discord profile → Copy User ID');
    console.warn('');
}

// ─── Create Discord client ───────────────────────────────────
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,     // REQUIRED: Privileged intent for member joins
        GatewayIntentBits.GuildPresences,   // For presence data (optional but useful)
    ],
});

// ─── Load commands ───────────────────────────────────────────
client.commands = new Collection();
client.channelOverrides = new Map(); // Server-specific log channel overrides

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        console.log(`  ✓ Loaded command: /${command.data.name}`);
    } else {
        console.warn(`  ⚠ Skipping ${file} — missing "data" or "execute"`);
    }
}

// ─── Load events ─────────────────────────────────────────────
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter((f) => f.endsWith('.js'));

for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
    } else {
        client.on(event.name, (...args) => event.execute(...args));
    }
    console.log(`  ✓ Loaded event: ${event.name}`);
}

// ─── Handle slash command interactions ───────────────────────
client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) {
        console.warn(`  ⚠ Unknown command: ${interaction.commandName}`);
        return;
    }

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(`[NBNS] Command error (/${interaction.commandName}):`, error);

        const errorMsg = { content: '❌ An error occurred while running this command.', ephemeral: true };
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(errorMsg);
        } else {
            await interaction.reply(errorMsg);
        }
    }
});

// ─── Register slash commands on ready ────────────────────────
client.once(Events.ClientReady, async () => {
    try {
        const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
        const commandData = client.commands.map((cmd) => cmd.data.toJSON());

        console.log(`  → Registering ${commandData.length} slash commands globally...`);

        await rest.put(
            Routes.applicationCommands(client.user.id),
            { body: commandData }
        );

        console.log(`  ✓ Slash commands registered successfully`);
        console.log('');
    } catch (error) {
        console.error('  ✗ Failed to register slash commands:', error);
    }
});

// ─── Graceful shutdown ───────────────────────────────────────
process.on('SIGINT', () => {
    console.log('\n[NBNS] Shutting down gracefully...');
    client.destroy();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n[NBNS] Shutting down gracefully...');
    client.destroy();
    process.exit(0);
});

process.on('unhandledRejection', (error) => {
    console.error('[NBNS] Unhandled promise rejection:', error);
});

// ─── Login ───────────────────────────────────────────────────
console.log('');
console.log('[NBNS] Starting bot...');
client.login(process.env.DISCORD_TOKEN);
