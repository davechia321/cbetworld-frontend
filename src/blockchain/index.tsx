import Web3 from 'web3';
import { ethers } from 'ethers';

import { provider } from './providers';
import ctokenAbi from './abi/abis.json';
import ctokenAddr from './abi/addresses.json'

const ctokenContract = new ethers.Contract(
  ctokenAddr.cTokenToken,
  ctokenAbi.ERC20,
  provider
);

const ctokenRouter = new ethers.Contract(
  ctokenAddr.stakingRouter,
  ctokenAbi.router,
  provider
);
const ctokenTreasury = new ethers.Contract(
  ctokenAddr.treasury,
  ctokenAbi.treasury,
  provider
);

const makeStakingContract = (address: string) => {
  return new ethers.Contract(
    address,
    ctokenAbi.staking,
    provider
  );
}

export {
  ctokenContract,
  ctokenRouter,
  ctokenTreasury,
  makeStakingContract
}