const ts = require("typescript");

const suffix = process.argv[2];
const text = require("node:fs").readFileSync(0, "utf8");
const scriptKinds = {
  ".js": ts.ScriptKind.JS,
  ".jsx": ts.ScriptKind.JSX,
  ".mjs": ts.ScriptKind.JS,
  ".cjs": ts.ScriptKind.JS,
  ".ts": ts.ScriptKind.TS,
  ".mts": ts.ScriptKind.TS,
  ".cts": ts.ScriptKind.TS,
  ".tsx": ts.ScriptKind.TSX,
};
const scriptKind = scriptKinds[suffix];
if (scriptKind === undefined) {
  process.stderr.write("Unsupported ECMAScript file extension");
  process.exit(2);
}

const sourceFile = ts.createSourceFile("source" + suffix, text, ts.ScriptTarget.Latest, true, scriptKind);
if (sourceFile.parseDiagnostics.length) {
  const first = sourceFile.parseDiagnostics[0];
  const location = sourceFile.getLineAndCharacterOfPosition(first.start || 0);
  const message = ts.flattenDiagnosticMessageText(first.messageText, " ");
  process.stderr.write(`syntax error at ${location.line + 1}:${location.character + 1}: ${message}`);
  process.exit(1);
}

const commentsByPosition = new Map();
const positions = new Set();
const jsxTextBoundaries = new Set();
function collect(node) {
  if (node.kind === ts.SyntaxKind.JsxText) {
    jsxTextBoundaries.add(node.pos);
    jsxTextBoundaries.add(node.end);
  } else {
    positions.add(node.pos);
    positions.add(node.end);
    if (node.kind === ts.SyntaxKind.JsxExpression) positions.add(node.getStart(sourceFile) + 1);
  }
  for (const child of node.getChildren(sourceFile)) collect(child);
}
collect(sourceFile);
for (const position of jsxTextBoundaries) positions.delete(position);

for (const position of positions) {
  const ranges = (ts.getLeadingCommentRanges(text, position) || [])
    .concat(ts.getTrailingCommentRanges(text, position) || []);
  for (const range of ranges) commentsByPosition.set(range.pos, range);
}

const gitLineStarts = [0];
for (let index = 0; index < text.length; index += 1) {
  if (text.charCodeAt(index) === 10) gitLineStarts.push(index + 1);
}

const comments = [...commentsByPosition.values()]
  .sort((left, right) => left.pos - right.pos)
  .filter(range => !(range.pos === 0 && text.startsWith("#!", range.pos)))
  .map(range => ({ startLine: gitLineAt(range.pos), endLine: gitLineAt(Math.max(range.pos, range.end - 1)) }));

function gitLineAt(position) {
  let low = 0;
  let high = gitLineStarts.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (gitLineStarts[middle] <= position) low = middle + 1;
    else high = middle;
  }
  return low;
}

process.stdout.write(JSON.stringify({ comments }));
