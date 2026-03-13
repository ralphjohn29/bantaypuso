# MCP Server Configuration

This document describes the Model Context Protocol (MCP) servers used in this project for enhanced Claude Code capabilities.

## Google Cloud MCP Servers

These MCP servers provide direct integration with Google Cloud services for the Bantay Puso project.

### 1. gcloud MCP

General Google Cloud operations and management.

```json
{
  "gcloud": {
    "command": "npx",
    "args": [
      "-y",
      "@google-cloud/gcloud-mcp"
    ]
  }
}
```

**Capabilities:**
- Cloud Run deployments
- Cloud functions management
- IAM configurations
- Project management
- Service enablement

**Package:** [@google-cloud/gcloud-mcp](https://www.npmjs.com/package/@google-cloud/gcloud-mcp)

---

### 2. Observability MCP (Observer)

Cloud monitoring, logging, and observability features.

```json
{
  "observability": {
    "command": "npx",
    "args": [
      "-y",
      "@google-cloud/observability-mcp"
    ]
  }
}
```

**Capabilities:**
- Cloud Monitoring metrics
- Cloud Logging queries
- Error Reporting
- Trace analysis
- Alert policies

**Package:** [@google-cloud/observability-mcp](https://www.npmjs.com/package/@google-cloud/observability-mcp)

---

### 3. Storage MCP

Google Cloud Storage operations for file and data management.

```json
{
  "storage": {
    "command": "npx",
    "args": [
      "-y",
      "@google-cloud/storage-mcp"
    ]
  }
}
```

**Capabilities:**
- Bucket management
- File upload/download
- Signed URL generation
- Object metadata
- Access control

**Package:** [@google-cloud/storage-mcp](https://www.npmjs.com/package/@google-cloud/storage-mcp)

---

## Installation

### Prerequisites

1. Node.js 18+ installed
2. Google Cloud CLI authenticated:
   ```bash
   gcloud auth login
   gcloud config set project bantay-puso
   ```
3. Application Default Credentials (ADC) set up:
   ```bash
   gcloud auth application-default login
   ```

### Claude Code Configuration

Add these MCP servers to your Claude Code configuration at:
- **Windows:** `C:\Users\<username>\.claude.json`
- **macOS/Linux:** `~/.claude.json`

Add to the `mcpServers` section:

```json
{
  "mcpServers": {
    "gcloud": {
      "command": "npx",
      "args": ["-y", "@google-cloud/gcloud-mcp"]
    },
    "observability": {
      "command": "npx",
      "args": ["-y", "@google-cloud/observability-mcp"]
    },
    "storage": {
      "command": "npx",
      "args": ["-y", "@google-cloud/storage-mcp"]
    }
  }
}
```

---

## Usage Examples for Bantay Puso

### Deploy to Cloud Run
```
"Use gcloud to deploy the app to Cloud Run in asia-southeast1"
```

### Upload BP Monitor Images
```
"Use storage to upload the BP reading images to the bantay-puso-uploads bucket"
```

### Monitor Application Health
```
"Use observability to check for errors in the last 24 hours"
```

---

## Additional MCP Servers

Other useful MCP servers for this project:

| Server | Purpose | Package |
|--------|---------|---------|
| `context7` | Library documentation lookup | `@upstash/context7-mcp` |
| `playwright` | Browser automation & testing | `@playwright/mcp` |
| `sequential-thinking` | Complex reasoning tasks | `@modelcontextprotocol/server-sequential-thinking` |
| `web-reader` | Web content extraction | Z.AI MCP |

---

## Troubleshooting

### Authentication Errors

```bash
# Re-authenticate
gcloud auth login
gcloud auth application-default login

# Verify project
gcloud config list project
```

### NPX Cache Issues

```bash
# Clear npx cache
npx clear-npx-cache
# Or manually
rm -rf ~/.npm/_npx
```

### Permission Errors

Ensure your Google Cloud account has the necessary IAM roles:
- Cloud Run Admin
- Storage Admin
- Logging Viewer
- Monitoring Viewer

---

*Last updated: March 2026*
