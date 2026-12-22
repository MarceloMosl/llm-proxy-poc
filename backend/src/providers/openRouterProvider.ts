import openai from "openai";
import type { ChatCompletionCreateParamsStreaming } from "openai/resources";

class OpenRouterProvider {
    name = "OpenRouter";
    description = "Open source models routed through OpenRouter.";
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

    async generate(
        prompt: string,
        options?: Record<string, any>,
        signal?: AbortSignal,
    ): Promise<any> {
        const apiKey = process.env.OPENROUTER_API_KEY ?? process.env.OPENAI_API_KEY;
        if (!apiKey) {
            throw new Error("OPENROUTER_API_KEY is not configured");
        }

        const client = new openai.OpenAI({
            apiKey,
            baseURL: "https://openrouter.ai/api/v1",
        });

        const params: ChatCompletionCreateParamsStreaming = {
            model: "openrouter/free",
            messages: [{ role: "user", content: prompt }],
            stream: true,
            temperature: 0.1,
            top_p: 1,
            // @ts-expect-error OpenRouter extension
            provider: { allow_fallbacks: true },
            ...options,
        }

        signal?.addEventListener("abort", () => {
            console.log("Provider received abort signal!");
        });

        return client.chat.completions.create(params, { signal });
    }
}

export default OpenRouterProvider;
