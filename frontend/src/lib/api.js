const API_URL = '';

// Base API call function with credentials
const apiCall = async (endpoint, options = {}) => {
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);
  
  if (!response.ok) {
    throw new Error(`API call failed: ${response.status} ${response.statusText}`);
  }
  
  return response;
};

// Project API calls
export const projectsAPI = {
  // Get all projects for current user
  getAll: async () => {
    const response = await apiCall('/api/projects');
    return response.json();
  },

  // Create new project
  create: async (projectData) => {
    const response = await apiCall('/api/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
    return response.json();
  },

  // Get single project with versions
  getById: async (projectId) => {
    const response = await apiCall(`/api/projects/${projectId}`);
    return response.json();
  },

  // Update project
  update: async (projectId, updateData) => {
    const response = await apiCall(`/api/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
    return response.json();
  },

  // Delete project
  delete: async (projectId) => {
    const response = await apiCall(`/api/projects/${projectId}`, {
      method: 'DELETE',
    });
    return response.json();
  },
};

// Version API calls
export const versionsAPI = {
  // Get all versions for a project
  getAll: async (projectId) => {
    const response = await apiCall(`/api/projects/${projectId}/versions`);
    return response.json();
  },

  // Create new version
  create: async (projectId, versionData) => {
    const response = await apiCall(`/api/projects/${projectId}/versions`, {
      method: 'POST',
      body: JSON.stringify(versionData),
    });
    return response.json();
  },

  // Get single version
  getById: async (projectId, versionId) => {
    const response = await apiCall(`/api/projects/${projectId}/versions/${versionId}`);
    return response.json();
  },
};

// Generation API calls
export const generationAPI = {
  // Generate website (streaming)
  generate: async (requestData) => {
    const response = await apiCall('/api/generate', {
      method: 'POST',
      body: JSON.stringify(requestData),
    });
    return response; // Return response for streaming
  },

  // Enhance prompt
  enhance: async (prompt) => {
    const response = await apiCall('/api/enhance-prompt', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
    return response; // Return response for streaming
  },

  // Analyze image
  analyzeImage: async (imageData) => {
    const response = await apiCall('/api/generate-from-image', {
      method: 'POST',
      body: JSON.stringify({ image_data: imageData }),
    });
    return response; // Return response for streaming
  },
};

// Deploy API calls
export const deployAPI = {
  // Deploy to Vercel
  deploy: async (htmlContent, projectName) => {
    const response = await apiCall('/api/deploy', {
      method: 'POST',
      body: JSON.stringify({
        html_content: htmlContent,
        project_name: projectName,
      }),
    });
    return response.json();
  },
};

// Auth API calls (handled by useAuth hook)
export const authAPI = {
  // Get current user
  getCurrentUser: async () => {
    const response = await apiCall('/api/auth/me');
    return response.json();
  },

  // Logout
  logout: async () => {
    const response = await apiCall('/api/auth/logout', {
      method: 'POST',
    });
    return response.json();
  },
};