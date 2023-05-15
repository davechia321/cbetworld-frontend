interface StakingPoolInfo {
  rate: number
  stakingAmount: number
  poolBalance: number
  total: number
  symbol: string,
  apy?: number
}

interface StakingPoolInfos {
  [key]: StakingPoolInfo
}

interface GameInfoObject {
  name: string,
  owner: string,
  poolBalance: string,
  poolAddress: string,
  description: string,
  gameImageUrl: string,
  frontendurl: string,
  backendurl: string,
  totalApy: number,
  nowDate: string,
  date: string,
}

interface BetHistoryObject {
  type: string
  gameID: number
  name: string
  actor?: string
  poolAddress: string
  amount: number
  gameName: string
  gameImageUrl: string
  time?: string
}

interface NotifiObject {
  _id: string
  type: string
  title: string
  content: string
  time: string
}

interface InitStateObject {
  level: number
  balance: number
  levelProgress: number

  dailyBonus: {
    available: boolean
    bonusDay: number
  }

  provider: any
  amount: number
  loading: boolean
  signer: string | null
  account: string | null
  stakePools: StakingPoolInfos

  socket: SocketIOClient.Socket | null
  gamesList: GameInfoObject[]
  betHistorys: BetHistoryObject[]
  notifications: NotifiObject[]

  authInfo: {
    account: string
    token: string
    updated: number
    accountMail: string
    accountName: string
    logined: boolean
    lasttime: number
    referralCode: string
  }
}

// socket
interface UserInfoObject {
  balance: number
  notifications: NotifiObject[]
  level: number
  levelProgress: number
}
