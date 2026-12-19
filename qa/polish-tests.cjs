const fs=require('node:fs'),assert=require('node:assert/strict'),cp=require('node:child_process')
const sha=()=>require('node:crypto').createHash('sha256').update(fs.readFileSync('AETHERBOUND.html')).digest('hex')
const stage=process.argv[2]||'source',out='qa/polish/'+(process.argv[3]||'final')
const evidence={sha:sha(),stage,checks:[]}
fs.mkdirSync(out,{recursive:true})
const jobs=stage==='source'?[
 ['--test','qa/combat-edges.cjs','qa/ability-contract.cjs','qa/celestial-warfare.cjs','qa/polish-rules.cjs'],
 ...['rules','boss-tells','opening-timeline','meshes','collision-natural-path','capture-data-test'].map(n=>['qa/'+n+'.cjs']),
 ['qa/balance.cjs',out+'/balance.json']
]:[
 ...['booth-prompts','anti-alias','score-storage','impact-live'].map(n=>['qa/'+n+'.cjs']),
 ['qa/collision-live.cjs','../'+out.slice(3)+'/collision','reactive'],
 ['qa/opening-flow.cjs','../'+out.slice(3)+'/flow']
]
for(const args of jobs){
 const r=cp.spawnSync(process.execPath,args,{encoding:'utf8',windowsHide:true,env:{...process.env,AETHER_QA_DIR:out},timeout:165000})
 assert.equal(sha(),evidence.sha,'Build changed during checks')
 console.log(args[0],r.status,r.status===0?'':(r.stderr||r.error||r.stdout||'').toString().slice(-560))
 evidence.checks.push({args,status:r.status,stdout:r.stdout,stderr:r.stderr,error:r.error?.message})
 fs.writeFileSync(out+'/'+stage+'.json',JSON.stringify(evidence,null,2))
 if(r.status!==0)process.exitCode=1
}
