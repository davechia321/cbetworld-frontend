import { ethers } from "ethers";
import io from 'socket.io-client';
import { useWallet } from "use-wallet";
import * as SocketIOClient from "socket.io-client";
import { createContext, useContext, useReducer, useMemo, useEffect, useState, } from "react";

import config from '../config.json';
import { restApi } from "./restapi";
import { copyObject } from "../util";
import { makeStakingContract } from "../blockchain";
import { getCTokenBalance } from "../blockchain/service";
import { Now, tips, toBigNum, fromBigNum } from "../util";
import { ctokenTreasury, ctokenContract } from "../blockchain";

// create context
const BlockchainContext = createContext<any>({});
const appKey = config.REACT_APP_PROXY + '-frontEnd.config'
let tempStakePools = {}

function reducer(state: any, { type, payload }: any) {
  return { ...state, [type]: payload, };
}

function getStore(initialState: any) {
  let tempState = copyObject(initialState)

  try {
    const buf = window.localStorage.getItem(appKey)
    if (buf) {
      const json = JSON.parse(buf)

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

function setStore(state: any) {
  window.localStorage.setItem(appKey, JSON.stringify(state))
}

const INIT_STATE: {
  provider: any
  amount: number
  balance: number
  loading: boolean
  signer: string | null
  account: string | null
  stakePools: StakingPoolInfos

  socket: SocketIOClient.Socket | null
  gamesList: GameInfoObject[]
  betHistorys: BetHistoryObject[]

  authInfo: {
    account: string
    token: string
    updated: number
    accountMail: string
    accountName: string
    logined: boolean
    lasttime: number
  }
} = {
  amount: 0,
  balance: 0,
  signer: null,
  provider: null,
  account: null,
  stakePools: {},
  loading: true,

  socket: null,
  gamesList: [],
  betHistorys: [],

  authInfo: {
    account: null,
    token: '',
    updated: 0,
    lasttime: 0,
    logined: false,
    accountMail: '',
    accountName: '',
  }
};

// use contexts
export function useBlockchainContext() {
  return useContext(BlockchainContext);
}

export default function Provider({ children }: any) {
  const wallet: any = useWallet()
  const [state, dispatch] = useReducer(reducer, INIT_STATE);
  const [firstLoadTime, setFirstLoadTime] = useState<number>(0)

  // set first load time
  useEffect(() => {
    tempStakePools = state.stakePools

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
  }, [state.stakePools])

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

  // socket connect
  useEffect(() => {
    const newSocket = io(config.REACT_APP_PROXY)
    dispatch({ type: "socket", payload: newSocket })

    newSocket.on('globalInfos', (data: any) => {
      // dispatch({ type: "betHistorys", payload: data.betHistorys })
      dispatch({ type: "betHistorys", payload: data.cashHistorys })

      // if logined user then request user balance
      if (state.authInfo.logined) {
        const authToken = state.authInfo.token
        newSocket.emit('requestBalance', authToken)
      }
    })

    newSocket.on('userBalance', (balance: number) => {
      let tempBalance = Number(balance) || 0
      if (tempBalance !== state.balance) {
        dispatch({ type: "balance", payload: tempBalance })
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
        const initAuth = getStore(INIT_STATE.authInfo)
        tempAmount = await getCTokenBalance(wallet.account)

        let tempInitAuth = INIT_STATE.authInfo
        if (initAuth.account === wallet.account) {
          if (nowTime < firstLoadTime + 3000) {
            tempInitAuth = initAuth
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

  // set account balance
  useEffect(() => {
    (async () => {
      let tempBalance = 0

      if (state.authInfo.logined) {
        const token = state.authInfo.token
        const result = await restApi.getUserInfo(token)

        if (result.status) {
          tempBalance = result?.info?.balance
        }

        // request get gameStaking pool info
        for (let i = 0; i < state.gamesList.length; i++) {
          const gameInfo = state.gamesList[i];
          const poolAddress = gameInfo.poolAddress
          getStakingPoolInfo(poolAddress)
        }
      }

      dispatch({
        type: "balance",
        payload: tempBalance
      });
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
      tips("success", "deposit successed");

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
        symbol: symbol,
      }

      dispatch({
        type: 'stakePools',
        payload: {
          ...tempStakePools,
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