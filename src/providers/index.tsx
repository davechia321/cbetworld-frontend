import { ethers } from "ethers";
import { useWallet } from "use-wallet";
import { createContext, useContext, useReducer, useMemo, useEffect, } from "react";

import config from '../config.json';
import { restApi } from "./restapi";
import { makeStakingContract } from "../blockchain";
import { getCTokenBalance } from "../blockchain/service";
import { Now, tips, toBigNum, fromBigNum } from "../util";
import { ctokenTreasury, ctokenContract } from "../blockchain";

// create context
const BlockchainContext = createContext<any>({});
const appKey = config.REACT_APP_PROXY + '-frontEnd.config'

let interval = null
let tempStakePools = {}

function reducer(state: any, { type, payload }: any) {
  return { ...state, [type]: payload, };
}

const INIT_STATE: {
  amount: number
  balance: number,
  signer: string | null,
  account: string | null,
  provider: any,
  gamesList: any,
  stakePools: StakingPoolInfos

  authInfo: {
    account: string
    token: string
    updated: number
    loading?: boolean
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
  gamesList: [],
  stakePools: {},

  authInfo: {
    account: null,
    token: '',
    updated: 0,
    lasttime: 0,
    logined: false,
    loading: false,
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

  const getStore = (initialState: any) => {
    try {
      const buf = window.localStorage.getItem(appKey)
      if (buf) {
        const json = JSON.parse(buf)

        if (json.lasttime + 12 * 60 * 60 * 1000 > Now()) {
          for (let k in json) {
            if (initialState[k] !== undefined) {
              initialState[k] = json[k]
            }
          }
        }
      }
    } catch (err) {
      console.log(err)
    }

    initialState.updated = 0
    initialState.lasttime = Now()

    return initialState
  }

  const setStore = (state: any) => {
    window.localStorage.setItem(appKey, JSON.stringify(state))
  }

  // get games list
  useEffect(() => {
    (async () => {
      let result = await restApi.getGamesList();
      if (!!result && !!result?.status) {
        let tempList = result.games;
        dispatch({
          type: "gamesList",
          payload: tempList || []
        });
      }
    })()
  }, [])

  // set signer
  useEffect(() => {
    (async () => {
      if (wallet.status === "connected") {
        const provider = new ethers.providers.Web3Provider(
          wallet.ethereum
        );

        const signer = await provider.getSigner();
        const initAuth = getStore(INIT_STATE.authInfo)

        if (initAuth.account === wallet.account) {
          authUpdate(initAuth)
        } else {
          authUpdate(INIT_STATE.authInfo)
        }

        dispatch({ type: "signer", payload: signer });
        dispatch({ type: "provider", payload: provider });
        dispatch({ type: "account", payload: wallet.account });
      } else {
        dispatch({ type: "signer", payload: null });
        dispatch({ type: "account", payload: null });
        dispatch({ type: "authInfo", payload: INIT_STATE.authInfo });
      }
    })();
  }, [wallet.status])

  // set ctoekn amount
  useEffect(() => {
    (async () => {
      let amount = 0
      if (wallet.status === "connected") {
        let address = wallet.account
        let result = await getCTokenBalance(address)
        amount = Number(result) || 0
      }

      dispatch({ type: "amount", payload: amount });
    })()
  }, [wallet.status])

  // set account balance
  useEffect(() => {
    if (state.authInfo.logined) {
      getUserBalance()

      // interval = setInterval(() => {
      //   getUserBalance()
      // }, 3000)

    } else {
      // clearInterval(interval)
      dispatch({ type: "balance", payload: 0 });
    }
  }, [state.authInfo.logined])

  const getUserBalance = async () => {
    const token = state.authInfo.token
    const result = await restApi.getUserInfo(token)
    const balance = result?.info?.balance

    if (result.status) {
      dispatch({ type: "balance", payload: balance });
    }
  }

  // auth actions
  const authUpdate = (newAuth: any) => {
    let tempAuth = state.authInfo
    for (const k in newAuth) {
      if (tempAuth[k] !== undefined) {
        tempAuth[k] = newAuth[k]
      }
    }

    setStore(tempAuth)
    dispatch({ type: "authInfo", payload: tempAuth });
  }

  // blockchain actions
  const approveToken = async (to: string, value: number) => {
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
      authUpdate({ loading: true })

      await approveToken(ctokenTreasury.address, amount);
      let tx = await ctokenTreasury.connect(state.signer).deposit(toBigNum(amount, 18));
      await tx.wait();

      authUpdate({ loading: false })
      tips("success", "deposit successed");

      return true;
    } catch (err) {
      authUpdate({ loading: false })
      tips("error", err?.message || "deposit failed");

      return false;
    }
  }

  /*  ------------ stake ------------- */
  useEffect(() => {
    tempStakePools = state.stakePools
  }, [state.stakePools])

  useEffect(() => {
    (async () => {
      if (wallet.status !== "connected") return null;

      for (let i = 0; i < state.gamesList.length; i++) {
        const gameInfo = state.gamesList[i];
        const poolAddress = gameInfo.poolAddress
        await getStakingPoolInfo(poolAddress)
      }
    })()
  }, [state.gamesList, wallet.status])

  const getStakingPoolInfo = async (poolAddress: string) => {
    if (wallet.status !== "connected") return false;

    try {
      const stakingPool = makeStakingContract(poolAddress);
      const stakingAmountPromise = stakingPool.balanceOf(wallet.account)
      const poolBalancePromise = ctokenContract.balanceOf(stakingPool.address);
      const totalPromise = stakingPool.totalSupply();
      const symbolPromise = stakingPool.symbol();

      let res = await Promise.all([
        stakingAmountPromise,
        poolBalancePromise,
        totalPromise,
        symbolPromise,
      ]);

      let newPoolInfo = {
        stakingAmount: fromBigNum(res[0], 18),
        poolBalance: fromBigNum(res[1], 18),
        total: fromBigNum(res[2], 18),
        symbol: res[3],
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
        authUpdate({ loading: true })

        const stakeContract = makeStakingContract(poolAddr)
        await approveToken(stakeContract.address, amount);
        let tx = await stakeContract.connect(state.signer).stake(toBigNum(amount, 18));
        await tx.wait();

        authUpdate({ loading: false })
        tips("success", "staking successed");

        return true;
      } catch (err) {
        authUpdate({ loading: false })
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
        authUpdate({ loading: true })

        const stakingPool = makeStakingContract(poolAddr);
        const signedStakingPool = stakingPool.connect(state.signer);
        let tx = await signedStakingPool.unstake(toBigNum(amount, 18));
        await tx.wait();

        authUpdate({ loading: false })
        tips("success", "unStaking successed");
        return true;
      } catch (err) {
        authUpdate({ loading: false })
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