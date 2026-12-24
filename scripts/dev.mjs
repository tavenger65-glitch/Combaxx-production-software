import { spawn } from 'node:child_process';
const args=process.argv.slice(2).filter(a=>a!=='--strictPort').map(a=>a==='--host'?'--hostname':a);
const proc=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--webpack',...args],{stdio:'inherit'});
proc.on('exit',code=>process.exit(code??0)); for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>proc.kill(signal));
