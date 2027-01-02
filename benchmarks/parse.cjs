const {createRequire}=require('module'),path=require('path'),fs=require('fs');
const backend=createRequire(path.resolve(__dirname,'../backend_eduos_copy/package.json'));
const frontend=createRequire(path.resolve(__dirname,'../EduOS-React/package.json'));
const {extractTextFromResume}=backend('./controllers/extractController');
const model=backend('./models/private-resume');
const {Readable}=require('stream');
const built=frontend('esbuild').buildSync({entryPoints:[path.resolve(__dirname,'../EduOS-React/src/services/resumeSkills.ts')],bundle:true,write:false,format:'esm'});
let bytes,mimeType;
model.findOne=async()=>({mimeType,gridFsId:'a'});
Object.defineProperty(backend('mongoose').mongo,'GridFSBucket',{value:class {openDownloadStream(){return Readable.from([bytes])}}});
(async()=>{
 const {extractSkills}=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
 for(const ext of ['pdf','docx']){
  mimeType=ext==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const files=Array.from({length:5},(_,i)=>fs.readFileSync(path.join(process.argv[2],i+'.'+ext)));
  const times=[];
  for(let i=0;i<110;i++){
   bytes=files[i%5];
   let result;
   const start=performance.now();
   await extractTextFromResume({params:{id:'123456789012345678901234'},owner:{}},{json:r=>result=r,status(){return this}});
   if(!result.success||extractSkills(result.text).length<4) throw Error(JSON.stringify(result));
   if(i>=10)times.push(performance.now()-start);
  }
  times.sort((a,b)=>a-b);
  console.log(ext,'median/p95 ms',(times[49]+times[50])/2,times[94]);
 }
})();
