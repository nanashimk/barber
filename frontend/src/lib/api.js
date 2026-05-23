import axios from "axios";
import { supabase } from "./supabaseClient";

const BACKEND = process.env.REACT_APP_BACKEND_URL;

export const api = axios.create({
  baseURL: `${BACKEND}/api`,
  timeout: 30000,
});

// Attach Bearer token from Supabase session for authenticated calls
api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const adminApi = (code) =>
  axios.create({
    baseURL: `${BACKEND}/api`,
    headers: { "X-Admin-Code": code },
    timeout: 30000,
  });
