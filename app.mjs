import {getStore} from '@netlify/blobs'
import {readFileSync} from 'node:fs'
import {timingSafeEqual,createHash} from 'node:crypto'
import {biblia} from '../../privado/fuentes.mjs'
const leer=n=>readFileSync('privado/'+n,'utf8')
const inicial=JSON.parse(leer('inicial.json'))
const respaldo=['Ministerio juvenil Dunamis, sábados a las 6:00 p. m.','Clases de voleibol, martes y jueves a las 7:00 p. m.','Servicio de agradecimiento y testimonios, miércoles a las 7:00 p. m.'].map(texto=>({texto,fuente:'Web de la iglesia · Copia inicial',url:'https://sdaetachurch.com/'}))
const dir={'Content-Type':'text/plain; charset=utf-8','Cache-Control':'private, no-store','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
const responder=(cuerpo,estado=200,headers={})=>new Response(cuerpo,{status:estado,headers:{...dir,...headers}})
const hash=x=>createHash('sha256').update(x).digest()
export async function atender(req,abrir,env){
 const u=new URL(req.url),ruta=u.pathname.replace(/\/$/,'')||'/'
 if(ruta==='/lectura'){
  if(req.method!=='GET')return responder('',405)
  const d=await biblia(u.searchParams.get('ref'),env.YVP_APP_KEY).catch(()=>null)
  return d?responder(JSON.stringify(d),200,{'Content-Type':'application/json'}):responder('',503)
 }
 const privado=ruta==='/panel'||ruta==='/panel/guardar'
 if(!privado&&!['/','/index.html'].includes(ruta))return responder('',404)
 if(privado){
  const clave=env.ETA_ADMIN_SECRET
  if(!clave||clave.length<24||env.ETA_ORIGIN!==u.origin)return responder('Panel desactivado.',403)
  const valor='Basic '+Buffer.from('admin:'+clave).toString('base64')
  if(!timingSafeEqual(hash(req.headers.get('authorization')||''),hash(valor)))return responder('Acceso privado.',401,{'WWW-Authenticate':'Basic realm="Panel privado", charset="UTF-8"'})
 }
 const db=abrir()
 if(ruta==='/panel/guardar'){
  if(req.method!=='POST'||req.headers.get('origin')!==u.origin||req.headers.get('x-panel')!=='publicar'||req.headers.get('content-type')!=='application/json')return responder('',403)
  const raw=await req.text()
  if(Buffer.byteLength(raw)>3600000)return responder('',413)
  let d
  try{d=JSON.parse(raw,(k,v)=>{if(['__proto__','prototype','constructor','adminPin'].includes(k))throw Error();return v})}catch{return responder('',400)}
  if(!d?.identity?.appName||!d.hero||!Array.isArray(d.tabs)||!Array.isArray(d.announcements)||!Array.isArray(d.extraConnect)||typeof d.revision!=='string')return responder('',400)
  const tag=d.revision
  delete d.revision;delete d.noticias;delete d.estado
  const result=await db.setJSON('config',d,tag?{onlyIfMatch:tag}:{onlyIfNew:true})
  return responder('',result.modified?200:409)
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return responder('',405)
 const [registro,web,fb]=await Promise.all(['config','web','facebook'].map(k=>db.getWithMetadata(k,{type:'json',consistency:'strong'})))
 const d={...(registro?.data||inicial)}
 const hora=x=>x?new Date(x.data.fecha).toLocaleString('es-US',{timeZone:'America/Los_Angeles'}):'sin sincronizar'
 if(privado){
  d.revision=registro?.etag||''
  d.estado='Última lectura correcta (San Diego) · Web '+hora(web)+' · Facebook '+hora(fb)
 }else{
  const vistas=new Set(d.announcements.map(t=>t.toLowerCase().trim()))
  d.noticias=[...(web?.data.lista||respaldo),...(env.FB_PAGE_TOKEN&&env.FB_PAGE_ID?fb?.data.lista||[]:[])].filter(x=>{
   const k=x.texto.toLowerCase().trim()
   if(vistas.has(k))return false
   vistas.add(k);return true
  })
 }
 const html=leer(privado?'panel.html':'iglesia.html').replace('@@DATOS@@',()=>JSON.stringify(d).replaceAll('<','\\u003c'))
 return responder(html,200,{'Content-Type':'text/html; charset=utf-8'})
}
export default async function(req){
 try{return await atender(req,()=>getStore('eta-v1'),process.env)}
 catch{return responder('No se pudo cargar la aplicación. Inténtalo de nuevo.',503)}
}
export const config={path:['/','/index.html','/panel','/panel/','/panel/guardar','/lectura']}
