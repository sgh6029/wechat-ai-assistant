'use strict';
// 通用 in-place asar 单文件补丁：把改好的文件追加到 payload 末尾，仅改该条目
// offset/size（并移除其 integrity 块），其余文件字节不动、app.asar.unpacked 不受影响。
// 用法: node patch-asar-file.js <in.asar> <out.asar> <新文件内容路径> <asar内相对路径 如 dist-electron/main-CYwVc7t8.js>
const fs = require('fs');
const [IN, OUT, NEWFILE, TARGET] = process.argv.slice(2);
if (!IN || !OUT || !NEWFILE || !TARGET) { console.error('用法: node patch-asar-file.js <in.asar> <out.asar> <新文件> <asar内路径>'); process.exit(1); }
const parts = TARGET.split('/');
const buf = fs.readFileSync(IN);
const headerPickleSize = buf.readUInt32LE(4);
const jsonLen = buf.readUInt32LE(12);
const dataStart = 8 + headerPickleSize;
const header = JSON.parse(buf.toString('utf8', 16, 16 + jsonLen));
let node = header.files;
for (let i = 0; i < parts.length - 1; i++) node = node[parts[i]].files;
const entry = node[parts[parts.length - 1]];
if (!entry) { console.error('条目不存在: ' + TARGET); process.exit(1); }
if (entry.unpacked) { console.error('目标是 unpacked 文件，不支持'); process.exit(1); }
const newContent = fs.readFileSync(NEWFILE);
const fileDataSize = buf.length - dataStart;
entry.offset = String(fileDataSize);
entry.size = newContent.length;
delete entry.integrity;
const jsonBytes = Buffer.from(JSON.stringify(header), 'utf8');
const pad = (4 - (jsonBytes.length % 4)) % 4;
const newPayloadSize = jsonBytes.length + pad + 4;
const newHeaderPickleSize = newPayloadSize + 4;
const head = Buffer.alloc(8 + newHeaderPickleSize);
head.writeUInt32LE(4, 0);
head.writeUInt32LE(newHeaderPickleSize, 4);
head.writeUInt32LE(newPayloadSize, 8);
head.writeUInt32LE(jsonBytes.length, 12);
jsonBytes.copy(head, 16);
const out = Buffer.concat([head, buf.subarray(dataStart), newContent]);
fs.writeFileSync(OUT, out);
console.log('asar 补丁完成: ' + OUT + ' (' + buf.length + ' -> ' + out.length + ' 字节)');
