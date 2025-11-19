// frontend/src/pages/__tests__/ExportPage.test.jsx
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import ExportPage from "../ExportPage";

// --- mock api/client ---
const listRecentMock = vi.fn();

vi.mock("../../api/client", () => {
  return {
    jobsAPI: {
      listRecent: (...args) => listRecentMock(...args),
    },
  };
});

// --- mock RBreadCrumb ---
vi.mock("../../components/reusables/RBreadCrumb", () => ({
  default: ({ items }) => (
    <nav data-testid="breadcrumb-mock">
      {items.map((it) => it.name).join(" / ")}
    </nav>
  ),
}));

describe("ExportPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listRecentMock.mockResolvedValue([]);
  });

  it("The default rendering mode is Job Explorer + Enter Job ID, which includes an input box and a button.", () => {
    render(<ExportPage />);

    // Header
    expect(screen.getByText(/PDF Export/i)).toBeInTheDocument();

    // Target view buttons
    expect(screen.getByText(/Job Details Page/i)).toBeInTheDocument();
    expect(screen.getByText(/Jobs Comparison Page/i)).toBeInTheDocument();

    // Mode toggle buttons: Multiple buttons are allowed, and they can have the same name, as long as there is at least one.
    const enterButtons = screen.getAllByRole("button", {
      name: /Enter Job ID/i,
    });
    const selectButtons = screen.getAllByRole("button", {
      name: /Select from Table/i,
    });
    expect(enterButtons.length).toBeGreaterThan(0);
    expect(selectButtons.length).toBeGreaterThan(0);

    // Input box + Preview & Print buttons
    expect(
      screen.getByPlaceholderText(/e.g. 150844809.gadi-pbs/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Preview & Print/i })
    ).toBeInTheDocument();
  });

  it("Clicking Preview & Print without entering a Job ID should result in a validation error.", () => {
    render(<ExportPage />);

    const printBtn = screen.getByRole("button", { name: /Preview & Print/i });
    fireEvent.click(printBtn);

    expect(
      screen.getByText(/Please enter or select a Job ID./i)
    ).toBeInTheDocument();
  });

  it("After entering the Job ID, a correct preview URL should be generated.", () => {
    render(<ExportPage />);

    const input = screen.getByPlaceholderText(/e.g. 150844809.gadi-pbs/i);
    fireEvent.change(input, { target: { value: "150844809.gadi-pbs" } });

    const previewInput = screen.getByDisplayValue((value) =>
      value.includes("/job-explorer/150844809.gadi-pbs")
    );
    expect(previewInput).toBeInTheDocument();
    expect(previewInput.value).toMatch(/\?print=1/);
  });

  it("In Job Comparison mode, if two IDs are the same, an error should be reported; otherwise, a URL should be generated.", () => {
    render(<ExportPage />);

    // Switch to Job Comparison mode
    const [comparisonBtn] = screen.getAllByRole("button", {
      name: /Jobs Comparison Page/i,
    });
    fireEvent.click(comparisonBtn);

    const inputA = screen.getByPlaceholderText(/Job A ID/i);
    const inputB = screen.getByPlaceholderText(/Job B ID/i);

    // 1) Same ID -> Error message
    fireEvent.change(inputA, { target: { value: "job-1" } });
    fireEvent.change(inputB, { target: { value: "job-1" } });

    const printBtn = screen.getByRole("button", { name: /Preview & Print/i });
    fireEvent.click(printBtn);

    expect(
      screen.getByText(/two Job IDs for comparison must be different/i)
    ).toBeInTheDocument();

    // 2) Different IDs -> Generate URL
    fireEvent.change(inputB, { target: { value: "job-2" } });

    const previewInput = screen.getByDisplayValue(
      (value) =>
        value.includes("/jobs/compare/job-1/job-2") &&
        value.includes("?print=1")
    );
    expect(previewInput).toBeInTheDocument();
  });

  it("When switching to Select from Table mode, jobsAPI.listRecent is called.", async () => {
    render(<ExportPage />);

    const [selectBtn] = screen.getAllByRole("button", {
      name: /Select from Table/i,
    });
    fireEvent.click(selectBtn);

    await waitFor(() => {
      expect(listRecentMock).toHaveBeenCalled();
    });
  });
});
