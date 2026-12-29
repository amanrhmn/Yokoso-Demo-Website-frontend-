// @vitest-environment jsdom
import React from "react";
import { render, fireEvent } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { Button } from "../src/components/ui";
it("shared action respects disabled state", () => {
  const action = vi.fn();
  const result = render(
    <Button disabled onClick={action}>
      Reserve
    </Button>,
  );
  fireEvent.click(result.getByRole("button"));
  expect(action).not.toHaveBeenCalled();
});
