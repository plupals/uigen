import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

test("shows friendly label for str_replace_editor", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: {},
    state: "result",
    result: "Success",
  };

  render(<ToolInvocationBadge toolInvocation={toolInvocation} />);

  expect(screen.getByText("Writing code")).toBeDefined();
});

test("shows friendly label for file_manager", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "1",
    toolName: "file_manager",
    args: {},
    state: "result",
    result: "Success",
  };

  render(<ToolInvocationBadge toolInvocation={toolInvocation} />);

  expect(screen.getByText("Managing files")).toBeDefined();
});

test("falls back to raw tool name for unknown tools", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "1",
    toolName: "some_unknown_tool",
    args: {},
    state: "result",
    result: "Success",
  };

  render(<ToolInvocationBadge toolInvocation={toolInvocation} />);

  expect(screen.getByText("some_unknown_tool")).toBeDefined();
});

test("shows spinner when tool is in progress", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: {},
    state: "call",
  };

  const { container } = render(<ToolInvocationBadge toolInvocation={toolInvocation} />);

  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(screen.getByText("Writing code")).toBeDefined();
});

test("shows green dot when tool has completed", () => {
  const toolInvocation: ToolInvocation = {
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: {},
    state: "result",
    result: "Success",
  };

  const { container } = render(<ToolInvocationBadge toolInvocation={toolInvocation} />);

  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});
