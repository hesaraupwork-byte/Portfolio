const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const projectsAPI = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/api/projects`);
    return res.json();
  },

  getOne: async (id) => {
    const res = await fetch(`${API_URL}/api/projects/${id}`);
    return res.json();
  },

  create: async (payload, adminKey) => {
    const isFormData = payload instanceof FormData;
    const res = await fetch(`${API_URL}/api/projects`, {
      method: 'POST',
      headers: isFormData
        ? { 'x-admin-key': adminKey }
        : { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
      body: isFormData ? payload : JSON.stringify(payload),
    });
    return res.json();
  },

  update: async (id, payload, adminKey) => {
    const isFormData = payload instanceof FormData;
    const res = await fetch(`${API_URL}/api/projects/${id}`, {
      method: 'PUT',
      headers: isFormData
        ? { 'x-admin-key': adminKey }
        : { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
      body: isFormData ? payload : JSON.stringify(payload),
    });
    return res.json();
  },

  remove: async (id, adminKey) => {
    const res = await fetch(`${API_URL}/api/projects/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': adminKey }
    });
    return res.json();
  }
};

export const contactAPI = {
  send: async ({ name, email, message }) => {
    const res = await fetch(`${API_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message })
    });
    return res.json();
  }
};

export const adminAPI = {
  verify: async (adminKey) => {
    const res = await fetch(`${API_URL}/api/admin/verify`, {
      method: 'POST',
      headers: { 'x-admin-key': adminKey }
    });
    return res;
  },

  getUploadSignature: async (adminKey) => {
    const res = await fetch(`${API_URL}/api/admin/upload-signature`, {
      method: 'POST',
      headers: { 'x-admin-key': adminKey }
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Could not authorize media upload');
    }
    return res.json();
  }
};
