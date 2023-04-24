import axios from "axios";
const isLocal = false;
axios.defaults.baseURL = !isLocal ? "https://app.cbetworld.com" : "http://localhost:5001";

export const restApi = {
    // view api
    getTankClasses: async () => {
      let result = await axios.post("/api/tanks/classes");
      return result.data;
    },
    getTankItems: async () => {
      let result = await axios.post("/api/tanks/all-tanks");
      return result.data;
    },
    getProfile: async (address: string) => {
      let result = await axios.post("/api/auth/get-userdata", {
        address: address,
      });
      return result.data;
    },
    getAllProfiles: async () => {
      let result = await axios.post("/api/auth/get-alldata");
      return result.data;
    },
    getReferralData: async (address: string) => {
      let result = await axios.post("/api/auth/get-referrals", {to: address});
      return result.data;
    },
    setReferrer: async (address: string, referrer: string) => {
      let result = await axios.post("/api/auth/set-referrer", {address, referrer});
      return result.data;
    },
    getReferrerInfo: async (referrers: string[] | null) => {
      let result = await axios.post("/api/auth/get-referrerdata", {referrers});
      return result.data;
    },
    //auth
    setProfile: async (data: any) => {
      let result = await axios.post("/api/auth/update-userdata", data);
      return result.data;
    },
    //auth
    checkProfile: async (data: any) => {
      let result = await axios.post("/api/auth/check-userdata", data);
      return result.data;
    },
    claimReward: async (user: any) => {
      let result = await axios.post("/api/auth/claim-reward", {user: user});
      return result.data;
    },
    getUpgradeSignature: async (id: string) => {
      let result = await axios.post("/api/tanks/get-upgradesign", { id: id });
      return result.data;
    },
    borrow: async (id: string, signature: string) => {
      let result = await axios.post("/api/tanks/borrow", {
        id: id,
        signature: signature,
      });
      return result.data;
    },
    lend: async (id: string, to: string, signature: string) => {
      let result = await axios.post("/api/tanks/lend", {
        id: id,
        to: to,
        signature: signature,
      });
      return result.data;
    },
    updateName: async (id: string, newName: string, newDescription: string, signature: string) => {
      try {
        let result = await axios.post("/api/tanks/update-name", {
          id: id,
          newName: newName,
          newDescription: newDescription,
          signature: signature,
        });
        return result.data;
      } catch (err: any) {
        console.log(err);
        throw new Error(err.message);
      }
    },
    reactNFT: async (id: string, signature: string) => {
      let result = await axios.post("/api/tanks/like", {
        id: id,
        signature: signature,
      });
      return result.data;
    },
    checkAlert: async (address: string) => {
      let result = await axios.post("/api/auth/get-alert", {
        user: address
      });
      return result.data;
    },
    readAlert: async (id: string) => {
      let result = await axios.post("/api/auth/read-alert", {
        id,
      });
      return result.data;
    }
  };