/* Builds _site/: only the files the public site needs. The readable sources, tools/, notes and configs are left out,
   because GitHub Pages serves everything in the published folder and cannot send headers or hide files. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=path.join(root,'_site');
const FILE=/^(CNAME|manifest\.webmanifest|styles\.min\.css|info\.css|sim-page\.css|site\.css|site\.js|physica-home\.min\.css|sitemap\.xml|robots\.txt|og\.png|ga\.js|sw\.js|help\.js|framebust\.js|[A-Za-z0-9._-]+\.html|[A-Za-z0-9._-]+\.min\.js)$/;
const DIRS=['fonts','sim','icons','thumbs','.well-known','tests','qbank','downloads'];
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
const copy=(a,b)=>{const st=fs.statSync(a);if(st.isDirectory()){fs.mkdirSync(b,{recursive:true});for(const f of fs.readdirSync(a))copy(path.join(a,f),path.join(b,f))}else fs.copyFileSync(a,b)};
let n=0;for(const f of fs.readdirSync(root)){if(FILE.test(f)){copy(path.join(root,f),path.join(out,f));n++}}
for(const d of DIRS)if(fs.existsSync(path.join(root,d)))copy(path.join(root,d),path.join(out,d));
fs.writeFileSync(path.join(out,'.nojekyll'),'');
/* Version marker: the short commit id and time, readable in the page footer, in the page source (meta physica-build) and at /version.txt, so anyone can tell which deploy a device is showing. */
{let sha=(process.env.GITHUB_SHA||'').slice(0,7);if(!sha)try{sha=require('child_process').execSync('git rev-parse --short=7 HEAD',{cwd:root}).toString().trim()}catch{sha='dev'}
 const stamp=sha+' '+new Date().toISOString().slice(0,16)+'Z',ip=path.join(out,'index.html');
 fs.writeFileSync(ip,fs.readFileSync(ip,'utf8').replace('<head>','<head>\n  <meta name="physica-build" content="'+stamp+'">'));
 fs.writeFileSync(path.join(out,'version.txt'),'build '+stamp+'\n')}
console.log('publish: '+n+' files + '+DIRS.join(', ')+' -> _site');
