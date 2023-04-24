import axios from "axios";
import { tips } from '../util'

const isLocal = true;
axios.defaults.baseURL = !isLocal ? "https://app.cbetworld.com" : "http://localhost:5001";

export const restApi = {
  // auth api
  register: async (params?: { email: string, name: string, sign: string, address: string }): Promise<any> => {
    try {
      const result = await axios.post('/api/signup/register', params)
      return result?.data;
    } catch (error) {
      tips("error", "Server error");
      return null;
    }
  },

  login: async (params?: { sign: string, address: string }): Promise<any> => {
    try {
      const result = await axios.post('/api/login', params)
      return result?.data;
    } catch (error) {
      tips("error", "Server error");
      return null;
    }
  }
};