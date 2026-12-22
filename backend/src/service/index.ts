import type { Request, Response } from "express";
import OpenRouterProvider from "../providers/openRouterProvider.ts";

const promptHandlerService = async (req: Request, res: Response) => {
    const {
        prompt = "What's the capital of France?",
        options = {},
    } = req.body ?? {};

    if (!prompt) {
        return res.status(400).json({ error: "Missing required field: prompt." });
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const abortController = new AbortController();
    const abortOnDisconnect = () => {
        if (!res.writableFinished) {
            abortController.abort();
        }
    };
    res.on("close", abortOnDisconnect);

    try {
        const provider = new OpenRouterProvider();
        const stream = await provider.generate(prompt, options, abortController.signal);

        for await (const chunk of stream) {
            if (abortController.signal.aborted) {
                console.log("1- Client disconnected. Aborting the stream.");
                return;
            }

            const delta = chunk.choices[0]?.delta?.content;
            if (delta) {
                res.write(`data: ${JSON.stringify({ delta })}\n\n`);
            }
        }

        if (abortController.signal.aborted) {
            console.log("Provider stream terminated due to cancellation.");
            return;
        }

        console.log("Provider stream completed normally.");

        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        return res.end();
    } catch (error) {
        if (abortController.signal.aborted) {
            console.log("2 - Provider request successfully cancelled.");
            return;
        }


        console.error("Error generating text:", error);
        res.write(`event: error\ndata: ${JSON.stringify({ error: "Internal server error." })}\n\n`);
        return res.end();
    } finally {
        if (abortController.signal.aborted) {
            console.log("3 - Provider request successfully cancelled.");
        }

        res.off("close", abortOnDisconnect);
    }
}

export default promptHandlerService;