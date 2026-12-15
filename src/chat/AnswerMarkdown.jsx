// A tiny markdown renderer for AI answers. The project avoids UI libraries, and the
// model already replies in markdown, so this turns the common subset into real
// elements (headings, lists, tables, fenced diagrams) instead of showing raw symbols.

const INLINE_PATTERN = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[S\d+\]|\*[^*\n]+\*)/g;

function renderInline(text, keyPrefix) {
  const nodes = [];
  let lastIndex = 0;
  let match;
  let index = 0;
  const pushText = (value) => {
    if (!value) return;
    const parts = value.split("\n");
    parts.forEach((part, partIndex) => {
      if (partIndex > 0) nodes.push(<br key={`${keyPrefix}-br-${index++}`} />);
      if (part) nodes.push(part);
    });
  };

  INLINE_PATTERN.lastIndex = 0;
  while ((match = INLINE_PATTERN.exec(text)) !== null) {
    pushText(text.slice(lastIndex, match.index));
    const token = match[0];
    const key = `${keyPrefix}-${index++}`;
    if (token.startsWith("**")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`")) {
      nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("[S")) {
      nodes.push(<span className="chat-citation-tag" key={key}>{token}</span>);
    } else {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    lastIndex = match.index + token.length;
  }
  pushText(text.slice(lastIndex));
  return nodes;
}

function splitTableRow(line) {
  let row = line.trim();
  if (row.startsWith("|")) row = row.slice(1);
  if (row.endsWith("|")) row = row.slice(0, -1);
  return row.split("|").map((cell) => cell.trim());
}

const TABLE_SEPARATOR = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s+/;
const FENCE = /^\s*```/;

function isBlockStart(line) {
  return (
    FENCE.test(line)
    || /^\s*#{1,4}\s+/.test(line)
    || /^\s*>/.test(line)
    || /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)
    || LIST_ITEM.test(line)
  );
}

function parseBlocks(source) {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    // Fenced code blocks: used for short text diagrams, so spacing must survive.
    if (FENCE.test(line)) {
      const language = line.trim().slice(3).trim();
      const code = [];
      index += 1;
      while (index < lines.length && !FENCE.test(lines[index])) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      blocks.push({ type: "code", language, code: code.join("\n").replace(/\s+$/, "") });
      continue;
    }

    const heading = line.match(/^\s*(#{1,4})\s+(.*)$/);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length, text: heading[2].trim() });
      index += 1;
      continue;
    }

    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push({ type: "rule" });
      index += 1;
      continue;
    }

    // Pipe tables need a header row followed by a |---|---| separator row.
    if (line.includes("|") && index + 1 < lines.length && TABLE_SEPARATOR.test(lines[index + 1])) {
      const header = splitTableRow(line);
      const rows = [];
      index += 2;
      while (index < lines.length && lines[index].includes("|") && lines[index].trim()) {
        rows.push(splitTableRow(lines[index]));
        index += 1;
      }
      blocks.push({ type: "table", header, rows });
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quote = [];
      while (index < lines.length && /^\s*>/.test(lines[index])) {
        quote.push(lines[index].replace(/^\s*>\s?/, ""));
        index += 1;
      }
      blocks.push({ type: "quote", text: quote.join("\n") });
      continue;
    }

    const unordered = /^\s*[-*+]\s+/.test(line);
    const ordered = /^\s*\d+[.)]\s+/.test(line);
    if (unordered || ordered) {
      const pattern = ordered ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
      const items = [];
      while (index < lines.length) {
        const item = lines[index].match(pattern);
        if (!item) break;
        items.push(item[1]);
        index += 1;
      }
      blocks.push({ type: ordered ? "ordered" : "unordered", items });
      continue;
    }

    const paragraph = [];
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
      // A table starting mid-paragraph ends the paragraph before it.
      if (lines[index].includes("|") && index + 1 < lines.length && TABLE_SEPARATOR.test(lines[index + 1])) break;
      paragraph.push(lines[index].trim());
      index += 1;
    }
    if (paragraph.length) {
      blocks.push({ type: "paragraph", text: paragraph.join("\n") });
    } else {
      index += 1;
    }
  }
  return blocks;
}

function renderBlock(block, key) {
  switch (block.type) {
    case "code":
      return (
        <pre className="answer-code" key={key}>
          <code>{block.code}</code>
        </pre>
      );
    case "heading": {
      // The page already owns the h1, so the model's #/## land on h2 and ### on h3.
      const Tag = block.level <= 2 ? "h2" : block.level === 3 ? "h3" : "h4";
      return <Tag key={key}>{renderInline(block.text, key)}</Tag>;
    }
    case "rule":
      return <hr key={key} />;
    case "table":
      return (
        <div className="answer-table-wrap" key={key}>
          <table>
            <thead>
              <tr>
                {block.header.map((cell, cellIndex) => (
                  <th key={cellIndex}>{renderInline(cell, `${key}-h-${cellIndex}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {block.header.map((_, cellIndex) => (
                    <td key={cellIndex}>{renderInline(row[cellIndex] || "", `${key}-${rowIndex}-${cellIndex}`)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "quote":
      return <blockquote key={key}>{renderInline(block.text, key)}</blockquote>;
    case "ordered":
    case "unordered": {
      const ListTag = block.type === "ordered" ? "ol" : "ul";
      return (
        <ListTag key={key}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `${key}-${itemIndex}`)}</li>
          ))}
        </ListTag>
      );
    }
    default:
      return <p key={key}>{renderInline(block.text, key)}</p>;
  }
}

export default function AnswerMarkdown({ content }) {
  const blocks = parseBlocks(String(content || ""));
  return <div className="answer-markdown">{blocks.map(renderBlock)}</div>;
}
