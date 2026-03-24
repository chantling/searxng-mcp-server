import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Configuration for CasaOS SearXNG instance
const SEARXNG_CONFIG = {
  baseUrl: 'http://casaos:7888',
  defaultTimeout: 20000, // 10 seconds
  maxTimeout: 60000,     // 60 seconds
};

/**
 * SearXNG MCP Server for CasaOS
 * Provides search capabilities through the locally hosted SearXNG instance
 */
const server = new Server({
  name: 'searxng-casaos-mcp',
  version: '1.0.0',
  description: 'MCP server for CasaOS SearXNG search instance',
}, {
  capabilities: {
    tools: {},
  },
});

/**
 * List available tools
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'search',
        description: 'Search the web using CasaOS SearXNG instance',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'The search query to use',
              minLength: 1,
            },
            format: {
              type: 'string',
              description: 'Output format for search results',
              default: 'json',
              enum: ['json', 'csv', 'rss'],
            },
            language: {
              type: 'string',
              description: 'Language code for search results (e.g., en, es, fr)',
              default: 'en',
              pattern: '^[a-z]{2}$',
            },
            category: {
              type: 'string',
              description: 'Search category (general, images, videos, etc.)',
              enum: ['general', 'images', 'videos', 'news', 'it', 'science', 'files'],
            },
            time_range: {
              type: 'string',
              description: 'Time range for search results',
              enum: ['day', 'week', 'month', 'year'],
            },
            safesearch: {
              type: 'string',
              description: 'Safe search level (0=off, 1=moderate, 2=strict)',
              default: '0',
              enum: ['0', '1', '2'],
            },
            limit: {
              type: 'integer',
              description: 'Maximum number of results to return',
              minimum: 1,
              maximum: 100,
              default: 10,
            },
          },
          required: ['query'],
          additionalProperties: false,
        },
      },
      {
        name: 'get_engines',
        description: 'Get information about available search engines',
        inputSchema: {
          type: 'object',
          properties: {
            format: {
              type: 'string',
              description: 'Output format',
              default: 'json',
              enum: ['json'],
            },
          },
          additionalProperties: false,
        },
      },
      {
        name: 'health_check',
        description: 'Check if the CasaOS SearXNG instance is accessible',
        inputSchema: {
          type: 'object',
          properties: {},
          additionalProperties: false,
        },
      },
    ],
  };
});

/**
 * Handle tool calls
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'search':
        return await handleSearch(args);
      
      case 'get_engines':
        return await getEngines(args);
      
      case 'health_check':
        return await healthCheck();
      
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error executing ${name}: ${error.message}`,
        },
      ],
    };
  }
});

/**
 * Handle search requests
 */
async function handleSearch(args) {
  const {
    query,
    format = 'json',
    language = 'en',
    category,
    time_range,
    safesearch = '0',
    limit = 10,
  } = args;

  // Build query parameters
  const params = new URLSearchParams({
    q: query,
    format,
    language,
    safesearch,
  });

  if (category) params.append('categories', category);
  if (time_range) params.append('time_range', time_range);

  const searchUrl = `${SEARXNG_CONFIG.baseUrl}/search?${params}`;

  try {
    const response = await fetch(searchUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'SearXNG-MCP-Server/1.0.0',
      },
      timeout: SEARXNG_CONFIG.defaultTimeout,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // Process results based on format
    let resultText = '';
    
    if (format === 'json') {
      // Format JSON results for better readability
      const formattedResults = {
        query: query,
        total_results: data.results?.length || 0,
        results: (data.results || []).slice(0, limit).map(result => ({
          title: result.title,
          url: result.url,
          content: result.content?.substring(0, 200) + '...',
          engine: result.engine,
          category: result.category,
        })),
        suggestions: data.suggestions || [],
        answers: data.answers || [],
      };
      
      resultText = JSON.stringify(formattedResults, null, 2);
    } else {
      resultText = JSON.stringify(data, null, 2);
    }

    return {
      content: [
        {
          type: 'text',
          text: resultText,
        },
      ],
    };
  } catch (error) {
    throw new Error(`Search failed: ${error.message}`);
  }
}

/**
 * Get available search engines
 */
async function getEngines(args) {
  const { format = 'json' } = args;
  
  try {
    const response = await fetch(`${SEARXNG_CONFIG.baseUrl}/engines`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'SearXNG-MCP-Server/1.0.0',
      },
      timeout: SEARXNG_CONFIG.defaultTimeout,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    const resultText = JSON.stringify({
      available_engines: data.engines || [],
      total_engines: data.engines?.length || 0,
      categories: data.categories || [],
    }, null, 2);

    return {
      content: [
        {
          type: 'text',
          text: resultText,
        },
      ],
    };
  } catch (error) {
    throw new Error(`Failed to get engines: ${error.message}`);
  }
}

/**
 * Health check for SearXNG instance
 */
async function healthCheck() {
  try {
    const response = await fetch(`${SEARXNG_CONFIG.baseUrl}/`, {
      method: 'GET',
      headers: {
        'Accept': 'text/html',
        'User-Agent': 'SearXNG-MCP-Server/1.0.0',
      },
      timeout: 5000,
    });

    if (response.ok) {
      return {
        content: [
          {
            type: 'text',
            text: `✅ CasaOS SearXNG instance is accessible at ${SEARXNG_CONFIG.baseUrl}\nStatus: ${response.status} ${response.statusText}\nResponse time: ~${Date.now()}ms`,
          },
        ],
      };
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `❌ CasaOS SearXNG instance is not accessible at ${SEARXNG_CONFIG.baseUrl}\nError: ${error.message}`,
        },
      ],
    };
  }
}

/**
 * Start the MCP server
 */
async function main() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('🚀 CasaOS SearXNG MCP server running on stdio');
    console.error(`📡 Connected to SearXNG at: ${SEARXNG_CONFIG.baseUrl}`);
  } catch (error) {
    console.error('❌ Failed to start MCP server:', error);
    process.exit(1);
  }
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

main().catch(console.error);