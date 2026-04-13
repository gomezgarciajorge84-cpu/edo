import axios from 'axios'

function normalizeError(error) {
  const apiMessage = error?.response?.data?.error
  return Promise.reject(new Error(apiMessage || error?.message || 'Error inesperado'))
}

export function makeApi(baseUrl) {
  const api = axios.create({
    baseURL: baseUrl,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' }
  })
  api.interceptors.response.use((response) => response, normalizeError)
  return api
}
