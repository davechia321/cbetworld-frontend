import React, { useEffect } from 'react';
import { Redirect } from 'react-router-dom';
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
import { GamePage } from './pages/gamePage';
import { useBlockchainContext } from './providers';
import { setStore, removeStore } from './providers';

function App() {
	// @ts-ignore
	const [state] = useBlockchainContext()

	useEffect(() => {
		const search = window.location.search
		const queryParams = new URLSearchParams(search);
		const referralUser = queryParams.get('rc')

		if (typeof referralUser === 'string') {
			setStore(referralUser, 'rc')
		} else removeStore('rc')
	}, [])

	return (
		<BrowserRouter>
			<Switch>
				<Route exact path="/" component={Home} />
				<Route exact path="/farm" component={Farm} />

				{state.authInfo.logined && (
					<Route exact
						component={FarmDetail}
						path="/farm-detail/:poolAddress"
					/>
				)}

				{state.authInfo.logined && (
					<Route exact
						component={GamePage}
						path="/casino/game/:poolAddress"
					/>
				)}

				{state.authInfo.logined && (
					<Route exact
						path="/affiliate"
						component={Affiliate}
					/>
				)}


				<Route exact path="*" >
					<Redirect to="/" />
				</Route>
			</Switch>

			<NotificationContainer />

			<Loading
				width={150}
				height={150}
				opacity={0.7}
				color={"white"}
				show={!!state.loading}
			/>
		</BrowserRouter>
	)
}

export default App
