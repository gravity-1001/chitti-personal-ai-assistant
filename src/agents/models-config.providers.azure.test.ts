import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { resolveImplicitAzureOpenAIProvider } from "./models-config.providers.js";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("Azure OpenAI Provider", () => {
  let agentDir: string;
  let originalEnv: NodeJS.ProcessEnv;

  beforeEach(() => {
    // Create temporary agent directory for tests
    agentDir = mkdtempSync(join(tmpdir(), "moltbot-azure-test-"));
    // Save original environment
    originalEnv = { ...process.env };
  });

  afterEach(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  describe("resolveImplicitAzureOpenAIProvider", () => {
    it("should return null when no Azure environment variables are set", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {},
      });

      expect(result).toBeNull();
    });

    it("should return null when endpoint is missing", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_API_KEY: "test-key",
          AZURE_OPENAI_DEPLOYMENT: "test-deployment",
        },
      });

      expect(result).toBeNull();
    });

    it("should return null when API key is missing", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test.openai.azure.com",
          AZURE_OPENAI_DEPLOYMENT: "test-deployment",
        },
      });

      expect(result).toBeNull();
    });

    it("should return null when deployment is missing", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-key",
        },
      });

      expect(result).toBeNull();
    });

    it("should create provider config when all required env vars are present", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "gpt-4-deployment",
        },
      });

      expect(result).not.toBeNull();
      expect(result?.api).toBe("openai-completions");
      expect(result?.apiKey).toBe("test-api-key");
      expect(result?.baseUrl).toMatch(/^https:\/\/test-resource\.openai\.azure\.com/);
      expect(result?.baseUrl).toMatch(/deployments\/gpt-4-deployment/);
      expect(result?.baseUrl).toMatch(/api-version=2024-08-01-preview/);
      expect(result?.headers?.["api-key"]).toBe("test-api-key");
    });

    it("should use custom API version when provided", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "gpt-4-deployment",
          AZURE_OPENAI_API_VERSION: "2024-10-01-preview",
        },
      });

      expect(result).not.toBeNull();
      expect(result?.baseUrl).toMatch(/api-version=2024-10-01-preview/);
    });

    it("should create model definition with deployment name", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "my-gpt-4-turbo",
        },
      });

      expect(result).not.toBeNull();
      expect(result?.models).toHaveLength(1);
      expect(result?.models[0].id).toBe("my-gpt-4-turbo");
      expect(result?.models[0].name).toBe("Azure my-gpt-4-turbo");
    });

    it("should detect reasoning models from deployment name", async () => {
      const o1Result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "o1-preview-deployment",
        },
      });

      expect(o1Result?.models[0].reasoning).toBe(true);

      const o3Result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "o3-mini",
        },
      });

      expect(o3Result?.models[0].reasoning).toBe(true);

      const gpt4Result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "gpt-4-deployment",
        },
      });

      expect(gpt4Result?.models[0].reasoning).toBe(false);
    });

    it("should detect vision models from deployment name", async () => {
      const visionResult = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "gpt-4-vision-preview",
        },
      });

      expect(visionResult?.models[0].input).toContain("text");
      expect(visionResult?.models[0].input).toContain("image");

      const textOnlyResult = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "gpt-4-turbo",
        },
      });

      expect(textOnlyResult?.models[0].input).toEqual(["text"]);
    });

    it("should handle endpoints with trailing slashes", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com/",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "gpt-4-deployment",
        },
      });

      expect(result).not.toBeNull();
      // Should still construct valid URL even with trailing slash
      expect(result?.baseUrl).toMatch(/deployments\/gpt-4-deployment/);
    });

    it("should trim whitespace from environment variables", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "  https://test-resource.openai.azure.com  ",
          AZURE_OPENAI_API_KEY: "  test-api-key  ",
          AZURE_OPENAI_DEPLOYMENT: "  gpt-4-deployment  ",
          AZURE_OPENAI_API_VERSION: "  2024-08-01-preview  ",
        },
      });

      expect(result).not.toBeNull();
      expect(result?.apiKey).toBe("test-api-key");
      expect(result?.baseUrl).not.toMatch(/\s/);
    });

    it("should include standard cost estimates", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "gpt-4-deployment",
        },
      });

      expect(result?.models[0].cost).toEqual({
        input: 10,
        output: 30,
        cacheRead: 2.5,
        cacheWrite: 12.5,
      });
    });

    it("should set reasonable default context window and max tokens", async () => {
      const result = await resolveImplicitAzureOpenAIProvider({
        agentDir,
        env: {
          AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
          AZURE_OPENAI_API_KEY: "test-api-key",
          AZURE_OPENAI_DEPLOYMENT: "gpt-4-deployment",
        },
      });

      expect(result?.models[0].contextWindow).toBe(200000);
      expect(result?.models[0].maxTokens).toBe(16384);
    });
  });
});
