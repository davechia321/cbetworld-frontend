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

interface ReferralObject {
    name: string
    activate: Boolean
    registred: string
}

declare module 'react-notifications';