const { Client, GatewayIntentBits } = require('discord.js');
const OpenAI = require("openai");

// --- CREDENTIALS ---
const DISCORD_TOKEN = 'MTUwMjM0MDUzMzAwNjIzNzc1Nw.GTee9B.QdskXbTpkW2SjOBe-5-st7LlYiQtabrjQo6PqY';
const CEREBRAS_API_KEY = 'csk-jxn4x6cxertemeed32nnthmmjde8m2p2x9pwffvh63efnjcc';
const PREFIX = '+';

// Cerebras Setup (Configured for Llama 3.1 8B)
const ai = new OpenAI({
    apiKey: CEREBRAS_API_KEY,
    baseURL: "https://api.cerebras.ai/v1"
});

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once('ready', () => {
    console.log(`✨ StealthAI is online using Llama 3.1 8b.`);
});

client.on('messageCreate', async (message) => {
    // Ignore bots and verify prefix
    if (message.author.bot || !message.content.startsWith(PREFIX)) return;

    const userPrompt = message.content.slice(PREFIX.length).trim();
    if (!userPrompt) return;

    // Typing indicator for better UX
    await message.channel.sendTyping();

    try {
        const completion = await ai.chat.completions.create({
            model: "llama3.1-8b", 
            messages: [
                { 
                    role: "system", 
                    content: "You are StealthAI, a modern and highly capable AI assistant. Be direct, helpful, and concise." 
                },
                { role: "user", content: userPrompt }
            ],
        });

        const responseText = completion.choices[0].message.content;

        // Splitting long responses
        if (responseText.length > 2000) {
            const chunks = responseText.match(/[\s\S]{1,2000}/g);
            for (const chunk of chunks) await message.reply(chunk);
        } else {
            await message.reply({
                content: responseText,
                allowedMentions: { repliedUser: false } 
            });
        }
    } catch (err) {
        console.error("StealthAI Error:", err);
        message.reply("⚠️ StealthAI encountered an error. Check the console on Wispbyte for details.");
    }
});

client.login(DISCORD_TOKEN);
