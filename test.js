const readline = require("readline");
require("dotenv").config();
const { Groq } = require("groq-sdk");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

// history of messages in the conversation
const messageHistory = [];

function renderChat() {
    console.clear();

    console.log("===== CHAT BOT =====\n");

    messageHistory.forEach((msg) => {
        if (msg.role === "user") {
            console.log(`🧑 You: ${msg.content}\n`);
        } else {
            console.log(`🤖 Bot: ${msg.content}\n`);
        }
    });

    console.log("--------------------");
}

async function chat() {
    rl.question("You: ", async (userInput) => {
        try {
            // Add user message to history
            messageHistory.push({ role: "user", content: userInput });

            // Send the message history to Groq and get the response
            const chatResponse = await groq.chat.completions.create({
                model: "openai/gpt-oss-20b",
                messages: messageHistory,
                max_tokens: 1024,
                temperature: 0.7,
            });
            // Add assistant message to history
            messageHistory.push({
                role: "assistant",
                content: chatResponse.choices[0].message.content,
            });

            // Render the chat history
            renderChat();
            chat();
        } catch (error) {
            console.error("Error in chat:", error);
            chat();
        }
    });
}

chat();
