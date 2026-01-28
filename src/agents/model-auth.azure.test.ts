import { describe, it, expect } from "vitest";
import {
  resolveEnvApiKey,
  resolveAzureOpenAIEndpoint,
  resolveAzureOpenAIApiVersion,
  resolveAzureOpenAIDeployment,
} from "./model-auth.js";

describe("Azure OpenAI Authentication", () => {
  describe("resolveEnvApiKey", () => {
    it("should resolve Azure OpenAI API key from environment", () => {
      const result = resolveEnvApiKey("azure-openai");

      // When AZURE_OPENAI_API_KEY is not set in test env, it should return null
      expect(result).toBeNull();
    });

    it("should handle normalized provider names", () => {
      // The function should handle both azure-openai and normalized versions
      const result = resolveEnvApiKey("azure-openai");
      expect(result).toBeNull(); // No env var set in test
    });
  });

  describe("resolveAzureOpenAIEndpoint", () => {
    it("should return undefined when AZURE_OPENAI_ENDPOINT is not set", () => {
      const result = resolveAzureOpenAIEndpoint({});
      expect(result).toBeUndefined();
    });

    it("should return endpoint when AZURE_OPENAI_ENDPOINT is set", () => {
      const endpoint = "https://test-resource.openai.azure.com";
      const result = resolveAzureOpenAIEndpoint({
        AZURE_OPENAI_ENDPOINT: endpoint,
      });
      expect(result).toBe(endpoint);
    });

    it("should trim whitespace from endpoint", () => {
      const result = resolveAzureOpenAIEndpoint({
        AZURE_OPENAI_ENDPOINT: "  https://test-resource.openai.azure.com  ",
      });
      expect(result).toBe("https://test-resource.openai.azure.com");
    });

    it("should return undefined for empty string endpoint", () => {
      const result = resolveAzureOpenAIEndpoint({
        AZURE_OPENAI_ENDPOINT: "   ",
      });
      expect(result).toBeUndefined();
    });

    it("should use process.env by default", () => {
      const result = resolveAzureOpenAIEndpoint();
      // Should not throw and should handle missing env var
      expect(result).toBeUndefined();
    });
  });

  describe("resolveAzureOpenAIApiVersion", () => {
    it("should return default API version when not set", () => {
      const result = resolveAzureOpenAIApiVersion({});
      expect(result).toBe("2024-08-01-preview");
    });

    it("should return custom API version when set", () => {
      const result = resolveAzureOpenAIApiVersion({
        AZURE_OPENAI_API_VERSION: "2024-10-01-preview",
      });
      expect(result).toBe("2024-10-01-preview");
    });

    it("should trim whitespace from API version", () => {
      const result = resolveAzureOpenAIApiVersion({
        AZURE_OPENAI_API_VERSION: "  2024-10-01-preview  ",
      });
      expect(result).toBe("2024-10-01-preview");
    });

    it("should return default for empty string API version", () => {
      const result = resolveAzureOpenAIApiVersion({
        AZURE_OPENAI_API_VERSION: "   ",
      });
      expect(result).toBe("2024-08-01-preview");
    });

    it("should use process.env by default", () => {
      const result = resolveAzureOpenAIApiVersion();
      // Should return default when env var is not set
      expect(result).toBe("2024-08-01-preview");
    });
  });

  describe("resolveAzureOpenAIDeployment", () => {
    it("should return undefined when AZURE_OPENAI_DEPLOYMENT is not set", () => {
      const result = resolveAzureOpenAIDeployment({});
      expect(result).toBeUndefined();
    });

    it("should return deployment name when set", () => {
      const result = resolveAzureOpenAIDeployment({
        AZURE_OPENAI_DEPLOYMENT: "gpt-4-deployment",
      });
      expect(result).toBe("gpt-4-deployment");
    });

    it("should trim whitespace from deployment name", () => {
      const result = resolveAzureOpenAIDeployment({
        AZURE_OPENAI_DEPLOYMENT: "  gpt-4-turbo  ",
      });
      expect(result).toBe("gpt-4-turbo");
    });

    it("should return undefined for empty string deployment", () => {
      const result = resolveAzureOpenAIDeployment({
        AZURE_OPENAI_DEPLOYMENT: "   ",
      });
      expect(result).toBeUndefined();
    });

    it("should use process.env by default", () => {
      const result = resolveAzureOpenAIDeployment();
      // Should not throw and should handle missing env var
      expect(result).toBeUndefined();
    });

    it("should handle various deployment naming conventions", () => {
      const testCases = [
        "gpt-4",
        "gpt-35-turbo",
        "my-custom-gpt4",
        "gpt-4-vision-preview",
        "o1-preview-deployment",
      ];

      for (const deployment of testCases) {
        const result = resolveAzureOpenAIDeployment({
          AZURE_OPENAI_DEPLOYMENT: deployment,
        });
        expect(result).toBe(deployment);
      }
    });
  });

  describe("Azure OpenAI environment variable integration", () => {
    it("should handle complete Azure OpenAI configuration", () => {
      const env = {
        AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
        AZURE_OPENAI_API_KEY: "test-api-key",
        AZURE_OPENAI_DEPLOYMENT: "gpt-4-deployment",
        AZURE_OPENAI_API_VERSION: "2024-08-01-preview",
      };

      const endpoint = resolveAzureOpenAIEndpoint(env);
      const deployment = resolveAzureOpenAIDeployment(env);
      const apiVersion = resolveAzureOpenAIApiVersion(env);

      expect(endpoint).toBe("https://test-resource.openai.azure.com");
      expect(deployment).toBe("gpt-4-deployment");
      expect(apiVersion).toBe("2024-08-01-preview");
    });

    it("should handle partial Azure OpenAI configuration", () => {
      const env = {
        AZURE_OPENAI_ENDPOINT: "https://test-resource.openai.azure.com",
        AZURE_OPENAI_DEPLOYMENT: "gpt-4-deployment",
        // Missing API_KEY and API_VERSION
      };

      const endpoint = resolveAzureOpenAIEndpoint(env);
      const deployment = resolveAzureOpenAIDeployment(env);
      const apiVersion = resolveAzureOpenAIApiVersion(env);

      expect(endpoint).toBe("https://test-resource.openai.azure.com");
      expect(deployment).toBe("gpt-4-deployment");
      expect(apiVersion).toBe("2024-08-01-preview"); // Default
    });
  });
});
