import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

import AIAvatar from "./AIAvatar";
import { DARK, ORANGE } from "./chatConstants";

function renderInline(text, keyPrefix = "inline") {
  const regex =
    /(\*\*\*[\s\S]+?\*\*\*|\*\*[\s\S]+?\*\*|__[\s\S]+?__|~~[\s\S]+?~~|`[^`]+`|\*[^*\n]+\*|_[^_\n]+_)/g;

  const parts = String(text ?? "").split(regex);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;

    if (!part) return null;

    // Bold + Italic
    if (part.startsWith("***") && part.endsWith("***")) {
      return (
        <Text key={key} style={inlineStyles.boldItalic}>
          {part.slice(3, -3)}
        </Text>
      );
    }

    // Bold **
    if (
      (part.startsWith("**") && part.endsWith("**")) ||
      (part.startsWith("__") && part.endsWith("__"))
    ) {
      return (
        <Text key={key} style={inlineStyles.bold}>
          {part.slice(2, -2)}
        </Text>
      );
    }

    // Italic
    if (
      (part.startsWith("*") && part.endsWith("*")) ||
      (part.startsWith("_") && part.endsWith("_"))
    ) {
      return (
        <Text key={key} style={inlineStyles.italic}>
          {part.slice(1, -1)}
        </Text>
      );
    }

    // Strikethrough
    if (part.startsWith("~~") && part.endsWith("~~")) {
      return (
        <Text key={key} style={inlineStyles.strikethrough}>
          {part.slice(2, -2)}
        </Text>
      );
    }

    // Inline code
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <Text key={key} style={inlineStyles.inlineCode}>
          {part.slice(1, -1)}
        </Text>
      );
    }

    return <Text key={key}>{part}</Text>;
  });
}

const isHeading = (line) => /^#{1,6}\s+/.test(line);

const isDivider = (line) => /^(-{3,}|\*{3,}|_{3,})$/.test(line.trim());

const isUnorderedList = (line) => /^(\s*)[-*+]\s+/.test(line);

const isOrderedList = (line) => /^(\s*)(\d+)[.)]\s+/.test(line);

const isList = (line) => isUnorderedList(line) || isOrderedList(line);

const isQuote = (line) => /^\s*>\s?/.test(line);

const isCodeFence = (line) => line.trim().startsWith("```");

const isTableSeparator = (line) =>
  /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes("-");


function parseMarkdown(content) {
  const lines = String(content ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n");

  const blocks = [];

  let index = 0;
  let blockId = 0;

  const addBlock = (block) => {
    blocks.push({
      ...block,
      key: `block-${blockId++}`,
    });
  };

  while (index < lines.length) {
    const currentLine = lines[index];
    const trimmed = currentLine.trim();

    // Bỏ dòng trống
    if (!trimmed) {
      index++;
      continue;
    }

    // -----------------------------------------------
    // CODE BLOCK
    // -----------------------------------------------

    if (isCodeFence(trimmed)) {
      const language = trimmed.slice(3).trim();
      const codeLines = [];

      index++;

      while (index < lines.length && !isCodeFence(lines[index])) {
        codeLines.push(lines[index]);
        index++;
      }

      // Bỏ dấu ``` đóng
      if (index < lines.length) {
        index++;
      }

      addBlock({
        type: "code",
        language,
        text: codeLines.join("\n"),
      });

      continue;
    }

    // -----------------------------------------------
    // HORIZONTAL DIVIDER
    // -----------------------------------------------

    if (isDivider(trimmed)) {
      addBlock({ type: "divider" });
      index++;
      continue;
    }

    // -----------------------------------------------
    // HEADING
    // -----------------------------------------------

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);

    if (headingMatch) {
      addBlock({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2],
      });

      index++;
      continue;
    }

    // -----------------------------------------------
    // BLOCKQUOTE
    // -----------------------------------------------

    if (isQuote(trimmed)) {
      const quoteLines = [];

      while (index < lines.length && isQuote(lines[index])) {
        quoteLines.push(lines[index].trim().replace(/^>\s?/, ""));
        index++;
      }

      addBlock({
        type: "quote",
        text: quoteLines.join("\n"),
      });

      continue;
    }

    // -----------------------------------------------
    // TABLE
    // -----------------------------------------------

    if (
      trimmed.includes("|") &&
      index + 1 < lines.length &&
      isTableSeparator(lines[index + 1])
    ) {
      const parseCells = (row) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = parseCells(trimmed);

      index += 2;

      const rows = [];

      while (
        index < lines.length &&
        lines[index].trim().includes("|") &&
        lines[index].trim() !== ""
      ) {
        rows.push(parseCells(lines[index]));
        index++;
      }

      addBlock({
        type: "table",
        headers,
        rows,
      });

      continue;
    }

    // -----------------------------------------------
    // LIST
    // -----------------------------------------------

    if (isList(currentLine)) {
      const items = [];

      while (index < lines.length && isList(lines[index])) {
        const line = lines[index];

        const orderedMatch = line.match(/^(\s*)(\d+)[.)]\s+(.+)$/);
        const unorderedMatch = line.match(/^(\s*)[-*+]\s+(.+)$/);

        if (orderedMatch) {
          items.push({
            type: "ordered",
            number: Number(orderedMatch[2]),
            indent: orderedMatch[1].length,
            text: orderedMatch[3],
          });
        } else if (unorderedMatch) {
          items.push({
            type: "unordered",
            indent: unorderedMatch[1].length,
            text: unorderedMatch[2],
          });
        }

        index++;
      }

      addBlock({
        type: "list",
        items,
      });

      continue;
    }

    // -----------------------------------------------
    // PARAGRAPH
    // -----------------------------------------------

    const paragraphLines = [];

    while (index < lines.length) {
      const line = lines[index];
      const lineTrimmed = line.trim();

      if (!lineTrimmed) {
        index++;
        break;
      }

      if (
        isCodeFence(lineTrimmed) ||
        isDivider(lineTrimmed) ||
        isHeading(lineTrimmed) ||
        isQuote(lineTrimmed) ||
        isList(line) ||
        (lineTrimmed.includes("|") &&
          index + 1 < lines.length &&
          isTableSeparator(lines[index + 1]))
      ) {
        break;
      }

      paragraphLines.push(lineTrimmed);
      index++;
    }

    if (paragraphLines.length > 0) {
      addBlock({
        type: "paragraph",
        text: paragraphLines.join("\n"),
      });
    }
  }

  return blocks;
}

function MarkdownList({ items, blockKey }) {
  return (
    <View style={markdownStyles.listContainer}>
      {items.map((item, index) => {
        const isOrdered = item.type === "ordered";

        return (
          <View
            key={`${blockKey}-${index}`}
            style={[
              markdownStyles.listRow,
              { marginLeft: Math.min(item.indent, 8) * 3 },
            ]}
          >
            <Text
              style={[
                markdownStyles.listMarker,
                isOrdered && markdownStyles.orderedMarker,
              ]}
            >
              {isOrdered ? `${item.number}.` : "•"}
            </Text>

            <Text style={markdownStyles.listText}>
              {renderInline(item.text, `${blockKey}-${index}`)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function MarkdownTable({ headers, rows }) {
  return (
    <ScrollView
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      style={markdownStyles.tableScroll}
    >
      <View style={markdownStyles.table}>
        <View style={markdownStyles.tableRow}>
          {headers.map((cell, index) => (
            <View
              key={`header-${index}`}
              style={markdownStyles.tableHeaderCell}
            >
              <Text style={markdownStyles.tableHeaderText}>
                {renderInline(cell, `header-${index}`)}
              </Text>
            </View>
          ))}
        </View>

        {rows.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={markdownStyles.tableRow}>
            {headers.map((_, colIndex) => (
              <View
                key={`cell-${rowIndex}-${colIndex}`}
                style={markdownStyles.tableCell}
              >
                <Text style={markdownStyles.tableCellText}>
                  {renderInline(
                    row[colIndex] ?? "",
                    `cell-${rowIndex}-${colIndex}`,
                  )}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function MarkdownContent({ content }) {
  const blocks = useMemo(() => parseMarkdown(content), [content]);

  return (
    <View style={markdownStyles.container}>
      {blocks.map((block) => {
        // Paragraph
        if (block.type === "paragraph") {
          return (
            <Text key={block.key} style={markdownStyles.paragraph}>
              {renderInline(block.text, block.key)}
            </Text>
          );
        }

        // Heading
        if (block.type === "heading") {
          return (
            <Text
              key={block.key}
              style={[
                markdownStyles.heading,
                markdownStyles[`heading${block.level}`],
              ]}
            >
              {renderInline(block.text, block.key)}
            </Text>
          );
        }

        // Divider
        if (block.type === "divider") {
          return <View key={block.key} style={markdownStyles.divider} />;
        }

        // Code block
        if (block.type === "code") {
          return (
            <View key={block.key} style={markdownStyles.codeContainer}>
              {!!block.language && (
                <Text style={markdownStyles.codeLanguage}>
                  {block.language.toUpperCase()}
                </Text>
              )}

              <ScrollView
                horizontal
                nestedScrollEnabled
                showsHorizontalScrollIndicator={false}
              >
                <Text style={markdownStyles.codeText}>{block.text}</Text>
              </ScrollView>
            </View>
          );
        }

        // Blockquote
        if (block.type === "quote") {
          return (
            <View key={block.key} style={markdownStyles.quote}>
              <Text style={markdownStyles.quoteText}>
                {renderInline(block.text, block.key)}
              </Text>
            </View>
          );
        }

        // List
        if (block.type === "list") {
          return (
            <MarkdownList
              key={block.key}
              items={block.items}
              blockKey={block.key}
            />
          );
        }

        // Table
        if (block.type === "table") {
          return (
            <MarkdownTable
              key={block.key}
              headers={block.headers}
              rows={block.rows}
            />
          );
        }

        return null;
      })}
    </View>
  );
}

export default function MessageItem({ item }) {
  const isUser = item.sender === "user";

  // Hỗ trợ một số tên field nội dung thường gặp
  const messageText = String(item.text ?? item.content ?? item.message ?? "");

  return (
    <View style={[styles.row, isUser && styles.userRow]}>
      {!isUser && <AIAvatar size={34} />}

      <View style={[styles.content, isUser && styles.userContent]}>
        {!isUser && <Text style={styles.senderName}>AI KINGTECH</Text>}

        <View
          style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}
        >
          {isUser ? (
            <Text style={styles.userText}>{messageText}</Text>
          ) : (
            <MarkdownContent content={messageText} />
          )}
        </View>

        {!!item.time && (
          <Text style={[styles.time, isUser && styles.userTime]}>
            {item.time}
          </Text>
        )}
      </View>
    </View>
  );
}

const inlineStyles = StyleSheet.create({
  bold: {
    fontWeight: "800",
    color: "#222222",
  },

  italic: {
    fontStyle: "italic",
  },

  boldItalic: {
    fontWeight: "800",
    fontStyle: "italic",
    color: "#222222",
  },

  strikethrough: {
    textDecorationLine: "line-through",
  },

  inlineCode: {
    fontFamily: "monospace",
    fontSize: 12,
    color: "#D9480F",
    backgroundColor: "#FFF0E6",
  },
});

const markdownStyles = StyleSheet.create({
  container: {
    width: "100%",
    flexShrink: 1,
  },

  paragraph: {
    color: DARK,
    fontSize: 13,
    lineHeight: 22,
    marginBottom: 10,
    flexShrink: 1,
  },

  heading: {
    color: "#222222",
    fontWeight: "800",
    marginTop: 9,
    marginBottom: 8,
  },

  heading1: {
    fontSize: 20,
    lineHeight: 28,
  },

  heading2: {
    fontSize: 18,
    lineHeight: 26,
  },

  heading3: {
    fontSize: 16,
    lineHeight: 24,
    color: ORANGE,
  },

  heading4: {
    fontSize: 15,
    lineHeight: 22,
  },

  heading5: {
    fontSize: 14,
    lineHeight: 21,
  },

  heading6: {
    fontSize: 13,
    lineHeight: 20,
    color: "#666666",
  },

  divider: {
    height: 1,
    backgroundColor: "#E8E8E8",
    marginVertical: 11,
  },

  listContainer: {
    marginBottom: 11,
    width: "100%",
  },

  listRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 7,
    width: "100%",
  },

  listMarker: {
    width: 20,
    color: ORANGE,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "800",
  },

  orderedMarker: {
    fontSize: 13,
  },

  listText: {
    flex: 1,
    flexShrink: 1,
    color: DARK,
    fontSize: 13,
    lineHeight: 22,
  },

  quote: {
    backgroundColor: "#FFF5ED",
    borderLeftWidth: 3,
    borderLeftColor: ORANGE,
    paddingHorizontal: 11,
    paddingVertical: 9,
    marginBottom: 10,
    borderRadius: 6,
  },

  quoteText: {
    color: "#666666",
    fontSize: 13,
    lineHeight: 22,
    fontStyle: "italic",
  },

  codeContainer: {
    backgroundColor: "#252525",
    borderRadius: 9,
    padding: 11,
    marginBottom: 11,
    width: "100%",
  },

  codeLanguage: {
    color: "#FFB27A",
    fontSize: 10,
    fontWeight: "800",
    marginBottom: 8,
  },

  codeText: {
    color: "#F1F1F1",
    fontSize: 11,
    lineHeight: 19,
    fontFamily: "monospace",
  },

  tableScroll: {
    marginBottom: 11,
    maxWidth: "100%",
  },

  table: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 7,
    overflow: "hidden",
  },

  tableRow: {
    flexDirection: "row",
  },

  tableHeaderCell: {
    minWidth: 95,
    maxWidth: 180,
    padding: 9,
    backgroundColor: "#FFF0E6",
    borderWidth: 0.5,
    borderColor: "#E5E5E5",
  },

  tableHeaderText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#333333",
  },

  tableCell: {
    minWidth: 95,
    maxWidth: 180,
    padding: 9,
    borderWidth: 0.5,
    borderColor: "#E5E5E5",
  },

  tableCellText: {
    fontSize: 12,
    lineHeight: 19,
    color: DARK,
  },
});

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 18,
  },

  userRow: {
    justifyContent: "flex-end",
  },

  content: {
    maxWidth: "82%",
    minWidth: 0,
    flexShrink: 1,
    alignItems: "flex-start",
  },

  userContent: {
    alignItems: "flex-end",
  },

  senderName: {
    fontSize: 10,
    color: ORANGE,
    fontWeight: "800",
    marginBottom: 6,
    marginLeft: 3,
  },

  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 17,
    maxWidth: "100%",
    flexShrink: 1,
  },

  aiBubble: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },

  userBubble: {
    backgroundColor: ORANGE,
    borderTopRightRadius: 4,
  },

  userText: {
    fontSize: 13,
    color: "#FFFFFF",
    lineHeight: 21,
  },

  time: {
    fontSize: 10,
    color: "#A5A5A5",
    marginTop: 5,
    marginLeft: 3,
  },

  userTime: {
    marginRight: 3,
  },
});
