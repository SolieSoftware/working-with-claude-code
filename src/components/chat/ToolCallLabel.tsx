import { Loader2 } from "lucide-react";

interface StrReplaceArgs {
  command?: "view" | "create" | "str_replace" | "insert" | "undo_edit";
  path?: string;
}

interface ToolInvocation {
  toolName: string;
  args?: Record<string, unknown>;
  state: "call" | "partial-call" | "result";
  result?: unknown;
}

interface ToolCallLabelProps {
  tool: ToolInvocation;
}

export function getToolCallLabel(toolName: string, args?: Record<string, unknown>): string {
  if (toolName === "str_replace_editor") {
    const { command, path } = (args ?? {}) as StrReplaceArgs;
    const filename = path ? path.split("/").pop() : undefined;
    const filePart = filename ? ` ${filename}` : "";

    switch (command) {
      case "create":
        return `Creating file${filePart}`;
      case "str_replace":
        return `Editing file${filePart}`;
      case "insert":
        return `Inserting into file${filePart}`;
      case "view":
        return `Reading file${filePart}`;
      case "undo_edit":
        return `Undoing edit${filePart}`;
      default:
        return `Editing file${filePart}`;
    }
  }

  if (toolName === "file_manager") {
    return "Managing files";
  }

  return toolName;
}

export function ToolCallLabel({ tool }: ToolCallLabelProps) {
  const label = getToolCallLabel(tool.toolName, tool.args);
  const isDone = tool.state === "result" && tool.result != null;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
