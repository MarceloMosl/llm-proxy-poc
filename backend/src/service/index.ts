import type { Request, Response } from "express";
import openAIProvider from "../providers/openaiProvider.ts";
import anthropicProvider from "../providers/anthropicProvider.ts";

const promptHandlerService = async (req: Request, res: Response) => {
    const {
        prompt = "What's the capital of France?",
        provider = "OpenAI",
        options = {},
    } = req.body ?? {};

    if (!prompt || !provider) {
        return res.status(400).json({ error: "Missing required fields: prompt and provider." });
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    try {
        switch (provider) {
            case "OpenAI":
                const openAIProviderInstance = new openAIProvider();
                const stream = await openAIProviderInstance.generate(prompt, options);


                for await (const chunk of stream) {
                    const delta = chunk.choices[0]?.delta?.content;
                    if (delta) {
                        res.write(`data: ${JSON.stringify({ delta })}\n\n`);
                    }
                }
                break;
            case "Anthropic":
                const anthropicProviderInstance = new anthropicProvider();
                const response = await anthropicProviderInstance.generate(prompt, options);
                res.write(`data: ${JSON.stringify({ delta: response.response })}\n\n`);
                break;
            default:
                return res.status(400).json({ error: "Unsupported provider." });
        }

        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        return res.end();
    } catch (error) {
        console.error("Error generating text:", error);
        res.write(`event: error\ndata: ${JSON.stringify({ error: "Internal server error." })}\n\n`);
        return res.end();
    }


}

export default promptHandlerService;