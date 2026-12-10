import type { BrowserOptions } from './browser.js';
export type Category = 'training'|'search'|'personal'|'downloaders'|'robotsOnly';
export const agents: Readonly<Record<Category,readonly string[]>>;
export interface GuardOptions { brand?: string; policy?: Partial<Record<Category,boolean>>; extraAgents?: string[]; excludedPaths?: string[]; }
export interface Guard { classify(ua?:string,path?:string):'block'|'allow'; headers:Record<string,string>; robots(base?:string):string; blockedHtml:string; response(request:Request):Response|null; middleware(req:any,res:any,next:()=>void):void; }
export function createGuard(options?:GuardOptions):Guard;
export function browserScript(options?:BrowserOptions):string;
