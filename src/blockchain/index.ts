import React from 'react'
import { ethers } from "ethers";
import { useWallet } from "use-wallet";
import { createContext, useContext, useReducer, useMemo, useEffect, } from "react";

import { toBigNum, fromBigNum } from "../util";
import { ctokenContract, ctokenRouter } from "./contracts";
import { ctokenStaking, ctokenTreasury } from "./contracts";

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
} = {
  balance: 0,
  signer: null,
  provider: null,
  account: null,
};

// use contexts
export function useBlockchainContext() {
  return useContext(BlockchainContext);
}

export default function Provider({ children }: any) {
  const wallet = useWallet();
  const [state, dispatch] = useReducer(reducer, INIT_STATE);

  // set signer
  useEffect(() => {
    (async () => {
      if (wallet.status === "connected") {
        const provider = new ethers.providers.Web3Provider(
          wallet.ethereum
        );

        const signer = await provider.getSigner();
        dispatch({ type: "signer", payload: signer, });
        dispatch({ type: "provider", payload: provider, });
        dispatch({ type: "account", payload: wallet.account, });
      } else {
        dispatch({ type: "signer", payload: null, });
        dispatch({ type: "account", payload: null, });
      }
    })();
  }, [wallet.status])

  return (
    <BlockchainContext.Provider>
    //       value= { useMemo(
    //         () => [
    //     state,
    //     {
    //       dispatch,
    //     },
    //   ],
    //     [state]
    //       )
    // }
    //   { children }
    </BlockchainContext.Provider>
  );
}