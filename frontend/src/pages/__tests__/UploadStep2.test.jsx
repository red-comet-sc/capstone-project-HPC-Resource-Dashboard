import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import UploadStep2 from "../UploadStep2";

// --- mock react-router-dom ---
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ jobId: "150844809.gadi-pbs" }),
  };
});

// --- mock FileDropzone ---
vi.mock("../../components/fileUpload/FileDropzone", () => {
  return {
    default: ({ onFilesSelect }) => (
      <button
        onClick={() =>
          onFilesSelect([
            new File(["dummy"], "timeseries.log", { type: "text/plain" }),
          ])
        }
      >
        Mock Dropzone
      </button>
    ),
  };
});

// --- mock jobsAPI ---
const uploadTimeseriesMock = vi.fn();

vi.mock("../../api/client", () => {
  return {
    jobsAPI: {
      uploadTimeseries: (...args) => uploadTimeseriesMock(...args),
    },
  };
});

describe("UploadStep2", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Displays the Job ID and allows you to Skip & View directly to the Job Explorer.", async () => {
    render(<UploadStep2 />);

    // The job ID should appear in the text.
    expect(
      screen.getByText(/For Job ID:/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText("150844809.gadi-pbs")
    ).toBeInTheDocument();

    // When no file is selected, the button text should be Skip & View.
    const primaryBtn = screen.getByRole("button", { name: /Skip & View/i });
    fireEvent.click(primaryBtn);

    expect(mockNavigate).toHaveBeenCalledWith(
      "/job-explorer/150844809.gadi-pbs"
    );
  });

  it("After selecting a file via Dropzone, clicking Parse Log will invoke jobsAPI.uploadTimeseries and successfully redirect.", async () => {
    uploadTimeseriesMock.mockResolvedValueOnce({
      message: "OK",
    });

    render(<UploadStep2 />);

    // Click Mock Dropzone and select the file.
    fireEvent.click(screen.getByText("Mock Dropzone"));

    // After selecting a file, the button text should change to Parse Log.
    const parseBtn = screen.getByRole("button", { name: /Parse Log/i });
    fireEvent.click(parseBtn);

    await waitFor(() => {
      expect(uploadTimeseriesMock).toHaveBeenCalledTimes(1);
    });

    const [calledJobId, calledFile] = uploadTimeseriesMock.mock.calls[0];
    expect(calledJobId).toBe("150844809.gadi-pbs");
    expect(calledFile.name).toBe("timeseries.log");

    // After all steps are successful, you will be redirected to Job Explorer.
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        "/job-explorer/150844809.gadi-pbs"
      );
    });
  });

  it("If the upload fails, display an error message without redirecting.", async () => {
    uploadTimeseriesMock.mockRejectedValueOnce(
      new Error("Upload failed (500). Something bad.")
    );

    render(<UploadStep2 />);

    // Select file
    fireEvent.click(screen.getByText("Mock Dropzone"));

    const parseBtn = screen.getByRole("button", { name: /Parse Log/i });
    fireEvent.click(parseBtn);

    // Waiting for the results list to appear
    await waitFor(() => {
      expect(
        screen.getByText(/Upload results/i)
      ).toBeInTheDocument();
    });

    // error message
    expect(
      screen.getByText(/Upload failed \(500\)/i)
    ).toBeInTheDocument();

    // Top error message
    expect(
      screen.getByText(/Some files failed:/i)
    ).toBeInTheDocument();

    // Should not jump
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
