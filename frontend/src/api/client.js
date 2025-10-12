// frontend/src/api/client.js

/**
 * API 客户端配置
 */

// API 基础 URL - 可以通过环境变量配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

/**
 * API 错误类
 */
class APIError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

/**
 * 处理 API 响应
 */
async function handleResponse(response) {
  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.includes('application/json');

  if (!response.ok) {
    let errorData;
    if (isJson) {
      errorData = await response.json();
    } else {
      const textData = await response.text();
      errorData = { message: textData };
    }

    // 提取错误信息
    let message = 'Request failed';
    
    if (errorData.detail) {
      if (typeof errorData.detail === 'string') {
        message = errorData.detail;
      } else if (Array.isArray(errorData.detail)) {
        // FastAPI 验证错误格式
        message = errorData.detail.map(e => e.msg).join(', ');
      }
    } else if (errorData.message) {
      message = errorData.message;
    } else {
      message = `HTTP ${response.status}`;
    }

    throw new APIError(message, response.status, errorData);
  }

  // 处理成功响应
  if (response.status === 204) {
    return null; // No Content
  }

  return isJson ? await response.json() : await response.text();
}

/**
 * Jobs API
 */
export const jobsAPI = {
  /**
   * 上传 Job 文件
   * @param {File} file - PBS 日志文件
   * @param {string} projectName - 项目名称（可选）
   * @returns {Promise<Object>} 上传结果
   */
  async uploadJob(file, projectName = null) {
    const formData = new FormData();
    formData.append('file', file);
    
    // 如果提供了项目名称，添加到 FormData
    if (projectName) {
      formData.append('project_name', projectName);
    }

    const response = await fetch(`${API_BASE_URL}/jobs/upload`, {
      method: 'POST',
      body: formData,
      // 不设置 Content-Type，让浏览器自动设置 multipart/form-data
    });

    return handleResponse(response);
  },

  /**
   * 获取 Job 元数据
   * @param {string} jobId - Job ID
   * @param {boolean} formatted - 是否格式化输出
   * @returns {Promise<Object>} Job 元数据
   */
  async getJobMetadata(jobId, formatted = false) {
    const url = new URL(`${API_BASE_URL}/jobs/${jobId}/metadata`);
    if (formatted) {
      url.searchParams.append('formatted', 'true');
    }

    const response = await fetch(url);
    return handleResponse(response);
  },

  /**
   * 获取内存使用情况
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} 内存使用数据
   */
  async getMemoryUsage(jobId) {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/memory-usage`);
    return handleResponse(response);
  },

  /**
   * 获取资源浪费分析
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} 资源浪费分析数据
   */
  async getResourceWaste(jobId) {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/resource-waste-analysis`);
    return handleResponse(response);
  },

  /**
   * 获取优化建议
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} 优化建议
   */
  async getOptimizationSuggestions(jobId) {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/optimization-suggestions`);
    return handleResponse(response);
  }
};

/**
 * Health Check API
 */
export const healthAPI = {
  /**
   * 检查 API 健康状态
   * @returns {Promise<Object>} 健康状态
   */
  async check() {
    const response = await fetch(`${API_BASE_URL}/health`);
    return handleResponse(response);
  }
};

/**
 * 默认导出
 */
const apiClient = {
  jobs: jobsAPI,
  health: healthAPI,
  APIError,
  API_BASE_URL
};

export default apiClient;