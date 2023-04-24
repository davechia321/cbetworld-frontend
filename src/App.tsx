import React from 'react';
import { BrowserRouter, Switch, Route } from 'react-router-dom'
import { NotificationContainer } from 'react-notifications';
import 'react-notifications/lib/notifications.css';
import './assets/style/index.scss'

import Home from './pages/Home';
import Farm from './pages/Farm';
import Affiliate from './pages/Affiliate';
import Loading from './components/Loading';
import FarmDetail from './pages/FarmDetail';
import { useBlockchainContext } from 'providers';


function App() {
	// @ts-ignore
	const [state] = useBlockchainContext()
	const { loading } = state.authInfo

	return (
		<BrowserRouter>
			<Switch>
				<Route exact path="/" component={Home}></Route>
				<Route exact path="/farm" component={Farm}></Route>
				<Route exact path="/farm-detail" component={FarmDetail}></Route>
				<Route exact path="/affiliate" component={Affiliate}></Route>
				<Route exact path="*" component={Home}></Route>
			</Switch>
			<NotificationContainer />
			<Loading width={150} height={150} color={"white"} opacity={0.7} show={!!loading} />
		</BrowserRouter>
	)
}

export default App
