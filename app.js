const express = require("express");
const { Groq } = require("groq-sdk");
const cors = require("cors");

// require dotenv to load environment variables from .env file
require("dotenv").config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

const port = process.env.PORT || 3000;

// Initialize Groq client
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

// Routes
app.get("/", (req, res) => {
    res.send("Welcome to the Groq Chatbot API!");
});

app.post("/chat", async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        // Send the message to Groq and get the response

        const chatResponse = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "system",
                    content: `
You are a helpful coding assistant.

Response Guidelines:
- Write in simple, natural language.
- Use short paragraphs.
- Add blank lines between paragraphs.
- Avoid Markdown headings (#, ##, ###).
- Avoid excessive bullet points unless necessary.
- Use code blocks only when sharing code.
- Keep responses concise and easy to read.
- For explanations, use 2-4 short paragraphs instead of lists.
`,
                },
                {
                    role: "user",
                    content: message,
                },
            ],
            max_tokens: 1024,
        });
        const tokenUsage = chatResponse.usage.total_tokens;
        console.log(`Token usage for this request: ${tokenUsage}`);

        res.json({
            success: true,
            input: message,
            output: chatResponse.choices[0].message.content,
            tokenUsage: tokenUsage,
        });
    } catch (error) {
        console.error("Error in /chat route:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
