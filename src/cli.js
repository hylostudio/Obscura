#!/usr/bin/env node
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createGuard, browserScript } from './index.js';
const [command, configPath='obscura.config.json', output='public'] = process.argv.slice(2);
if(command!=='generate'){console.log('Usage: obscura generate [config.json] [output-directory]');process.exit(command?1:0);}
const config=JSON.parse(await readFile(configPath,'utf8')); const guard=createGuard(config.server); const dir=resolve(output); await mkdir(dir,{recursive:true});
for(const [name,content] of Object.entries({'s.js':browserScript(config.browser),'robots.txt':guard.robots(config.robotsBase),'obscura-denied.html':guard.blockedHtml})){await writeFile(join(dir,name),content,{flag:'wx'});console.log(join(dir,name));}
