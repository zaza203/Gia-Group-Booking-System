import api from './api';

export const resourceService = {
    // Get all resources with optional filters
    getAllResources: async (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        const response = await api.get(`/resources${params ? `?${params}` : ''}`);
        return response.data.resources;
    },

    // Get resource by ID
    getResourceById: async (id) => {
        const response = await api.get(`/resources/${id}`);
        return response.data.resource;
    },

    // Create new resource (admin only)
    createResource: async (resourceData) => {
        const response = await api.post('/resources', resourceData);
        return response.data.resource;
    },

    // Update resource (admin only)
    updateResource: async (id, resourceData) => {
        const response = await api.put(`/resources/${id}`, resourceData);
        return response.data.resource;
    },

    // Delete resource (admin only)
    deleteResource: async (id) => {
        const response = await api.delete(`/resources/${id}`);
        return response.data;
    },
};
