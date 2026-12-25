const TelegramBot = require("node-telegram-bot-api");
const instaScrapper = require("./insta");
require("dotenv").config();

const token = process.env.TELEGRAM_API;
const bot = new TelegramBot(token, { polling: true });

// 1. Clean & Attractive Welcome Message (/start)
bot.onText(/\/start/, (msg) => {
  const firstName = msg.from.first_name || "User";
  const welcome = `
👋 *Hello ${firstName}! Welcome to InstaDownloader Bot!* 🚀

I can instantly download high-quality Instagram Reels, Videos, and Photos for you.

📌 *How to use:*
Simply paste any public Instagram *Reel* or *Post* link here, and I will send the media right away!

_⚠️ Note: Only works for public accounts._
  `;
  bot.sendMessage(msg.chat.id, welcome, { parse_mode: "Markdown" });
});

// 2. Handle Instagram Post/Reel Links with Custom Caption
bot.on("message", async (msg) => {
  if (msg.text && msg.text.includes("instagram.com/")) {
    if (msg.text === "/start") return;

    const chatId = msg.chat.id;
    const statusMsg = await bot.sendMessage(chatId, "⏳ Processing your link...");

    const mediaCaption = `
📥 *Downloaded via InstaDownloader Bot*

👨‍💻 *Developer:* [Shivam Coder](https://shivamcoder-portfolio.netlify.app)
🌐 *Hosted on:* [Botnoob](https://botnoob.new.tg/)
    `;

    try {
      const medias = await instaScrapper.getPostMedia(msg.text);
      if (medias && medias.length > 0) {
        for (const media of medias) {
          if (media.type === "video") {
            await bot.sendVideo(chatId, media.link, {
              caption: mediaCaption,
              parse_mode: "Markdown",
            });
          } else {
            await bot.sendPhoto(chatId, media.link, {
              caption: mediaCaption,
              parse_mode: "Markdown",
            });
          }
        }
        // Delete the "Processing..." message once sent
        bot.deleteMessage(chatId, statusMsg.message_id).catch(() => {});
      } else {
        bot.sendMessage(chatId, "❌ Could not find media for this link.");
      }
    } catch (err) {
      bot.sendMessage(chatId, `❌ Error: ${err.message}`);
    }
  }
});

module.exports = bot;
