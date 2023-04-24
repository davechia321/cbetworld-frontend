import { ctokenContract } from "blockchain"

export const getCTokenBalance = async (address: String) => {
  let result = await ctokenContract.balanceOf(address)
  return Number(result) || 0
}