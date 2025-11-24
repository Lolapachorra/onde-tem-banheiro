import axios from 'axios';
import ApplicationEnv from './env';

export const OpenStreetMapApi = axios.create({
  baseURL: ApplicationEnv.OpenStreetMapApi,
});
