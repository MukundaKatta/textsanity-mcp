#!/usr/bin/env node
/**
 * textsanity MCP server. One tool: `sanitize`.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { sanitize, type Options } from './sanitizer.js';

const VERSION = '0.1.0';

const server = new Server(
  { name: 'textsanity', version: VERSION },
  { capabilities: { tools: {} } },
);

const TOOLS = [
  {
    name: 'sanitize',
    description:
      'Clean up unicode/whitespace in a string before sending it onward. Defaults: NFKC normalize, strip zero-width, strip control chars (except \\n/\\t), collapse whitespace, trim. Optional: smart-punctuation conversion, emoji strip, ASCII-only.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Text to clean.' },
        nfkc: { type: 'boolean', default: true },
        strip_zero_width: { type: 'boolean', default: true },
        strip_control: { type: 'boolean', default: true },
        collapse_whitespace: { type: 'boolean', default: true },
        trim: { type: 'boolean', default: true },
        ascii_punctuation: { type: 'boolean', default: false },
        strip_emoji: { type: 'boolean', default: false },
        ascii_only: { type: 'boolean', default: false },
      },
      required: ['text'],
    },
  },
] as const;

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

interface SanitizeArgs {
  text: string;
  nfkc?: boolean;
  strip_zero_width?: boolean;
  strip_control?: boolean;
  collapse_whitespace?: boolean;
  trim?: boolean;
  ascii_punctuation?: boolean;
  strip_emoji?: boolean;
  ascii_only?: boolean;
}

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name !== 'sanitize') return errorResult('unknown tool: ' + name);
    const a = args as unknown as SanitizeArgs;
    const opts: Partial<Options> = {
      nfkc: a.nfkc,
      stripZeroWidth: a.strip_zero_width,
      stripControl: a.strip_control,
      collapseWhitespace: a.collapse_whitespace,
      trim: a.trim,
      asciiPunctuation: a.ascii_punctuation,
      stripEmoji: a.strip_emoji,
      asciiOnly: a.ascii_only,
    };
    return jsonResult({ clean: sanitize(a.text, opts) });
  } catch (err) {
    return errorResult('internal error: ' + (err as Error).message);
  }
});

function jsonResult(value: unknown) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
}
function errorResult(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

const transport = new StdioServerTransport();
await server.connect(transport);
process.stderr.write(`textsanity MCP server v${VERSION} ready on stdio\n`);
