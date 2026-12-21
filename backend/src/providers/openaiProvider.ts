import type Provider from "./index.ts";
import openai from "openai";

class OpenAIProvider implements Provider {
    name = "OpenAI";
    description = "OpenAI API for natural language processing and AI tasks.";
    url = "https://openrouter.ai/api/v1";
    apiKeyRequired = true;
    apiKeyName = "Authorization";
    apiKeyLocation = "header" as const;
    rateLimitPerMinute = 60;
    supportsBatchRequests = false;
    supportsStreaming = true;
    streamingMethod = "server-sent-events" as const;
    supportsFileUploads = true;
    fileUploadMethod = "multipart/form-data" as const;
    supportsFileDownloads = true;
    fileDownloadMethod = "direct" as const;
    supportsCustomHeaders = true;
    customHeaders?: Record<string, string>;
    supportsCustomQueryParams = true;
    customQueryParams?: Record<string, string>;

    async generate(prompt: string, options?: Record<string, any>): Promise<any> {
        if (!process.env.OPENAI_API_KEY) {
            throw new Error("OPENAI_API_KEY is not configured");
        }

        const client = new openai.OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
            baseURL: "https://openrouter.ai/api/v1",
        });

        try {
            const response = await client.chat.completions.create({
                model: "openrouter/free",
                messages: [{ role: "user", content: prompt }],
                stream: true,
                temperature: 0.1,
                top_p: 1,
                ...options,
            });

            return response;
        } catch (error) {
            console.error("Error generating text with OpenAI:", error);
            throw error;
        }


    }
}

export default OpenAIProvider;