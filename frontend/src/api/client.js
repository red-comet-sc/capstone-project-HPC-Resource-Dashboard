// frontend/src/api/client.js

/**
 * API 客户端配置
 */

// API 基础 URL - 可以通过环境变量配置
function resolveApiBase() {
  const raw = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  // 已是 http/https 绝对地址，直接用
  if (/^https?:\/\//i.test(raw)) return raw.replace(/\/+$/, '');
  // 相对路径（如 /api 或 api），拼上当前站点的 origin
  const rel = raw.startsWith('/') ? raw : `/${raw}`;
  return `${window.location.origin}${rel}`.replace(/\/+$/, '');
}
const API_BASE_URL = resolveApiBase();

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
   * @param {Object} options - 其他选项
   * @param {boolean} options.preferReturnMinimal - 设置 Prefer: return=minimal
   * @returns {Promise<Object>} 上传结果
   */
  async uploadJob(file, projectName = null, options = {}) {
    const formData = new FormData();
    formData.append('file', file);
    
    // 如果提供了项目名称，添加到 FormData
    if (projectName) {
      formData.append('project_name', projectName);
    }

    const headers = {};
    if (options.preferReturnMinimal) {
      headers['Prefer'] = 'return=minimal';
    }

    const response = await fetch(`${API_BASE_URL}/jobs/upload`, {
      method: 'POST',
      body: formData,
      // 不设置 Content-Type，让浏览器自动设置 multipart/form-data
      headers,
    });

    return handleResponse(response);
  },

  /**
   * 上传作业的额外产物（日志/输出等）
   * @param {string} jobId
   * @param {File[]} files
   * @param {Object} options
   * @param {'artifacts'|'logs'|'outputs'|'files'|'upload'} [options.endpoint='artifacts'] - 形如 /jobs/{id}/{endpoint}
   * @param {string} [options.rawPath] - 完整自定义路径（相对 API_BASE_URL，例如 'jobs/artifacts?job_id=123'）
  */
  async uploadArtifacts(jobId, files, options = {}) {
    const { endpoint = 'artifacts', rawPath } = options;
    const form = new FormData();
    files.forEach((f) => form.append('files', f));

    let url;
    if (rawPath) {
      // 完整自定义路径（相对 API_BASE_URL）
      url = `${API_BASE_URL.replace(/\/+$/, '')}/${rawPath.replace(/^\/+/, '')}`;
    } else {
      // 规范路径：/jobs/{id}/{endpoint}
      const id = encodeURIComponent(jobId);
      url = `${API_BASE_URL}/jobs/${id}/${endpoint}`;
    }

    const res = await fetch(url, { method: 'POST', body: form });
    return handleResponse(res);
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
   * 获取最近上传的作业列表
   * GET /jobs/recent?limit=1..10
   * @param {number} limit
   * @returns {Promise<Array>} 列表
   */
  async listRecent(limit = 5) {
    const base = API_BASE_URL.endsWith('/') ? API_BASE_URL : API_BASE_URL + '/';
    const url = new URL('jobs/recent', base);
    url.searchParams.set('limit', String(Math.min(Math.max(limit, 1), 10)));
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    return handleResponse(res);
  },

  async deleteJob(jobId) {
    const url = `${API_BASE_URL}/jobs/${encodeURIComponent(jobId)}`;
    const res = await fetch(url, { method: "DELETE" });
    // 204 No Content 直接视为成功
    if (res.status === 204) return null;
    return handleResponse(res); // 其他状态交给统一错误处理
  },



  /**
   * 获取优化建议
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} 优化建议
   */
  async getOptimizationSuggestions(jobId) {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/optimization-suggestions`);
    return handleResponse(response);
  },
    /**
   * 上传 time-series 日志（绑定已有 job）
   * POST /jobs/upload-timeseries
   * @param {string} jobId
   * @param {File} file
   * @returns {Promise<any>}
   */
  async uploadTimeseries(jobId, file) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("job_id", jobId);

    const response = await fetch(`${API_BASE_URL}/jobs/upload-timeseries`, {
      method: "POST",
      body: formData,
      // 不要手动写 Content-Type，让浏览器自动带 multipart/form-data 边界
    });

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