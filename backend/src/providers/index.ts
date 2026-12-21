interface Provider {
    name: string;
    description: string;
    url: string;
    apiKeyRequired: boolean;
    apiKeyName?: string;
    apiKeyLocation?: "header" | "query";
    rateLimitPerMinute?: number;
    supportsBatchRequests?: boolean;
    batchRequestLimit?: number;
    supportsStreaming?: boolean;
    streamingMethod?: "websocket" | "server-sent-events";
    supportsFileUploads?: boolean;
    fileUploadMethod?: "multipart/form-data" | "base64";
    supportsFileDownloads?: boolean;
    fileDownloadMethod?: "direct" | "signed-url";
    supportsCustomHeaders?: boolean;
    customHeaders?: Record<string, string>;
    supportsCustomQueryParams?: boolean;
    customQueryParams?: Record<string, string>;

    generate(prompt: string, options?: Record<string, any>): Promise<any>;
}

export type { Provider as default };