declare module "*.png";
declare module "*.svg";
declare module "*.jpeg";
declare module "*.jpg";
declare module "*.webp";

declare interface ServerResponse {
    result?: any
    error?: number
}

declare interface ResultType {
    err: string
    result: string
}

interface StoreType {
    account: string
    token: string
    updated: number
    accountMail: string
    accountName: string
    logined: boolean
    lasttime: number
}


interface useStoreTypes extends StoreType {
    update(payload: { [key: string]: string | number | boolean | PendingTypes | TxTypes | CoinTypes })
    call(url: string, params?: any, headerParams?: any): Promise<ServerResponse | null>
}

interface StakingPoolInfo {
    stakingAmount: number
    total: number
    poolBalance: number
    symbol: any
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
}

interface BetHistoryObject {
    type: String
    gameID: Number
    name: String
    actor?: String
    poolAddress: String
    amount: Number
    gameName: String
    gameImageUrl: String
    time?: String
}

declare module 'react-notifications';