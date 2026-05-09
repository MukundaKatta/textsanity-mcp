# textsanity-mcp

[![npm](https://img.shields.io/npm/v/@mukundakatta/textsanity-mcp.svg)](https://www.npmjs.com/package/@mukundakatta/textsanity-mcp)
[![mcp](https://img.shields.io/badge/protocol-MCP-blue.svg)](https://modelcontextprotocol.io)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

An [MCP](https://modelcontextprotocol.io) server that gives AI assistants
the ability to clean up messy unicode, whitespace, zero-width characters,
and smart punctuation before feeding text to a downstream model.

Works with Claude Desktop, Cursor, Cline, Windsurf, Zed, and any other MCP
client.

## Operations

- **NFKC** unicode normalization (`ﬁ` → `fi`, full-width digits → ASCII).
- **Strip zero-width** code points (ZWSP, ZWJ, ZWNJ, BOM, RTL/LTR marks).
- **Strip control chars** (C0/C1) except `\n` and `\t`.
- **Collapse whitespace** runs to single spaces.
- **Trim** leading/trailing whitespace.
- **ASCII punctuation**: `“”‘’–—…` → `""''-/-...`.
- **Strip emoji** (optional).
- **ASCII-only** mode (optional, applied after smart-punctuation conversion).

## Tools exposed

### `sanitize`

Clean a string with the chosen pipeline.

```json
{
  "text": "  Hello​   World  —  with  ﬁ  and  smart “quotes” ",
  "ascii_punctuation": true
}
```

→

```json
{ "clean": "Hello World - with fi and smart \"quotes\"" }
```

## Configure your MCP client

Claude Desktop's `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "textsanity": {
      "command": "npx",
      "args": ["-y", "@mukundakatta/textsanity-mcp"]
    }
  }
}
```

## License

MIT.
