import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ToolCallLabel, getToolCallLabel } from "../ToolCallLabel";

// getToolCallLabel unit tests

test("getToolCallLabel returns 'Creating file' for create command", () => {
  expect(getToolCallLabel("str_replace_editor", { command: "create", path: "src/App.tsx" })).toBe("Creating file App.tsx");
});

test("getToolCallLabel returns 'Editing file' for str_replace command", () => {
  expect(getToolCallLabel("str_replace_editor", { command: "str_replace", path: "src/components/Button.tsx" })).toBe("Editing file Button.tsx");
});

test("getToolCallLabel returns 'Inserting into file' for insert command", () => {
  expect(getToolCallLabel("str_replace_editor", { command: "insert", path: "src/index.ts" })).toBe("Inserting into file index.ts");
});

test("getToolCallLabel returns 'Reading file' for view command", () => {
  expect(getToolCallLabel("str_replace_editor", { command: "view", path: "src/utils.ts" })).toBe("Reading file utils.ts");
});

test("getToolCallLabel returns 'Undoing edit' for undo_edit command", () => {
  expect(getToolCallLabel("str_replace_editor", { command: "undo_edit", path: "src/App.tsx" })).toBe("Undoing edit App.tsx");
});

test("getToolCallLabel falls back to 'Editing file' for unknown command", () => {
  expect(getToolCallLabel("str_replace_editor", { path: "src/App.tsx" })).toBe("Editing file App.tsx");
});

test("getToolCallLabel omits filename when path is absent", () => {
  expect(getToolCallLabel("str_replace_editor", { command: "create" })).toBe("Creating file");
});

test("getToolCallLabel returns 'Managing files' for file_manager", () => {
  expect(getToolCallLabel("file_manager", {})).toBe("Managing files");
});

test("getToolCallLabel returns tool name for unknown tools", () => {
  expect(getToolCallLabel("some_unknown_tool", {})).toBe("some_unknown_tool");
});

// ToolCallLabel component tests

test("ToolCallLabel shows friendly label for create command", () => {
  render(
    <ToolCallLabel
      tool={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "src/Button.tsx" },
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(screen.getByText("Creating file Button.tsx")).toBeDefined();
});

test("ToolCallLabel shows friendly label for str_replace command", () => {
  render(
    <ToolCallLabel
      tool={{
        toolName: "str_replace_editor",
        args: { command: "str_replace", path: "src/App.tsx" },
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(screen.getByText("Editing file App.tsx")).toBeDefined();
});

test("ToolCallLabel shows green dot when tool call is done", () => {
  const { container } = render(
    <ToolCallLabel
      tool={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "src/Button.tsx" },
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
});

test("ToolCallLabel shows spinner when tool call is in progress", () => {
  const { container } = render(
    <ToolCallLabel
      tool={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "src/Button.tsx" },
        state: "call",
      }}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
});

test("ToolCallLabel shows friendly label for file_manager tool", () => {
  render(
    <ToolCallLabel
      tool={{
        toolName: "file_manager",
        args: {},
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(screen.getByText("Managing files")).toBeDefined();
});
