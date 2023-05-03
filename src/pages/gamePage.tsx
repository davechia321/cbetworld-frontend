import React from 'react'

import { BetHistorys } from './Home';
import Layout from '../components/Layout/Layout';
import { GameCom } from '../components/games/gameCom';
import { useBlockchainContext } from '../providers';

export const GamePage = () => {
  const [state] = useBlockchainContext();
  const { logined } = state.authInfo

  return (
    <Layout>
      {!!logined && (
        <GameCom />
      )}

      <BetHistorys />
    </Layout>
  )
}