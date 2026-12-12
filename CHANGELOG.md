# Changelog

All notable changes to `FlicLabs/protext` are documented in this file.

## [0.1.0] - 2026-12-12

### Added
- Official MCP Registry `server.json` (`2025-12-11` schema) with `io.github.FlicLabs/protext`, `<=100`-char description, PNG/SVG icons, and Streamable HTTP remote `https://protext.org/api/mcp`.
- Multi-client plugin manifests for Claude Code (`.claude-plugin/`), Cursor (`.cursor-plugin/`), OpenAI Codex (`.codex-plugin/`), and Open Agent Plugins 1.0.0 (`plugin.json`, `mcp.json`, `.mcp.json`).
- `glama.json` ownership manifest, `skills/protext/SKILL.md` documenting all 3 live verified tools, `assets/icon.png` + `assets/icon.svg`, and `SECURITY.md`.
- GitHub Actions CI (`validate.yml`) and Official MCP Registry OIDC publishing workflow (`publish-mcp-registry.yml`).
