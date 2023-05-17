import { ethers } from "ethers";
import io from 'socket.io-client';
import { useWallet } from "use-wallet";
import { createContext, useContext, useReducer, useMemo, useEffect, useState, } from "react";

import { restApi } from "./restapi";
import { copyObject } from "../util";
import { config } from '../config/config';
import { makeStakingContract } from "../blockchain";
import { getCTokenBalance } from "../blockchain/service";
import { Now, tips, toBigNum, fromBigNum } from "../util";
import { ctokenTreasury, ctokenContract } from "../blockchain";

// create context
const BlockchainContext = createContext<any>({});
const appKey = config.FRONTEND_URL + '-frontEnd.config'


function reducer(state: any, { type, payload }: any) {
  return { ...state, [type]: payload, };
}

export const getStore = (key: string = '') => {
  let tempJson = null
  let tempKey = appKey + key
  let buf = window.localStorage.getItem(tempKey)

  if (buf) tempJson = JSON.parse(buf)
  return tempJson
}

export const setStore = (state: any, key: string = '') => {
  let tempKey = appKey + key
  window.localStorage.setItem(tempKey, JSON.stringify(state))
}

export const removeStore = (key: string = '') => {
  let tempKey = appKey + key
  window.localStorage.removeItem(tempKey)
}

const INIT_STATE: InitStateObject = {
  level: 0,
  balance: 0,
  levelProgress: 0,

  dailyBonus: {
    available: false,
    bonusDay: 0,
  },

  amount: 0,
  signer: null,
  provider: null,
  account: null,
  stakePools: {},
  loading: true,

  socket: null,
  gamesList: [],
  betHistorys: [],
  notifications: [],

  authInfo: {
    account: null,
    token: '',
    updated: 0,
    lasttime: 0,
    logined: false,
    accountMail: '',
    accountName: '',
    referralCode: '',
  }
};

let tempStateData: InitStateObject = copyObject(INIT_STATE)

// use contexts
export function useBlockchainContext() {
  return useContext(BlockchainContext);
}

export default function Provider({ children }: any) {
  const wallet: any = useWallet()
  const [state, dispatch] = useReducer(reducer, INIT_STATE);
  const [firstLoadTime, setFirstLoadTime] = useState<number>(0)

  // auth actions
  function authUpdate(newAuth: any) {
    let tempAuth = state.authInfo
    for (const k in newAuth) {
      if (tempAuth[k] !== undefined) {
        tempAuth[k] = newAuth[k]
      }
    }

    setStore(tempAuth)
    dispatch({ type: "authInfo", payload: tempAuth });
  }

  // get saved authInfo
  function getSavedAuth(initialState: any) {
    let json = getStore()
    let tempState = copyObject(initialState)

    try {
      if (json) {
        if (json.lasttime + 12 * 60 * 60 * 1000 > Now()) {
          for (let k in json) {
            if (tempState[k] !== undefined) {
              tempState[k] = json[k]
            }
          }
        }
      }
    } catch (err) {
      console.log(err)
    }

    tempState.updated = 0
    tempState.lasttime = Now()

    return tempState
  }

  // set first load time
  useEffect(() => {
    tempStateData = state

    // set projct first loaded time
    if (!firstLoadTime) {
      setFirstLoadTime(+ new Date())

      setTimeout(() => {
        dispatch({
          type: "loading",
          payload: false
        })
      }, 3000)
    }
  }, [state])

  // socket connect
  useEffect(() => {
    const newSocket = io(config.BACKEND_URL)
    dispatch({ type: "socket", payload: newSocket })

    newSocket.on('globalInfos', (data: any) => {
      // dispatch({ type: "betHistorys", payload: data.betHistorys })
      dispatch({ type: "betHistorys", payload: data.cashHistorys })

      // if logined user then request user info
      if (state.authInfo.logined) {
        const params = {
          balance: tempStateData.balance,
          token: tempStateData.authInfo.token,
          notifiLength: tempStateData.notifications.length,
          levelProgress: tempStateData.levelProgress,
        }

        newSocket.emit('requestUserIfo', params)
      }
    })

    newSocket.on('userInfo', (userInfo: UserInfoObject) => {
      const tempBalance = userInfo.balance
      const tempNotifi = userInfo.notifications
      const tempLength = tempStateData.notifications.length
      const levelProgress = userInfo.levelProgress
      const level = userInfo.level

      if (tempBalance !== tempStateData.balance) {
        dispatch({ type: "balance", payload: tempBalance })
      }

      if (tempLength !== tempNotifi.length) {
        dispatch({ type: "notifications", payload: tempNotifi })
      }

      if (level !== tempStateData.level) {
        dispatch({ type: "level", payload: level })
      }

      if (levelProgress !== tempStateData.levelProgress) {
        dispatch({ type: "levelProgress", payload: levelProgress })
      }
    })

    return () => {
      newSocket.disconnect()
    }
  }, [])

  // get initial information
  useEffect(() => {
    (async () => {
      // get games list
      let gameRes = await restApi.getGamesList();

      // request get gameStaking pool info
      for (let i = 0; i < gameRes.length; i++) {
        const gameInfo = gameRes[i];
        const poolAddress = gameInfo.poolAddress
        getStakingPoolInfo(poolAddress)
      }

      dispatch({ type: "gamesList", payload: gameRes });
    })()
  }, [])


  // set signer & saved user login Info
  useEffect(() => {
    (async () => {
      let tempAmount = 0 // user wallet token balance

      if (wallet.status === "connected") {
        const provider = new ethers.providers.Web3Provider(
          wallet.ethereum
        );

        const nowTime = + new Date()
        const signer = await provider.getSigner();
        const initAuth = getSavedAuth(INIT_STATE.authInfo)
        tempAmount = await getCTokenBalance(wallet.account)

        let tempInitAuth = INIT_STATE.authInfo

        if (initAuth.account === wallet.account) {
          const tempToken = initAuth.token
          const loginStatus = await restApi.checkToken(tempToken)

          if (loginStatus) {
            tempInitAuth = initAuth
            // if (nowTime < firstLoadTime + 3000) { }
          }
        }

        authUpdate(tempInitAuth)
        dispatch({ type: "signer", payload: signer });
        dispatch({ type: "provider", payload: provider });
        dispatch({ type: "account", payload: wallet.account });
      } else {
        dispatch({ type: "signer", payload: null });
        dispatch({ type: "account", payload: null });
        dispatch({ type: "authInfo", payload: INIT_STATE.authInfo });
      }

      // set ctoekn amount
      dispatch({ type: "amount", payload: tempAmount })
    })();
  }, [wallet.status])

  // set account balance & notifications
  useEffect(() => {
    (async () => {
      try {
        let tempLevel = 0
        let tempBalance = 0
        let tempLevelProgress = 0

        if (state.authInfo.logined) {
          const token = state.authInfo.token
          const result = await restApi.getUserInfo(token)
          const tempNotifi = await restApi.getNotifications(token)
          const tempDailyData = await restApi.getDailyBonusData(token)

          if (result.status) {
            const userInfo = result?.info
            const progress = Number(userInfo?.levelProgress)

            tempLevel = userInfo?.level
            tempBalance = userInfo?.balance
            tempLevelProgress = progress || 0
          }

          console.log(tempDailyData)
          if (!!tempDailyData) {
            dispatch({
              type: "dailyBonus",
              payload: tempDailyData
            })
          }

          dispatch({
            type: "notifications",
            payload: tempNotifi
          })

          // request get gameStaking pool info
          for (let i = 0; i < state.gamesList.length; i++) {
            const gameInfo = state.gamesList[i];
            const poolAddress = gameInfo.poolAddress
            getStakingPoolInfo(poolAddress)
          }
        }

        dispatch({ type: "level", payload: tempLevel });
        dispatch({ type: "balance", payload: tempBalance });
        dispatch({ type: "levelProgress", payload: tempLevelProgress });
      } catch (error) {
        console.log(error.message)
      }
    })()
  }, [state.authInfo.logined])


  // blockchain actions
  async function approveToken(to: string, value: number) {
    if (!state.signer) throw new Error("Wallet isn't connected!")

    // token approve
    let tx = await ctokenContract.connect(state.signer).approve(to, toBigNum(value, 18));
    await tx.wait();

    // token allowance
    await ctokenContract.connect(state.signer).allowance(state.account, to);

    return tx;
  }

  /*  ------------ deposit ------------- */
  const deposit = async (amount: number) => {
    try {
      dispatch({ type: "loading", payload: true })

      await approveToken(ctokenTreasury.address, amount);
      let tx = await ctokenTreasury.connect(state.signer).deposit(toBigNum(amount, 18));
      await tx.wait();

      dispatch({ type: "loading", payload: false })
      tips("info", "deposit request successed");

      // set ctoekn amount
      let tempAmount = await getCTokenBalance(wallet.account)
      dispatch({ type: "amount", payload: tempAmount })

      return true;
    } catch (err) {
      dispatch({ type: "loading", payload: false })
      tips("error", err?.message || "deposit failed");

      return false;
    }
  }

  /*  ------------ stake ------------- */
  async function getStakingPoolInfo(poolAddress: string) {
    try {
      const stakingPool = makeStakingContract(poolAddress)
      const poolBalance = await ctokenContract.balanceOf(stakingPool.address)
      const totalStake = await stakingPool.totalSupply()
      const getRate = await stakingPool.getRate()
      const symbol = await stakingPool.symbol()
      let stakeAmount = 0

      if (state.authInfo.logined) {
        if (wallet.status === "connected") {
          stakeAmount = await stakingPool.balanceOf(wallet.account)
        }
      }

      let newPoolInfo = {
        stakingAmount: fromBigNum(stakeAmount, 18),
        poolBalance: fromBigNum(poolBalance, 18),
        total: fromBigNum(totalStake, 18),
        rate: Number(getRate),
        symbol: symbol,
      }

      dispatch({
        type: 'stakePools',
        payload: {
          ...tempStateData.stakePools,
          [poolAddress]: newPoolInfo
        }
      });

      return newPoolInfo
    } catch (err) {
      // tips("error", err.message || "stake error");
      return false
    }
  };

  const staking = async (poolAddr: string, amount: number) => {
    if (wallet.status === "connected") {
      try {
        dispatch({ type: "loading", payload: true })

        const stakeContract = makeStakingContract(poolAddr)
        await approveToken(stakeContract.address, amount);
        let tx = await stakeContract.connect(state.signer).stake(toBigNum(amount, 18));
        await tx.wait();

        dispatch({ type: "loading", payload: false })
        tips("success", "staking successed");

        getStakingPoolInfo(poolAddr)

        return true;
      } catch (err) {
        dispatch({ type: "loading", payload: false })
        tips("error", err?.message || "staking failed");

        return false;
      }
    } else {
      tips("error", "please connect wallet");
      return false;
    }
  }

  const unStaking = async (poolAddr: string, amount: number) => {
    if (wallet.status === "connected") {
      try {
        dispatch({ type: "loading", payload: true })

        const stakingPool = makeStakingContract(poolAddr);
        const signedStakingPool = stakingPool.connect(state.signer);

        let tx = await signedStakingPool.unstake(toBigNum(amount, 18));
        await tx.wait();

        dispatch({ type: "loading", payload: false })
        tips("success", "unStaking successed");

        getStakingPoolInfo(poolAddr)

        return true;
      } catch (err) {
        dispatch({ type: "loading", payload: false })
        tips("error", err?.message || "unStaking failed");
        return false;
      }
    } else {
      tips("error", "please connect wallet");
      return false;
    }

  }

  return (
    <BlockchainContext.Provider
      value={useMemo(() => [
        state,
        {
          dispatch,
          authUpdate,

          deposit,
          staking,
          unStaking,
          getStakingPoolInfo
        },
      ], [state])}
    >
      {children}
    </BlockchainContext.Provider>
  );
}