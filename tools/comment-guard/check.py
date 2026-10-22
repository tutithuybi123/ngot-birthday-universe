import argparse
import ast
import bisect
import io
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import tokenize


MAX_BYTES = 2 * 1024 * 1024
CPP = {".c", ".cc", ".cpp", ".cxx", ".h", ".hh", ".hpp", ".hxx", ".ipp", ".inl"}
ECMASCRIPT = {".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".mts", ".cts"}
NON_CODE = {".md", ".rst", ".txt", ".json", ".jsonl", ".yaml", ".yml", ".toml", ".ini", ".cfg", ".conf", ".xml", ".ui", ".qrc", ".pro", ".pri", ".cmake", ".csv", ".tsv", ".lock", ".svg", ".png", ".jpg", ".jpeg", ".gif", ".ico", ".webp", ".pdf", ".ttf", ".woff", ".woff2", ".mp3", ".wav", ".mp4", ".tgz", ".exe"}
NON_CODE_NAMES = {"Makefile", "CMakeLists.txt", "LICENSE", "COPYING", "NOTICE", ".gitignore", ".gitattributes", ".editorconfig", ".gitmodules"}
RAW_LITERAL = re.compile(r'(?:u8|u|U|L)?R"([^ ()\\\t\r\n]{0,16})\(')
NUMBER_LITERAL = re.compile(r"(?:\d|\.\d)(?:[eEpP][+-]|[\w.'])*")


def diagnostic(path, line, code, message):
    return {"path": str(path), "line": line, "code": code, "message": message}


def language(path):
    path = Path(path)
    suffix = path.suffix.lower()
    if suffix in {".py", ".pyw", ".pyi"}:
        return "python"
    if suffix in CPP:
        return "cpp"
    if suffix in {".ps1", ".psm1", ".psd1"}:
        return "powershell"
    if suffix in ECMASCRIPT:
        return "ecmascript"
    if suffix in {".html", ".htm"}:
        return "html"
    if suffix == ".css":
        return "css"
    if suffix in NON_CODE or path.name in NON_CODE_NAMES:
        return "non-code"
    return "unsupported"


def python_comments(source):
    tree = ast.parse(source)
    spans = []
    parser_source, git_rows = python_newline_map(source)
    for token in tokenize.generate_tokens(io.StringIO(parser_source).readline):
        if token.type == tokenize.COMMENT:
            start_line = git_rows[token.start[0] - 1]
            end_line = git_rows[token.end[0] - 1]
            if token.start == (1, 0) and token.string.startswith("#!"):
                continue
            if token.string[1:].strip():
                spans.append((start_line, end_line, "comment"))
    for node in ast.walk(tree):
        if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)) and node.body:
            first = node.body[0]
            if isinstance(first, ast.Expr) and isinstance(first.value, ast.Constant) and isinstance(first.value.value, str) and first.value.value.strip():
                spans.append((git_rows[first.lineno - 1], git_rows[first.end_lineno - 1], "docstring"))
    return spans


def python_newline_map(source):
    normalized = []
    git_rows = [1]
    index = 0
    git_row = 1
    while index < len(source):
        char = source[index]
        if char == "\r":
            if index + 1 < len(source) and source[index + 1] == "\n":
                index += 2
                git_row += 1
            else:
                index += 1
            normalized.append("\n")
            git_rows.append(git_row)
        elif char == "\n":
            index += 1
            git_row += 1
            normalized.append("\n")
            git_rows.append(git_row)
        else:
            normalized.append(char)
            index += 1
    return "".join(normalized), git_rows


def cpp_comments(source):
    chars = []
    rows = []
    offsets = []
    row = 1
    index = 0
    while index < len(source):
        if source.startswith("\\\r\n", index):
            index += 3
            row += 1
        elif source.startswith("\\\n", index):
            index += 2
            row += 1
        else:
            char = source[index]
            chars.append(char)
            rows.append(row)
            offsets.append(index)
            row += char == "\n"
            index += 1
    text = "".join(chars)
    spans = []
    index = 0
    while index < len(text):
        start = index
        if text.startswith("//", index):
            end = text.find("\n", index + 2)
            end = len(text) if end < 0 else end
            if text[index + 2:end].strip():
                spans.append((rows[start], rows[max(start, end - 1)], "comment"))
            index = end
        elif text.startswith("/*", index):
            end = text.find("*/", index + 2)
            if end < 0:
                raise ValueError("unterminated C/C++ block comment")
            if text[index + 2:end].strip():
                spans.append((rows[start], rows[end + 1], "comment"))
            index = end + 2
        else:
            raw = RAW_LITERAL.match(text, index) if text[index] in "uULR" else None
            if raw and (index == 0 or not (text[index - 1].isalnum() or text[index - 1] == "_")):
                quote = text.find('"', index, raw.end())
                original = re.match(r'"([^ ()\\\t\r\n]{0,16})\(', source[offsets[quote]:])
                if not original:
                    raise ValueError("invalid C++ raw string delimiter")
                end = source.find(")" + original.group(1) + '"', offsets[quote] + original.end())
                if end < 0:
                    raise ValueError("unterminated C++ raw string literal")
                index = bisect.bisect_left(offsets, end + len(original.group(1)) + 2)
            elif text[index].isdigit() or (text[index] == "." and index + 1 < len(text) and text[index + 1].isdigit()):
                index = NUMBER_LITERAL.match(text, index).end()
            elif text[index] in "\"'":
                quote = text[index]
                index += 1
                while index < len(text) and text[index] != quote:
                    if text[index] in "\r\n":
                        raise ValueError("unterminated C/C++ string or character literal")
                    index += 2 if text[index] == "\\" else 1
                if index >= len(text):
                    raise ValueError("unterminated C/C++ string or character literal")
                index += 1
            else:
                index += 1
    return spans


def powershell_comments(source, executable=None):
    executable = executable or shutil.which("pwsh") or shutil.which("powershell")
    if not executable:
        raise ValueError("PowerShell parser unavailable; install pwsh or Windows PowerShell")
    helper = Path(__file__).resolve().with_name("parse_powershell.ps1")
    with tempfile.TemporaryDirectory(prefix="harness-parser-") as folder:
        target = Path(folder) / "source.ps1"
        with target.open("w", encoding="utf-8-sig", newline="") as stream:
            stream.write(source)
        result = subprocess.run([executable, "-NoLogo", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", str(helper), "-SourcePath", str(target)], capture_output=True, timeout=30)
    if result.returncode:
        raise ValueError("PowerShell parser failed: " + result.stderr.decode("utf-8", errors="replace").strip()[:400])
    data = json.loads(result.stdout.decode("utf-8-sig"))
    if data["errors"]:
        raise ValueError("PowerShell syntax error: " + str(data["errors"][0]))
    spans = []
    for token in data["comments"]:
        text = token["text"]
        if token["offset"] == 0 and text.startswith("#!"):
            continue
        content = text[2:-2] if text.startswith("<#") else text[1:]
        if content.strip():
            spans.append((token["line"], token["endLine"], "comment"))
    return spans


def ecmascript_comments(source, path, executable=None):
    executable = executable or shutil.which("node")
    if not executable:
        raise ValueError("ECMAScript parser unavailable; install Node.js and run npm ci --prefix tools/harness_guardrails")
    helper = Path(__file__).resolve().with_name("parse_ecmascript.cjs")
    result = subprocess.run([executable, str(helper), Path(path).suffix.lower()], input=source.encode("utf-8"), capture_output=True, timeout=30)
    if result.returncode:
        message = result.stderr.decode("utf-8", errors="replace").strip()[:400]
        if result.returncode == 1 and message.startswith("syntax error"):
            raise ValueError("ECMAScript " + message)
        if result.returncode == 1 and "Cannot find module 'typescript'" in message:
            raise ValueError("TypeScript parser unavailable; run npm ci --prefix tools/harness_guardrails")
        raise ValueError("ECMAScript parser failed: " + message)
    data = json.loads(result.stdout.decode("utf-8"))
    return [(token["startLine"], token["endLine"], "comment") for token in data["comments"]]


class HtmlCommentParser(HTMLParser):
    CDATA_CONTENT_ELEMENTS = ("script", "style", "title", "textarea", "xmp", "iframe", "noembed", "noframes")

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.spans = []

    def handle_comment(self, data):
        if data.strip():
            start = self.getpos()[0]
            self.spans.append((start, start + data.count("\n"), "comment"))

    def handle_starttag(self, tag, attrs):
        if tag == "plaintext":
            raise ValueError("HTML plaintext elements require an explicit parser policy")


def html_comments(source):
    parser = HtmlCommentParser()
    try:
        parser.feed(source)
        if parser.rawdata:
            raise ValueError("unterminated HTML tag, comment or raw-text element")
        parser.close()
    except AssertionError as error:
        raise ValueError("invalid HTML declaration: " + str(error)) from error
    return parser.spans


def css_identifier(source, index):
    decoded = []
    while index < len(source):
        char = source[index]
        if char.isalnum() or char in "_-" or ord(char) >= 128:
            decoded.append(char)
            index += 1
        elif char == "\\":
            index += 1
            if index >= len(source) or source[index] in "\r\n\f":
                raise ValueError("invalid CSS identifier escape")
            end = index
            while end < len(source) and end - index < 6 and source[end] in "0123456789abcdefABCDEF":
                end += 1
            if end > index:
                value = int(source[index:end], 16)
                decoded.append(chr(value) if 0 < value <= 0x10ffff and not 0xd800 <= value <= 0xdfff else "\ufffd")
                index = end
                if index < len(source) and source[index] in " \t\r\n\f":
                    if source[index] == "\r" and index + 1 < len(source) and source[index + 1] == "\n":
                        index += 1
                    index += 1
            else:
                decoded.append(source[index])
                index += 1
        else:
            break
    return "".join(decoded), index


def css_comments(source):
    spans = []
    index = 0
    row = 1
    while index < len(source):
        if source.startswith("/*", index):
            end = source.find("*/", index + 2)
            if end < 0:
                raise ValueError("unterminated CSS block comment")
            last_row = row + source[index:end + 2].count("\n")
            if source[index + 2:end].strip():
                spans.append((row, last_row, "comment"))
            row = last_row
            index = end + 2
        elif source[index] in "\"'":
            quote = source[index]
            index += 1
            while index < len(source) and source[index] != quote:
                if source[index] == "\\":
                    index += 1
                    if index >= len(source):
                        raise ValueError("unterminated CSS string escape")
                    if source[index] == "\r" and index + 1 < len(source) and source[index + 1] == "\n":
                        index += 1
                    row += source[index] == "\n"
                elif source[index] in "\r\n\f":
                    raise ValueError("unterminated CSS string literal")
                index += 1
            if index >= len(source):
                raise ValueError("unterminated CSS string literal")
            index += 1
        elif source[index] in "#@":
            _, end = css_identifier(source, index + 1)
            row += source[index:end].count("\n")
            index = end
        elif source[index].isalnum() or source[index] in "_-\\" or ord(source[index]) >= 128:
            name, end = css_identifier(source, index)
            row += source[index:end].count("\n")
            index = end
            if name.lower() == "url" and index < len(source) and source[index] == "(":
                index += 1
                while index < len(source) and source[index] in " \t\r\n\f":
                    row += source[index] == "\n"
                    index += 1
                if index < len(source) and source[index] not in "\"'":
                    while index < len(source) and source[index] != ")":
                        if source[index] == "\\":
                            index += 1
                            if index >= len(source) or source[index] in "\r\n\f":
                                raise ValueError("invalid CSS URL escape")
                        elif source[index] in "\"'(":
                            raise ValueError("invalid CSS URL token")
                        row += source[index] == "\n"
                        index += 1
                    if index >= len(source):
                        raise ValueError("unterminated CSS URL token")
                    index += 1
        else:
            row += source[index] == "\n"
            index += 1
    return spans


def scan_source(path, source, added_lines, powershell=None, node=None):
    kind = language(path)
    if kind == "non-code" or not added_lines:
        return []
    if kind == "unsupported":
        return [diagnostic(path, min(added_lines), "unsupported", "Unsupported code/file type; add a reviewed parser or an explicit non-code classification")]
    try:
        if isinstance(source, bytes):
            if len(source) > MAX_BYTES:
                raise ValueError("code file exceeds 2 MiB scan limit")
            source = source.decode("utf-8-sig")
        elif len(source.encode("utf-8")) > MAX_BYTES:
            raise ValueError("code file exceeds 2 MiB scan limit")
        if "\x00" in source:
            raise ValueError("binary code file contains NUL bytes")
        if kind == "python":
            spans = python_comments(source)
        elif kind == "cpp":
            spans = cpp_comments(source)
        elif kind == "ecmascript":
            spans = ecmascript_comments(source, path, node)
        elif kind == "html":
            spans = html_comments(source)
        elif kind == "css":
            spans = css_comments(source)
        else:
            spans = powershell_comments(source, powershell)
    except (ValueError, SyntaxError, tokenize.TokenError, OSError, subprocess.SubprocessError) as error:
        return [diagnostic(path, min(added_lines), "unavailable", str(error))]
    found = {}
    for start, end, label in spans:
        for line in sorted(added_lines.intersection(range(start, end + 1))):
            found[line] = diagnostic(path, line, "comment", "New or changed " + label + " text; remove the new narrative and express intent in code or documentation")
    return [found[line] for line in sorted(found)]


def git(repo, *args):
    result = subprocess.run(["git", "-C", str(repo), "--literal-pathspecs", *args], capture_output=True, timeout=60)
    if result.returncode:
        raise ValueError(result.stderr.decode("utf-8", errors="replace").strip())
    return result.stdout


def added_lines(patch):
    found = set()
    for match in re.finditer(rb"^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@", patch, re.MULTILINE):
        start = int(match.group(1))
        count = int(match.group(2)) if match.group(2) is not None else 1
        found.update(range(start, start + count))
    return found


def check_repository(repo, mode, base=None):
    repo = Path(git(repo, "rev-parse", "--show-toplevel").decode("utf-8").strip())
    if mode == "staged":
        compare = ["--cached"]
    elif mode == "base":
        resolved = git(repo, "rev-parse", "--verify", "--end-of-options", base + "^{commit}").decode().strip()
        compare = [resolved, "HEAD"]
    else:
        head = subprocess.run(["git", "-C", str(repo), "rev-parse", "--verify", "HEAD"], capture_output=True)
        compare = ["HEAD"] if head.returncode == 0 else [git(repo, "hash-object", "-t", "tree", "--stdin").decode().strip()]
    paths = git(repo, "diff", "--no-ext-diff", "--no-textconv", "--no-renames", "--name-only", "-z", *compare, "--").split(b"\x00")
    untracked = set()
    if mode == "worktree":
        untracked = set(git(repo, "ls-files", "--others", "--exclude-standard", "-z").split(b"\x00")) - {b""}
    diagnostics = []
    scanned = []
    for raw_path in sorted(set(paths) | untracked):
        if not raw_path:
            continue
        path = raw_path.decode("utf-8")
        if ".git" in Path(path).parts or language(path) == "non-code":
            continue
        try:
            if mode == "worktree":
                target = repo / path
                if target.is_symlink():
                    raise ValueError("changed symbolic link requires manual review")
                if not target.exists():
                    continue
                source = target.read_bytes()
            else:
                object_name = ":" + path if mode == "staged" else "HEAD:" + path
                listing = git(repo, "ls-files", "--stage", "-z", "--", path) if mode == "staged" else git(repo, "ls-tree", "-z", "HEAD", "--", path)
                if not listing:
                    continue
                if listing.startswith((b"120000 ", b"160000 ")):
                    raise ValueError("changed symbolic link or submodule requires manual review")
                source = git(repo, "show", object_name)
            lines = set(range(1, source.count(b"\n") + 2)) if raw_path in untracked else added_lines(git(repo, "diff", "--no-ext-diff", "--no-textconv", "--no-renames", "--text", "--unified=0", *compare, "--", path))
            if not lines:
                continue
            scanned.append({"path": path, "language": language(path), "added_lines": len(lines)})
            diagnostics.extend(scan_source(path, source, lines))
        except (OSError, ValueError, subprocess.SubprocessError) as error:
            diagnostics.append(diagnostic(path, 1, "unavailable", str(error)))
    return {"ok": not diagnostics, "mode": mode, "files": scanned, "diagnostics": diagnostics}


def main(argv=None):
    parser = argparse.ArgumentParser(description="Reject introduced narrative comments in changed code")
    parser.add_argument("--repo", required=True, type=Path)
    selection = parser.add_mutually_exclusive_group(required=True)
    selection.add_argument("--staged", action="store_true")
    selection.add_argument("--worktree", action="store_true")
    selection.add_argument("--base", metavar="REF")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)
    mode = "staged" if args.staged else "base" if args.base is not None else "worktree"
    try:
        result = check_repository(args.repo, mode, args.base)
    except (OSError, ValueError, UnicodeError, subprocess.SubprocessError) as error:
        result = {"ok": False, "mode": mode, "files": [], "diagnostics": [diagnostic(str(args.repo), 1, "unavailable", str(error))]}
    if args.json:
        print(json.dumps(result, ensure_ascii=True))
    else:
        for item in result["diagnostics"]:
            print("{path}:{line}: {code}: {message}".format(**item))
        print("harness guardrails: " + ("PASS" if result["ok"] else "FAIL") + "; " + str(len(result["files"])) + " changed code files selected")
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
