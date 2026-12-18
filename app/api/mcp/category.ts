// Do not retain arbitrary clientInfo, user agents, hostnames, or request IDs.
const recognized = new Set([
  'kitscout-free-test','faceabotprobe','go-http-client','prongbot','mcp-index','python-sdk',
  'agent2tool-verify','bapc-paron-probe','agentvalcon-collector','eukollab-run','boternity-mcp-index',
  'brickbluebot','grid-station','lb-a2cn','toolhub-crawler','fansachat-catalog-check',
  'agentvalcon-pearl-scout','node','undici','python-httpx','curl','mcp-inspector',
  'claude','chatgpt','codex','cursor','antigravity-gemini','windsurf','grok','bot',
  'scanner','sdk','unknown','other'
]);
const checks=/(?:bot|crawl|spider|scanner|collector|catalog|free[-_ ]?test|verify|verification|probe|health[-_ ]?check|index|monitor|checkup|mcpbeat|sentineloracle|agentparrotpeek|agentvalcon|kit[-_ ]?scout|uptime)/i;
export function coarseClient(raw:unknown,userAgent:unknown):string {
  const explicit=typeof raw==='string'?raw.slice(0,120).trim().toLowerCase():'';
  const ua=typeof userAgent==='string'?userAgent.slice(0,220).trim().toLowerCase():'';
  const first=(ua.split(/[\s/;(]/)[0]||'');
  const both=explicit+' '+ua;
  if (/(?:^|\s)rsio-(?:observatory|mcp-sync|probe)(?:[\s/]|$)/.test(both))return 'rsio-probe';
  if (both.includes('inspector'))return 'mcp-inspector';
  if (checks.test(both))return [explicit,first].find(s=>recognized.has(s)&&checks.test(s)) || 'scanner';
  if(explicit!=='unknown'&&recognized.has(explicit))return explicit;
  if(recognized.has(first))return first;
  for(const [hint,family] of [
    [/claude/,'claude'],[/codex/,'codex'],[/chatgpt|openai/,'chatgpt'],[/cursor/,'cursor'],
    [/antigravity|gemini/,'antigravity-gemini'],[/windsurf|codeium/,'windsurf'],[/grok|xai/,'grok'],
    [/python|httpx/,'python-sdk'],[/node|undici/,'node'],[/go-http/,'go-http-client'],[/curl/,'curl'],[/sdk/,'sdk']
  ] as Array<[RegExp,string]>) if(hint.test(both))return family;
  return (ua||explicit&&explicit!=='unknown')?'other':'unknown';
}
