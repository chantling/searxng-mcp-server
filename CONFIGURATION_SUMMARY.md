# CasaOS SearXNG MCP Server - Configuration Summary

This document provides a complete summary of the MCP server setup for connecting to your CasaOS SearXNG instance.

## Overview

You now have a complete MCP server setup that connects to your CasaOS SearXNG instance running at `casaos:7888` via Tailscale.

## Files Created

### 1. MCP Server Files
- **`searxng-mcp-server/package.json`** - Node.js package configuration
- **`searxng-mcp-server/index.js`** - Main MCP server implementation
- **`README.md`** - Complete setup and usage documentation

### 2. Configuration Files
- **`cline-mcp-config.json`** - Cline MCP server configuration
- **`opencode-mcp-config.json`** - OpenCode MCP server configuration

## Quick Setup

### For Cline Users

1. **Install dependencies:**
   ```bash
   npm install --prefix searxng-mcp-server
   ```

2. **Add to Cline config** (`%APPDATA%\Cline\config.json` on Windows or `~/.config/cline/config.json` on macOS/Linux):
   ```json
   {
     "mcpServers": {
       "searxng-casaos": {
         "command": "node",
         "args": [
           "d:/Programs/AI/!MCPServers!/searXNG/searxng-mcp-server/index.js"
         ],
         "cwd": "d:/Programs/AI/!MCPServers!/searXNG/searxng-mcp-server",
         "env": {
           "NODE_ENV": "production"
         },
         "description": "SearXNG search server for CasaOS instance",
         "version": "1.0.0"
       }
     }
   }
   ```

### For OpenCode Users

Use the configuration from `opencode-mcp-config.json` and add it to your OpenCode MCP configuration.

## Available Tools

### 1. `search` - Web Search
Search the web using your CasaOS SearXNG instance.

**Example usage:**
```json
{
  "query": "latest AI developments",
  "language": "en",
  "category": "general",
  "limit": 5
}
```

### 2. `get_engines` - Get Available Engines
Get information about available search engines.

### 3. `health_check` - Health Check
Check if the CasaOS SearXNG instance is accessible.

## Server Configuration

The MCP server connects to:
- **URL**: `http://casaos:7888`
- **Timeout**: 10 seconds (default), 60 seconds (max)
- **Format**: JSON responses with formatted output

## Testing

### Manual Test
```bash
cd searxng-mcp-server
node index.js
```

### Health Check
The server includes a health check tool that verifies connectivity to your CasaOS SearXNG instance.

## Troubleshooting

### Common Issues

1. **"CasaOS SearXNG instance is not accessible"**
   - Check Tailscale connection
   - Verify CasaOS SearXNG is running
   - Test with: `curl http://casaos:7888`

2. **Node.js errors**
   - Ensure Node.js 18+ is installed
   - Run `npm install --prefix searxng-mcp-server`

3. **MCP server not found**
   - Verify the path in your MCP configuration
   - Check that the server files exist

### Network Requirements

- **Tailscale**: Must be connected to the same network as CasaOS
- **Port 7888**: Must be accessible from your device
- **CasaOS**: SearXNG instance must be running

## Security

- All communication stays within your local network via Tailscale
- No external API keys or credentials required
- No internet access needed for the MCP server itself

## Next Steps

1. **Install dependencies** (already done)
2. **Configure your MCP client** (Cline or OpenCode)
3. **Test the connection** using the health_check tool
4. **Start using search capabilities** in your AI workflows

## Support

For additional help, refer to:
- **`README.md`** - Complete documentation
- **CasaOS SearXNG logs** - Check CasaOS web interface
- **Tailscale status** - Verify network connectivity

## File Locations

```
d:/Programs/AI/!MCPServers!/searXNG/
├── searxng-mcp-server/
│   ├── package.json          # Node.js dependencies
│   ├── index.js             # MCP server implementation
│   └── node_modules/        # Installed dependencies
├── cline-mcp-config.json    # Cline configuration
├── opencode-mcp-config.json # OpenCode configuration
├── README.md               # Setup documentation
└── CONFIGURATION_SUMMARY.md # This file
```

Your MCP server is now ready to provide search capabilities through your CasaOS SearXNG instance!