import express from "express";
import { tavily } from "@tavily/core";
import { streamText, Output } from "ai";
import { openai } from "@ai-sdk/openai";
import { Sys_Prompt, PromptTemplate } from "./prompt";
import { z } from "zod";
import { prisma } from "./db";
import { middleware } from "./middleware";
import cors from "cors"; 

const client = tavily({ apiKey: process.env.TAVILY_API_KEY });


const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(__dirname));

// Get all conversations for the logged-in user
app.get("/Conversations", middleware, async (req, res) => {
    const conversations = await prisma.conversation.findMany({
        where: { user_id: req.userId! },
        select: {
            id: true,
            title: true,
            slug: true,
        },
        orderBy: { id: "desc" }
    });
    res.json({ conversations });
})

// Get a single conversation with all its messages
app.get("/Conversations/:conversationsID", middleware, async (req, res) => {
    const conversationsID = req.params.conversationsID as string;
    const conversation = await prisma.conversation.findFirst({
        where: { id: conversationsID, user_id: req.userId! },
        include: {
            messages: {
                orderBy: { createdAt: "asc" }
            }
        }
    });
    if (!conversation) {
        res.status(404).json({ error: "Conversation not found" });
        return;
    }
    res.json({ conversation });
})

app.post("/Raptor_ask", middleware, async (req, res) => {
    // STEP 1: Get the query from the user
    const query = req.body.query;
    if (!query) {
        res.status(400).json({ error: "Query is required" });
        return;
    }

    // STEP 2: Run web search
    const webSearchResponse = await client.search(query, {
        search_depth: "advanced"
    });
    const webSearchResults = webSearchResponse.results;

    // STEP 3: Build the prompt
    const prompt = PromptTemplate
        .replace("{{WEB_SEARCH_RESULTS}}", JSON.stringify(webSearchResults))
        .replace("{{USER_QUERY}}", query);

    // STEP 4: Hit the LLM and stream the response
    const result = streamText({
        model: openai('gpt-4o'),
        system: Sys_Prompt,
        prompt: prompt,
    });

    res.header('Cache-Control', 'no-cache');
    res.header('Content-Type', 'text/event-stream');

    let fullResponse = "";
    for await (const textPart of result.textStream) {
        res.write(textPart);
        fullResponse += textPart;
    }

    // STEP 5: Stream back the sources
    res.write("\n<SOURCES>\n");
    res.write(JSON.stringify(webSearchResults.map(r => ({ url: r.url }))));
    res.end();

    // STEP 6: Save the conversation and messages to the database
    const slug = query.toLowerCase().replace(/\s+/g, "-").slice(0, 60);
    const title = query.slice(0, 100);
    const conversation = await prisma.conversation.create({
        data: {
            slug,
            title,
            user_id: req.userId!,
            messages: {
                create: [
                    { role: "USER", content: query },
                    { role: "ASSISTANT", content: fullResponse },
                ]
            }
        }
    });
});

app.post("/Raptor_ask/Follow_Up", middleware, async (req, res) => {
    const { conversationId, query } = req.body;
    if (!conversationId || !query) {
        res.status(400).json({ error: "conversationId and query are required" });
        return;
    }

    // Step 1: Get the existing conversation + messages from the DB
    const conversation = await prisma.conversation.findFirst({
        where: { id: conversationId, user_id: req.userId! },
        include: { messages: { orderBy: { createdAt: "asc" } } }
    });
    if (!conversation) {
        res.status(404).json({ error: "Conversation not found" });
        return;
    }

    // Step 2: Build the full chat history for the LLM
    const messages = conversation.messages.map(m => ({
        role: m.role === "USER" ? "user" as const : "assistant" as const,
        content: m.content
    }));
    messages.push({ role: "user", content: query });

    // Step 3: Stream the follow-up response
    const result = streamText({
        model: openai('gpt-4o'),
        system: Sys_Prompt,
        messages,
    });

    res.header('Cache-Control', 'no-cache');
    res.header('Content-Type', 'text/event-stream');

    let fullResponse = "";
    for await (const textPart of result.textStream) {
        res.write(textPart);
        fullResponse += textPart;
    }
    res.end();

    // Step 4: Save the new messages to the DB
    await prisma.message.createMany({
        data: [
            { role: "USER", content: query, conversationId },
            { role: "ASSISTANT", content: fullResponse, conversationId },
        ]
    });
})
app.listen(3001)


