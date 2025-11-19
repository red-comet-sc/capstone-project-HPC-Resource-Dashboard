import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import SettingsPage from "../SettingsPage";

// --- mock api/client ---
const deleteJobMock = vi.fn();
const listRecentMock = vi.fn();

vi.mock("../../api/client", () => {
  return {
    default: {
      jobs: {
        deleteJob: (...args) => deleteJobMock(...args),
      },
    },
    jobsAPI: {
      listRecent: (...args) => listRecentMock(...args),
    },
  };
});

// --- mock FilterDropdown ---
vi.mock("../../components/jobListingsTable/FilterDropdown", () => ({
  FilterDropdown: ({ value, options, onChange, disabled }) => (
    <select
      data-testid="limit-select"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  ),
}));

// --- mock RBreadCrumb ---
vi.mock("../../components/reusables/RBreadCrumb", () => ({
  default: ({ items }) => (
    <nav data-testid="breadcrumb-mock">
      {items.map((i) => i.name).join(" / ")}
    </nav>
  ),
}));

describe("SettingsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listRecentMock.mockResolvedValue([]);
  });

  it("Recent jobs will be retrieved when you enter the page.", async () => {
    render(<SettingsPage />);

    await waitFor(() => {
      expect(listRecentMock).toHaveBeenCalled();
    });
  });

  it("In Select from Table mode, you can select a Job, adjust the limit, and successfully delete it.", async () => {
    // The first request returns an optional job.
    listRecentMock.mockResolvedValueOnce([
      {
        id: "job-1",
        info: {
          job_name: "Test Job",
          project: "proj",
          resources: { ncpus: 4, mem_bytes: "16GB" },
          upload_time: "2024-01-01T00:00:00Z",
          overall_level: "Low",
        },
      },
    ]);

    deleteJobMock.mockResolvedValueOnce({});

    render(<SettingsPage />);

    const selectBtn = screen.getByRole("button", {
      name: /Select from Table/i,
    });
    fireEvent.click(selectBtn);

    await waitFor(() => {
      expect(screen.getByText("job-1")).toBeInTheDocument();
    });

    const radios = screen.getAllByRole("radio");
    fireEvent.click(radios[0]);

    const confirmCheckbox = screen.getByRole("checkbox");
    fireEvent.click(confirmCheckbox);

    const deleteBtn = screen.getByRole("button", {
      name: /Delete selected job/i,
    });
    await waitFor(() => {
      expect(deleteBtn).toBeEnabled();
    });

    fireEvent.click(deleteBtn);

    await waitFor(() => {
      expect(deleteJobMock).toHaveBeenCalledWith("job-1");
    });

    // Verification successful banner
    await waitFor(() => {
      expect(
        screen.getByText((text) => /deleted/i.test(text))
      ).toBeInTheDocument();
    });

    // Modify limit
    const limitSelect = screen.getByTestId("limit-select");
    fireEvent.change(limitSelect, { target: { value: "5" } });

    await waitFor(() => {
      // Three calls: Mount -> Delete Success Refresh -> Limit Change
      expect(listRecentMock).toHaveBeenCalledTimes(3);
    });
  });

  it("In Select from Table mode, display an error banner when deletion fails.", async () => {
    listRecentMock.mockResolvedValueOnce([
      {
        id: "job-2",
        info: {
          job_name: "Test Job 2",
          project: "proj2",
          resources: { ncpus: 8, mem_bytes: "32GB" },
          upload_time: "2024-01-02T00:00:00Z",
          overall_level: "High",
        },
      },
    ]);

    const mockErrorMsg = "Delete failed (mock)";
    deleteJobMock.mockRejectedValueOnce(new Error(mockErrorMsg));

    render(<SettingsPage />);

    const selectBtn = screen.getByRole("button", {
      name: /Select from Table/i,
    });
    fireEvent.click(selectBtn);

    await waitFor(() => {
      expect(screen.getByText("job-2")).toBeInTheDocument();
    });

    const radios = screen.getAllByRole("radio");
    fireEvent.click(radios[0]);

    const confirmCheckbox = screen.getByRole("checkbox");
    fireEvent.click(confirmCheckbox);

    const deleteBtn = screen.getByRole("button", {
      name: /Delete selected job/i,
    });
    await waitFor(() => {
      expect(deleteBtn).toBeEnabled();
    });

    fireEvent.click(deleteBtn);

    await waitFor(() => {
      expect(deleteJobMock).toHaveBeenCalledWith("job-2");
    });

    // Verification failed banner
    await waitFor(() => {
      expect(
        screen.getByText((content) => content.includes(mockErrorMsg))
      ).toBeInTheDocument();
    });
  });
});