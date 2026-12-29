/* KWComment: Genera la demo estática a partir del HTML y JSON públicos de una versión estable. */
import fs from "node:fs";
export function buildDemo(source, example){
  const data=JSON.parse(example);
  if(data.format!=="kathware-workspace"||!Array.isArray(data.records)||!Array.isArray(data.definitions?.records)||!data.records.length)throw Error("Ejemplo incompatible");
  const version=source.match(/const WORKSPACE_VERSION="([^"]+)"/)?.[1];
  if(!version)throw Error("No se detectó la versión estable");
  let h=source;
  function replaceOnce(old,next){
    if(h.split(old).length!==2)throw Error("Ancla no única: "+old.slice(0,100));
    h=h.replace(old,()=>next);
  }
  /* KWComment: Aislamos los nombres persistentes para no cargar registros de otras aplicaciones del mismo origen. */
  for(const key of ["kathwareWorkspaceBetaDB","mis-tareas-last-backup-at","kathware-workspace-ui-v1","kathware.workspace.draft.v1.","kathware-workspace-device-vault","kathware-workspace-draft-files","wsDropboxPendingAuth","wsDropboxOAuth"]){
    if(!h.includes(key))throw Error("Almacén no encontrado: "+key);
    h=h.split(key).join("kw-demo-"+key);
  }
  /* KWComment: No se permiten conexiones a servicios ni envíos de formularios reales en la demo. */
  replaceOnce("<head>",`<head>
<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'; frame-src 'none'; img-src 'self' data: blob:; media-src 'self' data: blob:">
<style>/* KWComment: Los controles de servicios privados no aparecen en la demo. */ #wsConnectionsSettings,#wsDropboxSettings,#wsDropboxAppSettings,#wsSyncOptions,#wsSuggestImprovements,#configPanel a[href="#wsConnectionsSettingsTitle"]{display:none!important} #kwDemoNotice{padding:.6rem;border:1px solid currentColor;margin-block:.6rem} #kwDemoNotice a,#kwDemoNotice button{margin-inline-end:.5rem}</style>`);
  h=h.replace(/<p>[^<]*Tu espacio de trabajo configurable\.<\/p>/,`<p>${version} · Demo de WorkSpace.</p>
<section id="kwDemoNotice" aria-labelledby="kwDemoTitle"><h2 id="kwDemoTitle">Modo demo</h2><p>Probá el motor con registros ficticios. Los cambios se conservan en este navegador, en una base separada. No uses información personal: IA y Dropbox están desactivados. El guardado local y el editor SQL siguen disponibles.</p><button type="button" id="kwDemoReset">Restablecer registros de ejemplo</button> <a href="./workspace-demo.json" download>Descargar JSON de ejemplo</a> <a href="https://github.com/KathWare/WorkSpace/releases/latest">Descargar la app completa</a></section>`);
  const demoJson=JSON.stringify(data).replace(/</g,"\\u003c");
  replaceOnce('<script type="application/json" id="wsDefinitions">','<script type="application/json" id="kwDemoData">'+demoJson+'</script>\n<script type="application/json" id="wsDefinitions">');
  replaceOnce("  await loadConfig();\n  const legacyRows",`  await loadConfig();
  // KWComment: Precarga exclusivamente en una instalación nueva de la demo.
  const kwSeedMarker=await new Promise((resolve,reject)=>{const r=configStore().get("kwDemoSeeded");r.onsuccess=()=>resolve(r.result?.value);r.onerror=()=>reject(r.error)});
  const kwSeed=!kwSeedMarker && !(await getAll()).length;
  const kwExample=JSON.parse(document.getElementById("kwDemoData").textContent);
  if(kwSeed){appConfig.engine.definitions=wsClone(kwExample.definitions);appConfig.startupView="template:"+kwExample.records[0].templateId;appConfig.workspaceProfile="enterprise";}
  const legacyRows`);
  replaceOnce("  await persistConfig();\n initializeAppearance();",`  if(kwSeed){await wsTransaction(kwExample.records,appConfig,[]); }else await persistConfig();
  if(!kwSeedMarker)await new Promise((resolve,reject)=>{const tx=db.transaction("config","readwrite");tx.objectStore("config").put({key:"kwDemoSeeded",value:true});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
 initializeAppearance();`);
  replaceOnce('  function openComposer(from, importMode=false, scope="schema", command=null) {','  function openComposer(from, importMode=false, scope="schema", command=null) {\n    // KWComment: En la demo no se abre un diálogo que pueda guardar claves.\n    announce("La IA se prueba en la app completa. En esta demo no se envían datos.","app");return;');
  replaceOnce('const storage=wsSelect([["local","Local (archivo JSON)"],["dropbox","Dropbox"],["both","Local y Dropbox"]],"local");','const storage=wsSelect([["local","Local (archivo JSON)"]],"local");');
  replaceOnce("</body>\n</html>",`<script>
/* KWComment: Restablece solo los registros, reglas, sesiones y configuración de la demo. */
document.getElementById("kwDemoReset").addEventListener("click",async()=>{
  if(!window.workspaceReady||!confirm("¿Restablecer los registros, sesiones y configuración de esta demo?"))return;
  const button=document.getElementById("kwDemoReset");button.disabled=true;
  try{
    const example=JSON.parse(document.getElementById("kwDemoData").textContent);
    const cfg=structuredClone(DEFAULT_CONFIG);cfg.engine=workspaceEngineDefaults();
    cfg.engine.definitions=structuredClone(example.definitions);
    cfg.startupView="template:"+example.records[0].templateId;cfg.workspaceProfile="enterprise";
    syncDefinitionAdapters(cfg);Declarative.validate(cfg.engine.definitions);
    await wsTransaction(example.records,cfg,[],{replace:true});
    location.reload();
  }catch(e){announce("No se pudo restablecer la demo: "+e.message,"app");button.disabled=false}
});
// KWComment: El enlace a la sección de IA desactivada se omite de la navegación.
for(const link of document.querySelectorAll("#configPanel nav a"))if(link.textContent==="APIs de IA")link.parentElement.hidden=true;
</script></body>\n</html>`);
  h=h.replace(/<title>[^<]*<\/title>/,`<title>KathWare WorkSpace — Demo ${version}</title>`);
  h=h.split("Conectá Dropbox desde Configuración para sincronizar.").join("Modo demo: solo backup local.");
  if(!h.includes('id="kwDemoNotice"'))throw Error("No se insertó la bienvenida");
  return h;
}
if(process.argv[2])fs.writeFileSync(process.argv[4],buildDemo(fs.readFileSync(process.argv[2],"utf8"),fs.readFileSync(process.argv[3],"utf8")));
