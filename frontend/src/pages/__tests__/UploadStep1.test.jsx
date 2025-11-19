// frontend/src/pages/__tests__/UploadStep1.test.jsx
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import UploadStep1 from "../UploadStep1";

// --- mock react-router-dom 的 useNavigate ---
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Use a global variable to control the result returned by FileUploadAll mock.
let mockUploadResult = { jobId: "150844809.gadi-pbs" };

// --- mock FileUploadAll ---
// The onUploadComplete(mockUploadResult) method is called when the button is clicked.
vi.mock("../../components/fileUpload/FileUploadAll", () => {
  return {
    default: ({ onUploadComplete }) => (
      <button onClick={() => onUploadComplete(mockUploadResult)}>
        Mock Upload Button
      </button>
    ),
  };
});

describe("UploadStep1", () => {
  const originalAlert = window.alert;

  beforeEach(() => {
    vi.clearAllMocks();
    mockUploadResult = { jobId: "150844809.gadi-pbs" }; 
    window.alert = vi.fn();
  });

  afterEach(() => {
    window.alert = originalAlert;
  });

  it("Rendering title and description text", () => {
    render(<UploadStep1 />);

    expect(
      screen.getByText(/Welcome to PBSPulse - your HPC job analyzer/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Drop your job files here or check out your history/i)
    ).toBeInTheDocument();

    expect(screen.getByText("Mock Upload Button")).toBeInTheDocument();
  });

  it("If the upload is successful and a jobId is available, you should be redirected to the route corresponding to Step 2.", () => {
    mockUploadResult = { jobId: "150844809.gadi-pbs" };

    render(<UploadStep1 />);

    const btn = screen.getByText("Mock Upload Button");
    fireEvent.click(btn);

    expect(mockNavigate).toHaveBeenCalledWith(
      "/upload/next/150844809.gadi-pbs"
    );
    expect(window.alert).not.toHaveBeenCalled();
  });

  it("If the upload is successful but no jobId is found, an alert message should pop up.", () => {

    mockUploadResult = { foo: "bar" };

    render(<UploadStep1 />);

    const btn = screen.getByText("Mock Upload Button");
    fireEvent.click(btn);

    expect(window.alert).toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
