import {FONTS,toUnicode as d,fromUnicode as e} from 'file:///E:/Portfolio/tools/nepali-typing/fonts.js';
const s=['मिति: २०८३।०९।०९','के हो?','(नेपाल)','“नमस्ते”','‘हो’','घर, बाटो।','१०%','वाह!','क/ख','अतः सबै','दुःख','२.५','क + ख','राम; श्याम','५–७','कॉफी','ॐ','रु. ५०'];
for(const id in FONTS){const out=[];for(const x of s){const r=e(x,id),b=d(r.text,id);if(b!==x)out.push(x+' > '+b+(r.left.length?' [warned: '+r.left.join('')+']':' [SILENT]'))}console.log(id,out.join(' | ')||'all ok')}
