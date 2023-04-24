import { ethers } from "ethers";
import { useWallet } from "use-wallet";
import { createContext, useContext, useReducer, useMemo, useEffect, } from "react";

import config from '../config.json';
import { Now, tips, toBigNum } from "../util";
import { getCTokenBalance } from "../blockchain/service";
import { ctokenTreasury, ctokenContract } from "../blockchain";

// create context
const BlockchainContext = createContext<any>({});

function reducer(state: any, { type, payload }: any) {
  return {
    ...state,
    [type]: payload,
  };
}

const INIT_STATE: {
  balance: number,
  signer: any,
  provider: any,
  account: string | null,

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
  balance: 0,
  signer: null,
  provider: null,
  account: null,

  authInfo: {
    account: null,
    token: '',
    updated: 0,
    lasttime: 0,
    loading: false,
    accountMail: '',
    accountName: '',
    logined: false
  }
};

// use contexts
export function useBlockchainContext() {
  return useContext(BlockchainContext);
}

const appKey = config.REACT_APP_PROXY + '-config'
export default function Provider({ children }: any) {
  const wallet: any = useWallet()
  const [state, dispatch] = useReducer(reducer, INIT_STATE);

  const getStore = (initialState: any) => {
    try {
      const buf = window.localStorage.getItem(appKey)
      if (buf) {
        const json = JSON.parse(buf)

        if (json.lasttime + 43200 > Now()) {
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

  // set ctoekn balance
  useEffect(() => {
    (async () => {
      let balance = 0
      if (wallet.status === "connected") {
        let address = wallet.account
        let result = await getCTokenBalance(address)
        balance = Number(result) || 0
      }

      dispatch({ type: "balance", payload: balance });
    })()
  }, [wallet.status])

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
    await ctokenContract.connect(state.signer).allowance(state.account, ctokenTreasury.address);

    return tx;
  }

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

  return (
    <BlockchainContext.Provider
      value={useMemo(
        () => [
          state,
          {
            dispatch,
            authUpdate,
            deposit
          },
        ],
        [state]
      )
      }
    >
      {children}
    </BlockchainContext.Provider>
  );
}