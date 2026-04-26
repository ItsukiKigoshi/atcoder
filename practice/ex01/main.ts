const input = await Bun.file(0).text();
const words = input.trim().split(/\s+/);

const a = Number(words[0]);
const b = Number(words[1]);
const c = Number(words[2]);
const s = words[3]!;

console.log(`${a + b + c} ${s}`);