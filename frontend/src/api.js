import axios from 'axios';

const rawApiBase = (import.meta.env.VITE_API_URL || '/api').trim();
const cleanedApiBase = rawApiBase === '/api' ? rawApiBase : rawApiBase.replace(/\/+$/, '');
const resolvedApiBase =
    cleanedApiBase.startsWith('http') && !cleanedApiBase.endsWith('/api')
        ? `${cleanedApiBase}/api`
        : cleanedApiBase;

const api = axios.create({
    baseURL: resolvedApiBase,
});

// Add JWT token to requests if available
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 responses
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Student verification
export const getStudentByEnrollment = (enrollmentNumber) =>
    api.get(`/students/${enrollmentNumber}`);

// Phone-based tracking
export const getComplaintsByPhone = (phoneNumber) =>
    api.get(`/complaints/phone/${encodeURIComponent(phoneNumber)}`);

// Admin: toggle urgent status
export const toggleUrgentStatus = (id) =>
    api.patch(`/admin/complaints/${id}/urgent`);

// Admin: get technicians list
export const getTechnicians = () =>
    api.get('/admin/technicians');

export default api;
