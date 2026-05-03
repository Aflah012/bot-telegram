require("dotenv").config();
const { default: Groq } = require("groq-sdk");
const { Telegraf } = require("telegraf");

const bot = new Telegraf(process.env.BOT_API_TOKEN);
const groq = new Groq();

bot.use((ctx, next) => {
    console.log(`[${new Date().toLocaleString()}] Pesan dari ${ctx.from.first_name}: ${ctx.message?.text || '[Bukan Text]'}`);
    return next();
});

bot. start((ctx) => {
    ctx.reply('Halo! Bot sudah aktif di Nodejs. Ketik /help untuk bantuan');
});

bot.help((ctx) => {
    ctx.reply('Fitur Bot ini:\n1. Auto-Reply kata kunci\n2. Cek waktu /waktu\n3. Balas stiker');
});

bot.command('waktu', (ctx) => {
    ctx.reply(`Waktu server saat ini ${new Date().toLocaleTimeString()}`)
})

bot.on('sticker', (ctx) => ctx.reply('Stiker yang keren! 👍'));

bot.on('text', async (ctx) => {
    await ctx.sendChatAction('typing');

    try {
        const prompt = ctx.message.text;

        const chatCompletion = await groq.chat.completions.create({
              "messages": [
                {
                  "role": "system",
                  "content": "Kamu adalah Eudokia, seorang asisten virtual. Berikan jawaban singkat dan simpel, layaknya percakapan sehari-hari."
                },
                {
                  "role": "user",
                  "content": prompt
                }
              ],
              "model": "qwen/qwen3-32b",
              "temperature": 1,
              "max_completion_tokens": 1024,
              "top_p": 1,
              "stream": false,
              "reasoning_effort": "none",
              "stop": null
            });
        await ctx.reply(chatCompletion.choices[0].message.content);
        console.log(chatCompletion.usage);
    } catch (error) {
        console.error('AI eror', error);
        ctx.reply('Maaf, ada masalah dengan server, mohon coba lagi nanti');
    }
})

bot.launch().then(() => {
    console.log('Bot dijalankan');
});

bot.catch((err, ctx) => {
    console.error(`Opps, ada eror di ${ctx.updateType}`, err);
});

process.once('SIGNIT', () => bot.stop('SIGNIT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
