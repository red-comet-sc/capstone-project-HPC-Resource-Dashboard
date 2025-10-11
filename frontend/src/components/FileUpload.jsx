import React, { useState, useRef } from 'react';
import { Upload, X, CheckCircle, AlertCircle, FileText, File } from 'lucide-react';

/**
 * FileUpload Component
 * Dual-entry file upload component, supports different file format validation
 * 
 * @param {Object} props
 * @param {Function} props.onUploadComplete - Callback function when upload is complete
 * @param {Function} props.onUploadError - Callback function when upload fails
 * @param {number} props.maxFileSize - Maximum file size (bytes), default 200MB
 */
const FileUpload = ({ 
  onUploadComplete = null,
  onUploadError = null,
  maxFileSize = 200 * 1024 * 1024 // 200MB
}) => {
  // State management
  const [jobScriptFile, setJobScriptFile] = useState(null); // Job Metadata Snapshot
  const [outputFiles, setOutputFiles] = useState([]); // Job Output & Performance Logs file list
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errors, setErrors] = useState({ jobScript: '', output: '' });
  const [dragActive, setDragActive] = useState({ jobScript: false, output: false });

  // Refs
  const jobScriptInputRef = useRef(null);
  const outputInputRef = useRef(null);

  /**
   * Validate Job Metadata Snapshot format (must be .txt)
   */
  const validateJobScriptFile = (file) => {
  // Check file extension
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.txt')) {
      return {
        valid: false,
        error: 'Job Metadata Snapshot must be in .txt format'
      };
    }

  // Check file size
    if (file.size > maxFileSize) {
      return {
        valid: false,
        error: `File size exceeds maximum limit of ${(maxFileSize / 1024 / 1024).toFixed(0)}MB`
      };
    }

    return { valid: true, error: '' };
  };

  /**
   * Validate Output file format (.log, .txt, .o<jobid>)
   */
  const validateOutputFile = (file) => {
    const fileName = file.name.toLowerCase();
    
  // Check extension
    const validExtensions = ['.log', '.txt'];
    const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
    
  // Check .o<jobid> format (e.g., job.sh.o150844809)
    const jobIdPattern = /\.o\d+$/i;
    const hasJobIdFormat = jobIdPattern.test(fileName);

    if (!hasValidExtension && !hasJobIdFormat) {
      return {
        valid: false,
        error: 'Output file must be in .log, .txt, or .o<jobid> format'
      };
    }

  // Check file size
    if (file.size > maxFileSize) {
      return {
        valid: false,
        error: `File size exceeds maximum limit of ${(maxFileSize / 1024 / 1024).toFixed(0)}MB`
      };
    }

    return { valid: true, error: '' };
  };

  /**
   * Format file size for display
   */
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  /**
   * Handle Job Metadata Snapshot (.txt) selection
   */
  const handleJobScriptSelect = (files) => {
    if (!files || files.length === 0) return;

  const file = files[0]; // Only take the first file
    const validation = validateJobScriptFile(file);

    if (!validation.valid) {
      setErrors(prev => ({ ...prev, jobScript: validation.error }));
      return;
    }

    setJobScriptFile({
      id: Date.now(),
      file: file,
      name: file.name,
      size: file.size,
      status: 'ready'
    });
    setErrors(prev => ({ ...prev, jobScript: '' }));
  };

  /**
   * Handle Output file selection (supports multiple files)
   */
  const handleOutputFilesSelect = (files) => {
    if (!files || files.length === 0) return;

    const newFiles = [];
    const errorMessages = [];

    Array.from(files).forEach(file => {
      const validation = validateOutputFile(file);
      
      if (validation.valid) {
  // Check if a file with the same name already exists
        const isDuplicate = outputFiles.some(f => f.name === file.name);
        if (!isDuplicate) {
          newFiles.push({
            id: Date.now() + Math.random(),
            file: file,
            name: file.name,
            size: file.size,
            status: 'ready'
          });
        }
      } else {
        errorMessages.push(`${file.name}: ${validation.error}`);
      }
    });

    if (newFiles.length > 0) {
      setOutputFiles(prev => [...prev, ...newFiles]);
      setErrors(prev => ({ ...prev, output: '' }));
    }

    if (errorMessages.length > 0) {
      setErrors(prev => ({ 
        ...prev, 
        output: errorMessages.join('; ') 
      }));
    }
  };

  /**
   * Remove Job Metadata Snapshot
   */
  const removeJobScriptFile = () => {
    setJobScriptFile(null);
    setErrors(prev => ({ ...prev, jobScript: '' }));
  };

  /**
   * Remove Output file
   */
  const removeOutputFile = (fileId) => {
    setOutputFiles(prev => prev.filter(f => f.id !== fileId));
    if (outputFiles.length <= 1) {
      setErrors(prev => ({ ...prev, output: '' }));
    }
  };

  /**
   * Handle drag events
   */
  const handleDrag = (e, uploadType) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(prev => ({ ...prev, [uploadType]: true }));
    } else if (e.type === "dragleave") {
      setDragActive(prev => ({ ...prev, [uploadType]: false }));
    }
  };

  /**
   * Handle file drop
   */
  const handleDrop = (e, uploadType) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(prev => ({ ...prev, [uploadType]: false }));
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      if (uploadType === 'jobScript') {
        handleJobScriptSelect(e.dataTransfer.files);
      } else {
        handleOutputFilesSelect(e.dataTransfer.files);
      }
    }
  };

  /**
   * Handle upload
   */
  const handleUpload = async () => {
  // Validate required files
    if (!jobScriptFile) {
      setErrors(prev => ({ ...prev, jobScript: 'Job Metadata Snapshot is required' }));
      return;
    }

    // Job Output & Performance Logs is optional and does not require verification
    // if (outputFiles.length === 0) {
    //   setErrors(prev => ({ ...prev, output: 'At least one output file is required' }));
    //   return;
    // }

    setUploading(true);
    setUploadProgress(0);

    try {
  // Prepare FormData
      const formData = new FormData();
      formData.append('job_script', jobScriptFile.file);
      
      outputFiles.forEach((fileItem, index) => {
        formData.append('output_files', fileItem.file);
      });

  // Simulate upload progress (should use real upload progress in actual project)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

  // Replace this with actual API call
      // const response = await fetch('/api/imports', {
      //   method: 'POST',
      //   body: formData
      // });

  // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      clearInterval(progressInterval);
      setUploadProgress(100);

  // Upload successful
      setTimeout(() => {
        setUploading(false);
        if (onUploadComplete) {
          onUploadComplete({
            jobScript: jobScriptFile,
            outputFiles: outputFiles
          });
        }
      }, 500);

    } catch (error) {
      setUploading(false);
      setUploadProgress(0);
      
  const errorMessage = error.message || 'Upload failed. Please try again.';
      setErrors(prev => ({ 
        ...prev, 
        jobScript: errorMessage 
      }));
      
      if (onUploadError) {
        onUploadError(error);
      }
    }
  };

  /**
   * Cancel upload
   */
  const handleCancel = () => {
    setJobScriptFile(null);
    setOutputFiles([]);
    setErrors({ jobScript: '', output: '' });
    setUploadProgress(0);
  };

  // If uploading, show progress UI
  if (uploading) {
    return (
      <div className="file-upload-progress">
        <div className="file-upload-progress-content">
          <div className="spinner mb-4"></div>
          <h3 className="text-lg font-semibold mb-2">Analyzing Your Job Files...</h3>
          <p className="text-gray-600 mb-4">
            Please wait while we process your files
          </p>
          <div className="file-upload-progress-bar">
            <div 
              className="file-upload-progress-bar-fill"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">{uploadProgress}% Complete</p>
        </div>
      </div>
    );
  }

  return (
    <div className="file-upload-container">
  {/* Job Metadata Snapshot upload area */}
      <div className="file-upload-section">
        <div className="file-upload-section-header">
          <FileText size={20} className="text-purple-600" />
          <div>
            <h3 className="file-upload-section-title">
              Job Metadata Snapshot
              <span className="text-red-500 ml-1">*</span>
            </h3>
            <p className="file-upload-section-subtitle">
              Required format: <code>.txt</code>
            </p>
          </div>
        </div>

        {!jobScriptFile ? (
          <div
            className={`file-upload-dropzone ${
              dragActive.jobScript ? 'file-upload-dropzone-active' : ''
            } ${errors.jobScript ? 'file-upload-dropzone-error' : ''}`}
            onDragEnter={(e) => handleDrag(e, 'jobScript')}
            onDragLeave={(e) => handleDrag(e, 'jobScript')}
            onDragOver={(e) => handleDrag(e, 'jobScript')}
            onDrop={(e) => handleDrop(e, 'jobScript')}
          >
            <Upload size={32} className="text-gray-400 mb-3" />
            <button
              onClick={() => jobScriptInputRef.current?.click()}
              className="btn btn-secondary mb-2"
            >
              Select File
            </button>
            <p className="text-sm text-gray-600">or drag and drop</p>
            <p className="text-xs text-gray-500 mt-2">
              Max file size: {(maxFileSize / 1024 / 1024).toFixed(0)}MB
            </p>
            <input
              ref={jobScriptInputRef}
              type="file"
              accept=".txt"
              onChange={(e) => handleJobScriptSelect(e.target.files)}
              className="hidden"
            />
          </div>
        ) : (
          <div className="file-upload-file-item">
            <div className="file-upload-file-icon">
              <FileText size={20} className="text-purple-600" />
            </div>
            <div className="file-upload-file-info">
              <p className="file-upload-file-name">{jobScriptFile.name}</p>
              <p className="file-upload-file-size">
                {formatFileSize(jobScriptFile.size)}
              </p>
            </div>
            <button
              onClick={removeJobScriptFile}
              className="file-upload-file-remove"
              title="Remove file"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {errors.jobScript && (
          <div className="file-upload-error">
            <AlertCircle size={16} />
            <span>{errors.jobScript}</span>
          </div>
        )}
      </div>

  {/* Job Output & Performance Logs upload area */}
      <div className="file-upload-section">
        <div className="file-upload-section-header">
          <File size={20} className="text-blue-600" />
          <div>
            <h3 className="file-upload-section-title">
              Job Output & Performance Logs
              <span className="text-gray-500 ml-2 text-sm font-normal">(Optional)</span>
            </h3>
            <p className="file-upload-section-subtitle">
              Accepted formats: <code>.log</code>, <code>.txt</code>, <code>.o&lt;jobid&gt;</code>
            </p>
          </div>
        </div>

        <div
          className={`file-upload-dropzone ${
            dragActive.output ? 'file-upload-dropzone-active' : ''
          } ${errors.output ? 'file-upload-dropzone-error' : ''}`}
          onDragEnter={(e) => handleDrag(e, 'output')}
          onDragLeave={(e) => handleDrag(e, 'output')}
          onDragOver={(e) => handleDrag(e, 'output')}
          onDrop={(e) => handleDrop(e, 'output')}
        >
          <Upload size={32} className="text-gray-400 mb-3" />
          <button
            onClick={() => outputInputRef.current?.click()}
            className="btn btn-secondary mb-2"
          >
            Select Files
          </button>
          <p className="text-sm text-gray-600">or drag and drop</p>
          <p className="text-xs text-gray-500 mt-2">
            Multiple files allowed • Max {(maxFileSize / 1024 / 1024).toFixed(0)}MB each
          </p>
          <input
            ref={outputInputRef}
            type="file"
            multiple
            accept=".log,.txt,.o*"
            onChange={(e) => handleOutputFilesSelect(e.target.files)}
            className="hidden"
          />
        </div>

        {outputFiles.length > 0 && (
          <div className="file-upload-file-list">
            {outputFiles.map((fileItem) => (
              <div key={fileItem.id} className="file-upload-file-item">
                <div className="file-upload-file-icon">
                  <File size={20} className="text-blue-600" />
                </div>
                <div className="file-upload-file-info">
                  <p className="file-upload-file-name">{fileItem.name}</p>
                  <p className="file-upload-file-size">
                    {formatFileSize(fileItem.size)}
                  </p>
                </div>
                <button
                  onClick={() => removeOutputFile(fileItem.id)}
                  className="file-upload-file-remove"
                  title="Remove file"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
            
            <button
              onClick={() => outputInputRef.current?.click()}
              className="file-upload-add-more-btn"
            >
              <Upload size={16} />
              Add More Files
            </button>
          </div>
        )}

        {errors.output && (
          <div className="file-upload-error">
            <AlertCircle size={16} />
            <span>{errors.output}</span>
          </div>
        )}
      </div>

  {/* Action buttons */}
      <div className="file-upload-actions">
        <button
          onClick={handleCancel}
          className="btn btn-secondary"
          disabled={!jobScriptFile && outputFiles.length === 0}
        >
          Cancel
        </button>
        <button
          onClick={handleUpload}
          className="btn btn-primary"
          disabled={!jobScriptFile}
        >
          <Upload size={18} />
          Parse Files
        </button>
      </div>

  {/* File format instructions */}
      <div className="file-upload-help">
        <h4 className="file-upload-help-title">File Format Requirements:</h4>
        <ul className="file-upload-help-list">
          <li>
            <CheckCircle size={14} className="text-green-600" />
            <span><strong>Job Metadata Snapshot:</strong> Must be in <code>.txt</code> format</span>
          </li>
          <li>
            <CheckCircle size={14} className="text-green-600" />
            <span>
              <strong>Job Output & Performance Logs:</strong> Must be in <code>.log</code>, <code>.txt</code>, 
              or <code>.o&lt;jobid&gt;</code> format (e.g., <code>job.sh.o150844809</code>)
            </span>
          </li>
          <li>
            <CheckCircle size={14} className="text-green-600" />
            <span>Maximum file size: {(maxFileSize / 1024 / 1024).toFixed(0)}MB per file</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default FileUpload;