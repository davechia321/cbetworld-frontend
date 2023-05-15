import axios from "axios";
import { tips } from '../util'
import { config } from '../config/config'

axios.defaults.baseURL = config.BACKEND_URL;

export const restApi = {
  // check auth token
  checkToken: async (authToken: string) => {
    try {
      const result = await axios.post('/api/loginStatus', {}, {
        headers: { "authorization": authToken }
      })

      return !!result?.data?.status;
    } catch (error) {
      return false;
    }
  },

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
  },

  withdrawRequest: async (withdrawData: any, authToken: string) => {
    try {
      const result = await axios.post('/api/users/savewithdrawamount', withdrawData, {
        headers: { "authorization": authToken }
      })

      const data = result?.data
      if (!!data?.status) {
        tips("info", 'Withdraw request success');
      } else if (data.message) {
        tips("error", data.message);
      }

      return data;
    } catch (error) {
      tips("error", "Withdraw request failed");
      return null;
    }
  },

  // get user info
  getUserInfo: async (authToken: string) => {
    try {
      const result = await axios.post('/api/users/getUserInfo', {}, {
        headers: { "authorization": authToken }
      })

      const data = result?.data
      if (!data?.status) {
        tips("error", data.message || "Server error");
      }

      return result?.data;
    } catch (error) {
      tips("error", "Server error");
      return null;
    }
  },

  // get referred users
  getReferredUsers: async (authToken: string) => {
    try {
      const result = await axios.post('/api/users/referredUsers', {}, {
        headers: { "authorization": authToken }
      })

      return result.data;
    } catch (error) {
      tips("error", "Server error");
      return [];
    }
  },

  // get games list api
  getGamesList: async () => {
    try {
      const result = await axios.post('/api/games/getgamelist')
      return result?.data;
    } catch (error) {
      return [];
    }
  },

  // get notifications api
  getNotifications: async (authToken: string) => {
    try {
      const result = await axios.post('/api/getNotifications', {}, {
        headers: { "authorization": authToken }
      })

      return result?.data;
    } catch (error) {
      console.log(error.message)
      return [];
    }
  },

  readNotifi: async (authToken: string, _id: string) => {
    try {
      const result = await axios.post('/api/readNotification', { _id }, {
        headers: { "authorization": authToken }
      })

      return result?.data;
    } catch (error) {
      console.log(error.message)
      return false;
    }
  },

  readAllNotifi: async (authToken: string) => {
    try {
      const result = await axios.post('/api/readAllNotification', {}, {
        headers: { "authorization": authToken }
      })

      return result?.data;
    } catch (error) {
      console.log(error.message)
      return false;
    }
  },

  getDailyBonusData: async (authToken: string) => {
    try {
      const result = await axios.post('/api/getDailyBonusData', {}, {
        headers: { "authorization": authToken }
      })

      return result?.data;
    } catch (error) {
      console.log(error.message)
      return false;
    }
  },

  getDailyBonus: async (authToken: string) => {
    try {
      const result = await axios.post('/api/getDailyBonus', {}, {
        headers: { "authorization": authToken }
      })

      tips("info", "Daily bonus request successed");

      return result?.data;
    } catch (error) {
      console.log(error.message)
      tips("error", "Daily bonus request failed");
      return false;
    }
  }
};