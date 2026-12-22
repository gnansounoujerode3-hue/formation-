import chromium from '@sparticuz/chromium';import puppeteer from 'puppeteer-core';import fs from 'fs';import zlib from 'zlib';import {execSync} from 'child_process';
const d='/home/user/tools/node_modules/@sparticuz/chromium/bin/';
if(!fs.existsSync('/tmp/al2023')){fs.mkdirSync('/tmp/al2023');fs.writeFileSync('/tmp/al.tar',zlib.brotliDecompressSync(fs.readFileSync(d+'al2023.tar.br')));execSync('tar xf /tmp/al.tar -C /tmp/al2023')}
export async function launch(){process.env.LD_LIBRARY_PATH=execSync("find /tmp/al2023 -name '*.so*' -printf '%h\\n'|sort -u|paste -sd:").toString().trim();
return puppeteer.launch({executablePath:await chromium.executablePath(),args:['--no-sandbox','--headless=shell','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files','--disable-web-security','--ignore-gpu-blocklist','--hide-scrollbars'],headless:'shell',protocolTimeout:600000})}
