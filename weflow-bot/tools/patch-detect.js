'use strict';
// 补丁：旧版 WeFlow 主 bundle 的微信数据库目录自动检测。
// 旧版只查 Documents\xwechat_files；本补丁追加读取 WeChat 全局配置
// %APPDATA%\Tencent\xwechat\config\<MD5(KEY_LAST_XWEACHAT_FILE_DIR)>.ini，
// 解析自定义存储路径（MyDocument:→Documents，或任意盘符路径+xwechat_files），
// 使微信数据放在非默认目录（如 D:\）的电脑也能自动检测。
// 用法: node patch-detect.js <main-CYwVc7t8.js 路径>
// 安全：try/catch 包裹，失败不影响原有检测；锚点唯一性校验。
const fs = require('fs');
const P = process.argv[2];
if (!P) { console.error('用法: node patch-detect.js <main bundle 路径>'); process.exit(1); }
let t = fs.readFileSync(P, 'utf8');
const anchor = 'else e.push(O.join(t,"Documents","xwechat_files"));for(const n of e){';
const count = t.split(anchor).length - 1;
if (count === 0) { console.log('锚点未找到（可能已补丁或版本不同）'); process.exit(0); }
if (count !== 1) { console.error('锚点不唯一: ' + count); process.exit(1); }
const inject = 'else e.push(O.join(t,"Documents","xwechat_files"));' +
  'try{const _cf=O.join(process.env.APPDATA||"","Tencent","xwechat","config","51a1fffea11325a1e4104c6b3de47af7.ini");' +
  'if(Q.existsSync(_cf)){const _b=Q.readFileSync(_cf);' +
  'let _s=(_b[0]===255&&_b[1]===254)?_b.toString("utf16le"):(_b[0]===254&&_b[1]===255)?_b.swap16().toString("utf16le"):_b.toString("utf8");' +
  '_s=_s.replace(/^\\uFEFF/,"").trim();let _r=null;' +
  'if(/^mydocument(?::\\d*)?$/i.test(_s)){_r=O.join(t,"Documents","xwechat_files")}' +
  'else if(_s){_r=/xwechat_files$/i.test(_s)?_s:O.join(_s,"xwechat_files")}' +
  'if(_r&&e.indexOf(_r)<0)e.unshift(_r)}}catch(_e){}' +
  'for(const n of e){';
t = t.replace(anchor, inject);
fs.writeFileSync(P, t, 'utf8');
console.log('检测补丁已应用: ' + P);
