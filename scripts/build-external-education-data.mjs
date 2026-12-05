import fs from 'node:fs';
const source=JSON.parse(fs.readFileSync('external-education.json','utf8'));
const literal=JSON.stringify(source.programs).replaceAll('<','\\u003c');
fs.writeFileSync('external-education-data.js','/* Generated from external-education.json. */\nwindow.BMI_EXTERNAL_EDUCATION='+literal+';\n');
