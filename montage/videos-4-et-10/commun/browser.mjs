import chromium from '@sparticuz/chromium'; import {chromium as pw} from 'playwright-core'
export async function launch(){ const p=await chromium.executablePath(); return pw.launch({executablePath:p,args:[...chromium.args.filter(a=>!/single-process|no-zygote|window-size|headless/.test(a)),'--force-color-profile=srgb','--disable-lcd-text'],headless:true}) }
