import Web3 from 'web3';
import { ethers } from 'ethers';

import { provider } from './providers';
import ctokenAbi from './abi/abis.json';
import ctokenAddr from './abi/addresses.json'

const pk = process.env.REACT_APP_PRIVATEKEY
export const ctokenContract = new ethers.Contract(
  ctokenAddr.CTokenToken,
  ctokenAbi.ERC20,
  provider
);

export const ctokenRouter = new ethers.Contract(
  ctokenAddr.CTokenToken,
  ctokenAbi.router,
  provider
);

export const ctokenStaking = new ethers.Contract(
  ctokenAddr.CTokenToken,
  ctokenAbi.staking,
  provider
);

export const ctokenTreasury = new ethers.Contract(
  ctokenAddr.CTokenToken,
  ctokenAbi.treasury,
  provider
);

export const getCTokenBalance = async (address: String) => {
  let result = await ctokenContract.balanceOf(address)
  return Number(result) || 0
}

export const depositFunc = async (address: String) => {
  ctokenTreasury.deposit(10 * 10 ^ 5)
}
