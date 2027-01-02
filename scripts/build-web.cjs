'use strict';
// Use the same build for the source checkout and the flat GitHub Pages mirror.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {transformSync}=require('esbuild');
const root=path.join(__dirname,'..');
const pages=!fs.existsSync(path.join(root,'Web/index.html'));
const src=pages?root:path.join(root,'Web');
const dest=pages?root:path.join(root,'dist/Web');
const read=file=>fs.readFileSync(path.join(src,file),'utf8');
const template=read(pages?'index.source.html':'index.html');
const scripts=/<script src="([\w./-]+\.js)"><\/script>/g;
const styles=/<link rel="stylesheet" href="([\w./-]+\.css)">/g;
const options={minify:true,charset:'utf8',legalComments:'inline',target:['safari16','chrome110','firefox115']};
function bundle(pattern,loader){
  const files=Array.from(template.matchAll(pattern),m=>m[1]);
  if(!files.length||new Set(files).size!==files.length)throw Error('Invalid '+loader+' list');
  // Preserve classic script order and global bindings used by the game and its Mac host.
  const input=files.map(read).join(loader==='js'?'\n;\n':'\n');
  const result=transformSync((loader==='js'?"'use strict';\n":'')+input,{loader,...options});
  if(result.warnings.length)throw Error(JSON.stringify(result.warnings));
  const version=createHash('sha256').update(result.code).digest('hex').slice(0,12);
  const name='game.min.'+loader;
  fs.writeFileSync(path.join(dest,name),result.code);
  console.log(name,files.length+' files → '+Buffer.byteLength(result.code)+' bytes');
  return name+'?v='+version;
}
fs.mkdirSync(dest,{recursive:true});
if(!pages)for(const folder of ['art','fonts']){
  fs.cpSync(path.join(src,folder),path.join(dest,folder),{recursive:true});
}
const js=bundle(scripts,'js'),css=bundle(styles,'css');
const html=template.replace(styles,'').replace(scripts,'')
  .replace('</head>',`<link rel="stylesheet" href="${css}"><script defer src="${js}"></script></head>`)
  .replace(/>\s*\n\s*</g,'><').trim()+'\n';
if((html.match(/<script\b/g)||[]).length!==1||html.includes('href="style.css"'))throw Error('Unexpected template tags');
fs.writeFileSync(path.join(dest,'index.html'),html);
console.log('index.html',Buffer.byteLength(html)+' bytes');
