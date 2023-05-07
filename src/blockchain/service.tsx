import { fromBigNum } from "../util"
import { ctokenContract } from "blockchain"

export const getCTokenBalance = async (address: string) => {
  let result = await ctokenContract.balanceOf(address)
  return fromBigNum(result, 18) || 0
}