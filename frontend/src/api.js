import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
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

// [NEW] Verify enrollment number and get student info for form auto-fill
export const getStudentByEnrollment = (enrollmentNumber) =>
    api.get(`/students/${enrollmentNumber}`);

// [NEW] Fetch all complaints tied to a phone number
export const getComplaintsByPhone = (phoneNumber) =>
    api.get(`/complaints/phone/${encodeURIComponent(phoneNumber)}`);

export default api;

