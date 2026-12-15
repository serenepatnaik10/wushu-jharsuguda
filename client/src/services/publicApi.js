import { apiRequest } from '../shared/api.js';

export function getSite() {
  return apiRequest('/api/public/site');
}

export function getAbout() {
  return apiRequest('/api/public/about');
}

export function getAchievements() {
  return apiRequest('/api/public/achievements');
}

export function getDojos() {
  return apiRequest('/api/public/dojos');
}

export function getGallery() {
  return apiRequest('/api/public/gallery');
}

export function getNews() {
  return apiRequest('/api/public/news');
}

export function getArticle(id) {
  return apiRequest(`/api/public/news/${id}`);
}

export function getFaqs() {
  return apiRequest('/api/public/faqs');
}

export function getQuiz() {
  return apiRequest('/api/public/quiz');
}

export function getContact() {
  return apiRequest('/api/public/contact');
}

export function sendEnquiry(data) {
  return apiRequest('/api/public/enquiries', { method: 'POST', body: data });
}
