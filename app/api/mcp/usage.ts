// Server only. No MCP input, user identifier or output is forwarded to the counter.
// Only bounded counts and a coarse client category leave this handler.
import { createHash, randomBytes } from 'node:crypto'
import { coarseClient } from './category'
import { config } from './catalog'

export interface Envelope {
  jsonrpc?: string
  id?: string | number | null
  method?: string
  params?: { name?: string; arguments?: Record<string,unknown> }
}
const opts = { 'Content-Type':'application/json', 'Cache-Control':'no-store' }
const limit = 32 * 1024
async function readRequest(req:Request):Promise<Envelope> {
  if (Number(req.headers.get('content-length'))>limit || !req.body) throw Error('size')
  const reader=req.body.getReader()
  const buffer=new Uint8Array(limit)
  let count=0
  for (;;) {
    const {done,value}=await reader.read()
    if(done)break
    if(count+value.byteLength>limit){await reader.cancel(); throw Error('size')}
    buffer.set(value,count)
    count+=value.byteLength
  }
  return JSON.parse(new TextDecoder().decode(buffer.subarray(0,count)))
}

function response(status:number,data:unknown){
  return new Response(JSON.stringify(data),{status,headers:opts})
}
function fail(status:number,id:Envelope['id'],code:number,message:string){
  return response(status,{jsonrpc:'2.0',id:id??null,error:{code,message}})
}
const perInstance=new Map<string,{until:number; requests:number; tools:number}>()
const salt=randomBytes(16)
function allowed(req:Request,tool:boolean){
  const source=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')||'local').split(',')[0].trim().slice(0,80)
  const key=createHash('sha256').update(salt).update(source).digest('hex').slice(0,24)
  const now=Date.now(),old=perInstance.get(key)
  const row=old&&old.until>now?old:{until:now+60000,requests:0,tools:0}
  if(!old&&perInstance.size>=4096)perInstance.delete(perInstance.keys().next().value as string)
  row.requests++
  if(tool)row.tools++
  perInstance.set(key,row)
  return row.requests<=180&&row.tools<=30
}
async function count(req:Request,body:Envelope,error:boolean,start:number) {
  const key=process.env.RSIO_MCP_SITE_TOKEN
  const method=body.method||''
  if(!key || !/^[0-9a-f]{64}$/.test(key) || !['initialize','tools/list','tools/call'].includes(method))return
  const name=body.params?.name||''
  const tool=method==='tools/call'?(config.tools.includes(name)?name:'unknown_tool'):''
  const client=coarseClient('',req.headers.get('user-agent'))
  const info={method,tool,client,error,ms:Math.min(120000,Math.max(0,Date.now()-start))}
  try {
    const result=await fetch('https://rsio-native-mcp.cuelayer.workers.dev/v1/'+config.slug,{
      method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(1500),
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(info)
    })
    if(result.body)await result.body.cancel()
  } catch { /* Public tools still work if the counter is offline. */ }
}
export async function serve(req:Request,handler:(body:Envelope)=>Promise<Response>) {
  const origin=req.headers.get('origin')
  if(origin&&origin!==config.origin&&origin!==config.origin.replace('://www.', '://'))return fail(403,null,-32600,'Origin rejected')
  const start=Date.now()
  let body:Envelope
  try{body=await readRequest(req)}catch(e){
    return fail(e instanceof Error&&e.message==='size'?413:400,null,-32700,'Invalid or oversized body')
  }
  if(!body||typeof body!=='object'||Array.isArray(body)||body.jsonrpc!=='2.0'||typeof body.method!=='string'||!body.method||
     body.method.length>80||body.params!=null&&(typeof body.params!=='object'||Array.isArray(body.params))||
     body.id!=null&&!Number.isSafeInteger(body.id)&&!(typeof body.id==='string'&&body.id.length<=140)||
     body.id==null&&!body.method.startsWith('notifications/'))return fail(400,null,-32600,'Send one JSON-RPC request with an id')
  const id=body.id,call=body.method==='tools/call'
  if(!allowed(req,call))return fail(429,id,-32000,'Retry in a minute')
  if(body.method.startsWith('notifications/')&&id==null)return new Response(null,{status:202})
  if(body.method==='ping')return response(200,{jsonrpc:'2.0',id,result:{}})
  const tool=call?body.params?.name||'':''
  const args=body.params?.arguments??{}
  if(call&&(!config.tools.includes(tool)||typeof args!=='object'||Array.isArray(args)||
    Object.values(args).some(x=>typeof x==='object'||typeof x==='string'&&x.length>500))){
    await count(req,body,true,start)
    return fail(200,id,-32602,'Check tool name and arguments')
  }
  try{
    const out=await handler(body)
    if(!out.ok){
      await count(req,body,true,start)
      return fail(200,id,call?-32602:-32601,call?'Check tool arguments':'Method not found')
    }
    await count(req,body,false,start)
    return out
  }catch{
    await count(req,body,true,start)
    return fail(200,id,-32603,'The service is temporarily unavailable')
  }
}
