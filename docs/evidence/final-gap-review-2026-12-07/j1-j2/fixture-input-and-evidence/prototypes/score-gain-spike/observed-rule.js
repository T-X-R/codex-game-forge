// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do two new inputs yield six points regardless of idle count?
// Date: 2026-12-07
// Copied from prototypes/imported/rules.js; original SHA-256: 6609407e6f07d809df43130fe54b602c084272356c95e1b009d56bc6db3d4b1c
function awardScore(score, pressed) { return pressed ? score + 3 : score; }
