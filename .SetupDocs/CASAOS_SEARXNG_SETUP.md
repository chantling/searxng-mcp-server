# CasaOS SearXNG Setup Guide

This guide shows you how to set up SearXNG on your CasaOS server for use with Cline.

## Prerequisites

- CasaOS server running
- Docker installed (comes with CasaOS)
- Access to CasaOS web interface
- Basic command line knowledge

## Method 1: Using CasaOS Web Interface (Recommended)

### Step 1: Create Directory Structure

1. Open your CasaOS terminal (via web interface or SSH)
2. Create directories for SearXNG:
   ```bash
   mkdir -p ~/searxng/config
   mkdir -p ~/searxng/data
   cd ~/searxng
   ```

### Step 2: Create Configuration File

Create a basic `settings.yml` file:
```bash
cat > config/settings.yml << 'EOF'
# General settings
general:
  debug: false
  instance_name: "My CasaOS SearXNG"
  contact_url: false

# Server settings
server:
  port: 8080
  bind_address: "0.0.0.0"
  secret_key: "CHANGE_ME_TO_RANDOM_STRING"
  method: "GET"
  base_url: false
  image_proxy: true
  http_protocol_version: "1.1"

# Search settings
search:
  safe_search: 0
  autocomplete: ""
  default_lang: "en"
  ban_time_on_fail: 5
  max_ban_time_on_fail: 120
  formats:
    - html
    - json
    - csv
    - rss

# UI settings
ui:
  themes_path: ""
  default_theme: simple
  theme_args:
    oscar_style: logotype-v1

# Enable formats for API access
outgoing:
  request_timeout: 10.0
  pool_connections: 100
  pool_maxsize: 10
  max_request_timeout: 60.0
EOF
```

**Important**: Replace `CHANGE_ME_TO_RANDOM_STRING` with a random string:
```bash
# Generate a random secret key
openssl rand -hex 32
# Copy the output and replace CHANGE_ME_TO_RANDOM_STRING with it
```

### Step 3: Create Docker Compose File

Copy the `searxng-casaos-docker-compose.yml` file to your CasaOS directory:
```bash
# If you downloaded the file, copy it to your searxng directory
cp /path/to/searxng-casaos-docker-compose.yml ~/searxng/docker-compose.yml
```

Or create it manually:
```bash
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  searxng:
    image: docker.io/searxng/searxng:latest
    container_name: searxng
    restart: unless-stopped
    ports:
      - "8888:8080"
    volumes:
      - ./config:/etc/searxng
      - ./data:/var/cache/searxng
    environment:
      - SEARXNG_SECRET_KEY=CHANGE_ME_TO_RANDOM_STRING
      - SEARXNG_DEBUG=false
      - SEARXNG_IMAGE_PROXY=true
      - SEARXNG_REQUEST_TIMEOUT=10.0
      - SEARXNG_MAX_REQUEST_TIMEOUT=60.0
    networks:
      - searxng-network

networks:
  searxng-network:
    driver: bridge
EOF
```

### Step 4: Deploy via CasaOS

1. In CasaOS web interface, go to **Apps** → **Docker Compose**
2. Click **Add Application**
3. Upload your `docker-compose.yml` file
4. **Manual App Install Configuration**:
   
   **WebUI**: `http://[your-casaos-ip]:8888`
   - This is the web interface URL for SearXNG
   
   **Ports**: 
   - **Host**: `8888` (this is correct)
   - **Container**: `8080` (this is correct) 
   - **Protocol**: `TCP`
   
   **Note**: The docker-compose maps port 8888 on your CasaOS host to port 8080 inside the container. This is the standard setup and is correct.
   
5. Click **Deploy**

### Step 5: Verify Installation

1. Wait a few minutes for the container to start
2. Test the web interface:
   ```bash
   curl http://localhost:8888
   ```
3. Test the JSON API:
   ```bash
   curl "http://localhost:8888/search?q=test&format=json"
   ```

## Method 2: Using CasaOS App Store

### Step 1: Install via App Store

1. In CasaOS web interface, go to **App Store**
2. Search for "SearXNG" or "Docker Compose"
3. If available, install the SearXNG app
4. Configure the app with your settings

### Step 2: Manual Configuration

If the app store version doesn't include the JSON API configuration:

1. Access the container via CasaOS terminal
2. Edit the configuration file:
   ```bash
   # Find your container name
   docker ps
   
   # Access the container
   docker exec -it [container_name] /bin/sh
   
   # Edit settings (if mounted correctly, this should work)
   vi /etc/searxng/settings.yml
   ```

## Method 3: Command Line Only

If you prefer command line:

```bash
# Navigate to your directory
cd ~/searxng

# Start the container
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

## Configuration for CasaOS

### Port Configuration

- **Default**: Port 8888 on your CasaOS server
- **Custom Port**: If port 8888 is in use, use port 7888 (or another available port)
- **Access URL**: `http://[your-casaos-ip]:[port]` (e.g., `http://[your-casaos-ip]:7888`)
- **API URL**: `http://[your-casaos-ip]:[port]/search` (e.g., `http://[your-casaos-ip]:7888/search`)

### CasaOS Manual App Install Details

When CasaOS asks for port configuration during the "Manual App Install" process:

**WebUI Field**: 
- Enter: `http://[your-casaos-ip]:7888` (or your chosen port)
- This is SearXNG's web interface where you can search via browser

**Ports Section**:
- **Host Port**: `7888` (or your chosen port - this is the port on your CasaOS server)
- **Container Port**: `8080` (this is correct - this is the port inside the Docker container)
- **Protocol**: `TCP`

**Explanation**: The docker-compose file maps your chosen host port (7888) to port 8080 inside the container. This is standard Docker networking and is correct.

**Does SearXNG have a WebUI?**
Yes! SearXNG has a full web interface where you can:
- Perform searches via web browser
- Configure search preferences
- View search results with thumbnails and descriptions
- Access the API endpoints

The WebUI URL (`http://[your-casaos-ip]:7888`) is what you'll use to access SearXNG via browser and what Cline will use for API calls.

**Important**: If you changed the port in CasaOS, you MUST also update the docker-compose.yml file to match. The docker-compose file should have:
```yaml
ports:
  - "7888:8080"
```

### Firewall Settings

Ensure port 8888 is open in your CasaOS firewall:
1. Go to CasaOS **Settings** → **Firewall**
2. Add port 8888 (TCP)
3. Save changes

### Reverse Proxy (Optional)

For HTTPS access, set up a reverse proxy in CasaOS:
1. Install Nginx or Traefik app
2. Configure reverse proxy to `http://localhost:8888`
3. Set up SSL certificate

## Integration with Cline

### Option 1: Direct API (Simplest)

Configure Cline to use your CasaOS SearXNG:
```json
{
  "search": {
    "endpoint": "http://[your-casaos-ip]:7888",
    "format": "json",
    "defaultParams": {
      "language": "en",
      "safesearch": "0"
    }
  }
}
```

### Option 2: MCP Server (Recommended)

Create an MCP server that points to your CasaOS instance:

1. **Create MCP Server Directory**:
   ```bash
   mkdir -p ~/mcp-servers/searxng-casaos
   cd ~/mcp-servers/searxng-casaos
   ```

2. **Create `package.json`**:
   ```json
   {
     "name": "searxng-casaos-mcp",
     "version": "1.0.0",
     "description": "SearXNG MCP server for CasaOS",
     "type": "module",
     "main": "index.js",
     "scripts": {
       "start": "node index.js"
     },
     "dependencies": {
       "@modelcontextprotocol/sdk": "^1.0.0"
     }
   }
   ```

3. **Create `index.js`**:
   ```javascript
   import { Server } from '@modelcontextprotocol/sdk/server/index.js';
   import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
   import {
     CallToolRequestSchema,
     ListToolsRequestSchema,
   } from '@modelcontextprotocol/sdk/types.js';

   // Replace with your CasaOS server IP
   const SEARXNG_URL = 'http://[your-casaos-ip]:8888';
   
   const server = new Server({
     name: 'searxng-casaos-mcp',
     version: '1.0.0',
   }, {
     capabilities: {
       tools: {},
     },
   });

   server.setRequestHandler(ListToolsRequestSchema, async () => {
     return {
       tools: [
         {
           name: 'search',
           description: 'Search the web using CasaOS SearXNG',
           inputSchema: {
             type: 'object',
             properties: {
               query: {
                 type: 'string',
                 description: 'Search query',
               },
               format: {
                 type: 'string',
                 description: 'Output format (json, csv, rss)',
                 default: 'json',
                 enum: ['json', 'csv', 'rss'],
               },
               category: {
                 type: 'string',
                 description: 'Search category (general, images, videos, etc.)',
               },
               language: {
                 type: 'string',
                 description: 'Language code (en, es, fr, etc.)',
                 default: 'en',
               },
               time_range: {
                 type: 'string',
                 description: 'Time range (day, month, year)',
                 enum: ['day', 'month', 'year'],
               },
             },
             required: ['query'],
           },
         },
       ],
     };
   });

   server.setRequestHandler(CallToolRequestSchema, async (request) => {
     const { name, arguments: args } = request.params;

     if (name === 'search') {
       const { query, format = 'json', category, language = 'en', time_range } = args;
       
       const params = new URLSearchParams({
         q: query,
         format,
         language,
       });
       
       if (category) params.append('categories', category);
       if (time_range) params.append('time_range', time_range);

       try {
         const response = await fetch(`${SEARXNG_URL}/search?${params}`);
         
         if (!response.ok) {
           throw new Error(`HTTP error! status: ${response.status}`);
         }
         
         const data = await response.json();

         return {
           content: [
             {
               type: 'text',
               text: JSON.stringify(data, null, 2),
             },
           ],
         };
       } catch (error) {
         return {
           content: [
             {
               type: 'text',
               text: `Error searching CasaOS SearXNG: ${error.message}`,
             },
           ],
         };
       }
     }

     throw new Error(`Unknown tool: ${name}`);
   });

   async function main() {
     const transport = new StdioServerTransport();
     await server.connect(transport);
     console.error('CasaOS SearXNG MCP server running on stdio');
   }

   main().catch(console.error);
   ```

4. **Install and Configure**:
   ```bash
   npm install
   
   # Configure Cline
   # Edit ~/.config/cline/config.json
   {
     "mcpServers": {
       "searxng": {
         "command": "node",
         "args": ["/path/to/mcp-servers/searxng-casaos/index.js"]
       }
     }
   }
   ```

## Testing Your CasaOS SearXNG

### Basic Tests

```bash
# Test web interface
curl http://[your-casaos-ip]:8888

# Test JSON API
curl "http://[your-casaos-ip]:8888/search?q=hello+world&format=json"

# Test with parameters
curl "http://[your-casaos-ip]:8888/search?q=python&category=it&format=json&language=en"
```

### Test in Cline

Once configured, test in Cline:
```
Search for "latest Python release"
```

## CasaOS-Specific Tips

### Monitoring

1. **CasaOS Dashboard**: Monitor resource usage
2. **Container Logs**: View via CasaOS web interface
3. **System Resources**: Ensure adequate RAM and CPU

### Backup

```bash
# Backup configuration and data
tar -czf casaos-searxng-backup-$(date +%Y%m%d).tar.gz ~/searxng/config ~/searxng/data

# Restore
tar -xzf casaos-searxng-backup-YYYYMMDD.tar.gz
```

### Updates

```bash
# Update SearXNG
cd ~/searxng
docker-compose pull
docker-compose up -d
```

### Troubleshooting

**Problem**: Container won't start
- **Solution**: Check CasaOS logs, verify configuration syntax

**Problem**: Port conflict
- **Solution**: Change port in docker-compose.yml (e.g., "8889:8080")

**Problem**: Slow searches
- **Solution**: Check CasaOS resource usage, reduce enabled engines

**Problem**: Can't access from other devices
- **Solution**: Check CasaOS firewall, ensure port 8888 is open

## Security Considerations

1. **Change Default Secret Key**: Always generate a new one
2. **Firewall**: Only open port 8888 if needed externally
3. **Updates**: Regularly update the Docker image
4. **Monitoring**: Watch CasaOS logs for suspicious activity

## CasaOS Advantages

✅ **Easy Management**: Web interface for monitoring
✅ **Resource Monitoring**: Built-in resource tracking
✅ **Backup Integration**: Easy backup via CasaOS
✅ **Network Management**: Built-in firewall and networking
✅ **App Ecosystem**: Easy to add complementary apps

## Quick Reference

### Essential Commands

```bash
# Start/Stop/Restart
docker-compose up -d
docker-compose down
docker-compose restart

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Update
docker-compose pull && docker-compose up -d
```

### URLs

- **Web Interface**: `http://[your-casaos-ip]:8888`
- **JSON API**: `http://[your-casaos-ip]:8888/search`
- **CasaOS Dashboard**: `http://[your-casaos-ip]:[casaos-port]`

You now have a fully functional SearXNG instance running on your CasaOS server, ready to integrate with Cline!