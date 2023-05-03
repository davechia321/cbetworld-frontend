import React from 'react';
import { BrowserRouter, Switch, Route } from 'react-router-dom'
import { NotificationContainer } from 'react-notifications';

import './assets/style/index.scss'
import './assets/style/global.scss'
import 'react-notifications/lib/notifications.css';

import Farm from './pages/Farm';
import { Home } from './pages/Home';
import Affiliate from './pages/Affiliate';
import Loading from './components/Loading';
import FarmDetail from './pages/FarmDetail';
import { useBlockchainContext } from 'providers';
import { GamePage } from './pages/gamePage';


function App() {
	// @ts-ignore
	const [state] = useBlockchainContext()
	const { loading } = state.authInfo

	return (
		<BrowserRouter>
			<Switch>
				<Route exact path="/" component={Home} />
				<Route exact path="/farm" component={Farm} />
				<Route exact path="/farm-detail/:poolAddress" component={FarmDetail} />
				<Route exact path="/affiliate" component={Affiliate} />
				<Route exact path="/casino/game/:poolAddress" component={GamePage} />
				<Route exact path="*" component={Home} />
			</Switch>

			<NotificationContainer />

			<Loading
				width={150}
				height={150}
				opacity={0.7}
				color={"white"}
				show={!!loading}
			/>
		</BrowserRouter>
	)
}

export default App
