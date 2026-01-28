# Azure OpenAI Provider

Azure OpenAI is Microsoft's cloud service offering OpenAI models through Azure infrastructure. Moltbot now supports Azure OpenAI deployments, allowing you to use your Azure subscription instead of the standard OpenAI API.

## Prerequisites

Before using Azure OpenAI with Moltbot, you need:

1. An active Azure subscription with Azure OpenAI access
2. An Azure OpenAI resource created in your subscription
3. A model deployment configured in your Azure OpenAI resource
4. Your Azure OpenAI API key and endpoint

## Configuration

### Environment Variables

The easiest way to configure Azure OpenAI is through environment variables:

```bash
export AZURE_OPENAI_ENDPOINT="https://your-resource.openai.azure.com"
export AZURE_OPENAI_API_KEY="your-api-key-here"
export AZURE_OPENAI_DEPLOYMENT="your-deployment-name"
export AZURE_OPENAI_API_VERSION="2024-08-01-preview"  # Optional, defaults to 2024-08-01-preview
```

#### Required Variables

- `AZURE_OPENAI_ENDPOINT`: Your Azure OpenAI resource endpoint URL
  - Format: `https://{resource-name}.openai.azure.com`
  - Find this in the Azure Portal under your OpenAI resource's "Keys and Endpoint" section

- `AZURE_OPENAI_API_KEY`: Your Azure OpenAI API key
  - Find this in the Azure Portal under "Keys and Endpoint"
  - Either KEY 1 or KEY 2 will work

- `AZURE_OPENAI_DEPLOYMENT`: The name of your model deployment
  - This is the deployment name you configured in Azure OpenAI Studio
  - Must match exactly as configured in Azure

#### Optional Variables

- `AZURE_OPENAI_API_VERSION`: Azure OpenAI API version
  - Default: `2024-08-01-preview`
  - Use a stable API version for production workloads

### models.json Configuration

Alternatively, you can configure Azure OpenAI in your `models.json` file:

```json
{
  "providers": {
    "azure-openai": {
      "baseUrl": "https://your-resource.openai.azure.com/openai/deployments/your-deployment?api-version=2024-08-01-preview",
      "apiKey": "AZURE_OPENAI_API_KEY",
      "api": "openai-completions",
      "headers": {
        "api-key": "${AZURE_OPENAI_API_KEY}"
      },
      "models": [
        {
          "id": "your-deployment-name",
          "name": "Azure GPT-4",
          "reasoning": false,
          "input": ["text"],
          "cost": {
            "input": 10,
            "output": 30,
            "cacheRead": 2.5,
            "cacheWrite": 12.5
          },
          "contextWindow": 200000,
          "maxTokens": 16384
        }
      ]
    }
  }
}
```

## Usage

Once configured, Azure OpenAI models will be automatically discovered:

### List Available Models

```bash
moltbot models list | grep azure
```

Expected output:
```
azure-openai/your-deployment-name  Azure your-deployment-name
```

### Use with Agent

```bash
moltbot agent --message "Hello" --model azure-openai/your-deployment-name
```

### Use with Telegram

Configure your agent to use Azure OpenAI by default:

```bash
moltbot config set defaultModel azure-openai/your-deployment-name
```

Then send messages through your Telegram bot as usual.

## Deployment Name Mapping

Azure OpenAI uses deployment names rather than model names. Your deployment name is what you configured in Azure OpenAI Studio, which can be different from the underlying model:

| Azure Deployment Name | Underlying Model | Example Usage |
|-----------------------|------------------|---------------|
| gpt-4-deployment | gpt-4 | `azure-openai/gpt-4-deployment` |
| gpt-35-turbo | gpt-3.5-turbo | `azure-openai/gpt-35-turbo` |
| my-custom-gpt4 | gpt-4 | `azure-openai/my-custom-gpt4` |

**Important**: Always use your deployment name (as shown in Azure OpenAI Studio), not the underlying model name.

## Troubleshooting

### HTTP 404 "Resource not found" Error

This error typically means the deployment name or endpoint URL is incorrect.

**Solutions**:
1. Verify your deployment name matches exactly what's shown in Azure OpenAI Studio
2. Check that your endpoint URL is correct (no trailing slashes)
3. Ensure the API version is supported (use `2024-08-01-preview` or later)

```bash
# Verify configuration
echo "Endpoint: $AZURE_OPENAI_ENDPOINT"
echo "Deployment: $AZURE_OPENAI_DEPLOYMENT"
echo "API Version: $AZURE_OPENAI_API_VERSION"
```

### HTTP 401 "Unauthorized" Error

This means your API key is invalid or expired.

**Solutions**:
1. Regenerate your API key in the Azure Portal
2. Update the `AZURE_OPENAI_API_KEY` environment variable
3. Restart Moltbot gateway if running

### Model Not Showing in `moltbot models list`

**Solutions**:
1. Verify all required environment variables are set
2. Check that your API key has access to the deployment
3. Try running with verbose logging:
   ```bash
   DEBUG=moltbot:* moltbot models list
   ```

### Authentication Header Issues

Azure OpenAI uses `api-key` header instead of `Authorization: Bearer`. Moltbot handles this automatically, but if you manually configure `models.json`, ensure you include:

```json
{
  "headers": {
    "api-key": "${AZURE_OPENAI_API_KEY}"
  }
}
```

## API Version Compatibility

Azure OpenAI API versions follow a different release schedule than standard OpenAI. Moltbot defaults to `2024-08-01-preview` which includes:

- Chat completions
- Streaming responses
- Function calling
- Vision capabilities (for vision-enabled deployments)

For production use, consider using a stable API version once available. Check [Azure OpenAI API versions](https://learn.microsoft.com/en-us/azure/ai-services/openai/api-version-deprecation) for the latest stable version.

## Cost Considerations

Azure OpenAI pricing differs from standard OpenAI API pricing:

- Prices vary by region and deployment type
- Token-based billing similar to OpenAI
- Additional Azure infrastructure costs may apply

Update the `cost` values in your `models.json` to reflect your Azure pricing for accurate cost tracking.

## Security Best Practices

1. **API Key Rotation**: Regularly rotate your Azure OpenAI API keys
2. **Environment Variables**: Store API keys in environment variables, never commit them
3. **Network Security**: Use Azure Private Endpoints for production deployments
4. **Access Control**: Leverage Azure RBAC for team access management

## Differences from Standard OpenAI

| Feature | Standard OpenAI | Azure OpenAI |
|---------|-----------------|--------------|
| Endpoint | api.openai.com | {resource}.openai.azure.com |
| Authentication | Bearer token | api-key header |
| Model Names | Model IDs (e.g., gpt-4) | Deployment names |
| API Versions | Implicit latest | Explicit version required |
| Data Location | OpenAI infrastructure | Your Azure region |

## Related Documentation

- [Model Configuration](/configuration#models)
- [Provider Setup](/providers)
- [Azure OpenAI Documentation](https://learn.microsoft.com/en-us/azure/ai-services/openai/)
