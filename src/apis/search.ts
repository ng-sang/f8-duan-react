import http from '../lib/http';

export const getSearchHistoryApi = (limit: number = 20) => {
    const token = localStorage.getItem('accessToken');
    return http.get(`/api/search-history?limit=${limit}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
};