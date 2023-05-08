import React, { useState, useEffect } from 'react'
import decode from "jwt-decode";
import { useWallet } from 'use-wallet'
import styled from 'styled-components'
import { Link, useHistory } from 'react-router-dom';
import detectEthereumProvider from '@metamask/detect-provider'

import Icon from '../Icon';
import Modal from '../Modal';
import config from '../../config.json';
import { restApi } from 'providers/restapi';
import networks from '../../blockchain/networks.json';
import { useBlockchainContext, getStore } from 'providers';
import { Notification } from '../notification/notification';
import { VipProgressModal } from '../vipProgress/vipProgress';
import { Now, tips, validateEmail, validateUsername } from '../../util';

import logo from '../../assets/img/logo.webp'
import cbcToken from '../../assets/img/cbcToken.png'

interface HeaderInterface {
	showLoginModal: boolean
	showRegisterModal: boolean
	showWalletModal: boolean
	showMenuModal: boolean
	signupmail: string
	signupname: string
	walletTab: number
	walletStatus: number
}

const signMessage = 'Welcome to CBETWORLD! \n Click to sign in and accept the Terms of Service. \n This request will not trigger a blockchain transaction or cost any gas fees. \n Wallet address: '
const Header = () => {
	// @ts-ignore
	const history = useHistory();
	const wallet: any = useWallet()
	const [state, { dispatch, authUpdate, deposit }] = useBlockchainContext()
	const { logined, token } = state.authInfo

	const [showVip, setShowVip] = useState<boolean>(false)
	const [status, setStatus] = React.useState<HeaderInterface>({
		showLoginModal: false,
		showRegisterModal: false,
		showWalletModal: false,
		showMenuModal: false,
		signupmail: '',
		signupname: '',
		walletTab: 1,
		walletStatus: 0, // 0: no metamask detect, 1: not connected, 2: connected
	})

	const updateStatus = (params: Partial<HeaderInterface>) => setStatus({ ...status, ...params })

	const login = async () => {
		// if metamask weren't installed
		if (status.walletStatus === 0) {
			return window.open("https://chrome.google.com/webstore/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn", "_blank");
		}

		// if metamask isn't connected
		if (wallet.status != "connected") {
			connectToMetamask();
			return 0;
		}

		// login in
		try {
			dispatch({ type: "loading", payload: true })
			const signature = await sign(signMessage + wallet.account)
			const params = {
				address: wallet.account,
				sign: signature,
			}

			const result = await restApi.login(params)
			if (result) {
				if (result?.status) {
					const token = result['token'];
					let data = decode(token) as any;

					authUpdate({
						token: token,
						logined: true,
						account: data.address,
						accountName: data.name,
						accountMail: data.email,
						referralCode: data.referralCode,
						lasttime: Now(),
					})

					tips("success", "Welcome to login");
					updateStatus({ showLoginModal: false, showMenuModal: false })
					history.push("/")
				} else {
					tips("error", result?.message || "Please enter all required data");
				}
			}

			dispatch({ type: "loading", payload: false })
		} catch (err) {
			dispatch({ type: "loading", payload: false })
			tips("error", err?.message || "Login failed");
		}
	}

	const signup = async () => {

		// if metamask weren't installed
		if (status.walletStatus === 0) {
			return window.open("https://chrome.google.com/webstore/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn", "_blank");
		}

		// if metamask isn't connected
		if (wallet.status != "connected") {
			connectToMetamask();
			return 0;
		}

		try {
			const name = status.signupname;
			const email = status.signupmail;
			if (email.trim() === "" || !validateEmail(email)) return tips("error", "Email format invalid");
			if (name.trim() === "" || !validateUsername(name)) return tips("error", "Name format invalid");


			dispatch({ type: "loading", payload: true })
			const signature = await sign(signMessage + wallet.account)
			const referralUser = getStore('rc')

			const params = {
				name: name,
				email: email,
				sign: signature,
				address: wallet.account,
				referralUser: referralUser
			}

			const result = await restApi.register(params)
			if (result) {
				if (result?.status) {
					tips("success", "Registered successfully");
					updateStatus({
						showRegisterModal: false,
						showLoginModal: true,
						showMenuModal: false
					});
				} else {
					tips("error", result?.message || "Invalid input value");
				}
			}

			dispatch({ type: "loading", payload: false })
		} catch (err) {
			dispatch({ type: "loading", payload: false })
			tips("error", err?.message || "Sign up failed");
		}
	}

	const logOut = () => {
		authUpdate({
			token: '',
			account: '',
			accountMail: '',
			accountName: '',
			logined: false,
			lasttime: 0,
			referralCode: '',

		})
		updateStatus({ showWalletModal: false, showMenuModal: false })
		wallet.reset()
	}

	// metamask actions
	const connectToMetamask = async () => {
		wallet.connect().then((res) => {
			(async () => {
				try {
					//if metamask is connected and wallet is not connected ( chain error))
					if (wallet.status === "error") {
						// if metamask connected
						var accounts = await window.ethereum.request({
							method: "eth_accounts",
						});
						if (accounts.length > 0) {
							await switchNetwork();
						}
					}
				} catch (err: any) {
					console.log(err.message);
				}
			})();
		});
	};

	const detect = async () => {
		const provider = await detectEthereumProvider()
		if (provider) {
			updateStatus({ walletStatus: 1 })
		} else {
			updateStatus({ walletStatus: 0 })
		}
	}

	const switchNetwork = async () => {
		try {
			await window.ethereum.request({
				method: 'wallet_switchEthereumChain',
				params: [{ chainId: '0x' + Number(config.CHAINID).toString(16) }],
			})
		} catch (error) {
			console.log("switchNetwork", error.code)
			// if user didn't reject
			if (error.code != 4001)
				addNetwork(config.CHAINID)
		}
	}

	const addNetwork = async (chainId: number) => {
		try {
			const network = networks.find((data) => data.chainId == chainId);
			await window.ethereum.request({
				method: 'wallet_addEthereumChain',
				params: [
					{
						chainId: `0x${Number(chainId).toString(16)}`,
						chainName: network.name,
						nativeCurrency: {
							name: network.name,
							symbol: network.symbol,
							decimals: network.decimals,
						},
						rpcUrls: [network.rpc],
						blockExplorerUrls: [network.explorer],
					},
				],
			})
		} catch (err) {
			tips('warning', "Error add network ")
		}
	}

	const sign = async (signMessage: string) => {
		try {
			const signature = await wallet.ethereum?.request({
				method: 'personal_sign',
				params: [
					signMessage,
					wallet.account,
				],
			})

			return signature
		} catch (err) {
			console.log(err)
		}
	}

	React.useEffect(() => {
		detect()
	}, [])

	const [depositAmount, setDepositAmount] = useState<number>(0)
	const [withAmount, setWithAmount] = useState<number>(0)
	const [withAddr, setWithAddr] = useState<string>('')


	const depositClick = async () => {
		let balance = Number(depositAmount) || 0
		if (!balance || balance < 0) {
			tips("error", "balance error");
			return;
		}

		let result = await deposit(balance)
		if (!result) return;

		console.log(result)
		updateStatus({ showWalletModal: false })
	}

	const withDrawFunc = async () => {
		if (!withAddr) {
			tips("error", "Target address is required")
		} else if (state.balance < 10) {
			tips("error", "Account balance is not enough")
		} else if (withAmount < 10) {
			tips("error", "min withdraw balance is 10")
		} else if (withAmount > state.balance) {
			tips("error", "max withdraw balance is " + state.balance)
		} else {
			dispatch({ type: "loading", payload: true })

			let message = 'withdraw ' + withAmount
			const signature = await sign(message)

			const withDrawData = {
				withdrawAmount: withAmount,
				signature: signature,
				targetAddr: withAddr,
			}

			let result = await restApi.withdrawRequest(withDrawData, token)

			if (result.status) {
				let userData = result.userData
				updateStatus({ showWalletModal: false })

				let tempBalance = userData?.balance - withAmount
				dispatch({ type: "balance", payload: tempBalance });
			}

			dispatch({ type: "loading", payload: false })
		}
	}

	return (
		<StyledHeader>
			<header>
				<Link className="logo" to={"/"}>
					<img src={logo} />
					<h2>CBETWORLD</h2>
				</Link>

				<div className="container">
					<div className="justify">
						<div></div>
						{!logined && (<div></div>)}

						{logined && (
							<div className='balance' style={{ display: window.innerWidth > 1280 ? 'flex' : 'none' }}>
								<div className="flex middle coin">
									{state?.balance.toFixed(3) || 0}
									<img src={cbcToken} alt='coin'
										style={{ marginLeft: '8px' }}
										className='cbc-token'
									/>
								</div>

								<div className="wallet"
									onClick={() => { updateStatus({ showWalletModal: true }) }}
								>
									Wallet
								</div>
							</div>
						)}

						{logined && (
							<div className="flex middle">
								<div className="search">
									<div className="icon">
										<Icon icon="Search" height={18}></Icon>
									</div>

									<input type="text" placeholder='Search' />
								</div>

								<div className="menus">
									<div className='mr3 cursor-pointer'
										onClick={() => { setShowVip(true) }}
									>
										<Icon icon="User" />
									</div>

									<Notification />

									<div className='cursor ml1 mr3'
										style={{ color: '#7c7c7c' }}
										onClick={() => { logOut() }}
									>
										<Icon icon="Logout" size={24} />
									</div>
								</div>
							</div>
						)}

						{!logined && (
							<div className="flex center" style={{ display: window.innerWidth > 768 ? 'flex' : 'none' }}>
								<div className='sign-in' onClick={() => { updateStatus({ showLoginModal: true }) }}>SIGN IN</div>
								<div className='sign-up' onClick={() => { updateStatus({ showRegisterModal: true }) }}>REGISTER</div>
							</div>
						)}
					</div>
				</div>

				<div className='pointer'
					onClick={() => { updateStatus({ showMenuModal: true }) }}
					style={{ display: window.innerWidth < 768 ? 'flex' : 'none' }}
				>
					<Icon icon='Menu' size={20} margin={14}></Icon>
				</div>
			</header>

			{status.showMenuModal && (
				<StyledModal>
					<div className="overlay"
						onClick={() => {
							updateStatus({ showMenuModal: false })
						}}
					/>

					<div className="modal-container">
						<div className='cursor' style={{ position: 'fixed', right: '1rem', top: '1rem' }} onClick={() => { updateStatus({ showMenuModal: false }) }}>
							<Icon icon="Close" marginLeft={10} size={22} />
						</div>

						<StyledMenubar>
							<Link to="/casino"
								className="menu"
								onClick={() => { updateStatus({ showMenuModal: false }) }}
							>
								<div className="icon" >
									<Icon icon="Casino" size={20} />
								</div>

								<p className='p0 m0'>Casino</p>
							</Link>

							<Link to="/farm"
								className="menu"
								onClick={() => { updateStatus({ showMenuModal: false }) }}
							>
								<div className="icon" >
									<Icon icon="Stake" size={20} />
								</div>

								<p className='p0 m0'>Stake</p>
							</Link>

							{/* <Link to="/promotion"
								className="menu"
								onClick={() => { updateStatus({ showMenuModal: false }) }}
							>
								<div className="icon" >
									<Icon icon="Promotion" size={17} height={20} />
								</div>

								<p className='p0 m0'>Promotions</p>
							</Link> */}

							{logined && (
								<Link to="/affiliate"
									className="menu"
									onClick={() => { updateStatus({ showMenuModal: false }) }}
								>
									<div className="icon" >
										<Icon icon="Stake" size={20} />
									</div>

									<p className='p0 m0'>Sponsership</p>
								</Link>
							)}

							{/* <Link to="/blog"
								className="menu"
								onClick={() => { updateStatus({ showMenuModal: false }) }}
							>
								<div className="icon" >
									<Icon icon="Blog" size={20} />
								</div>

								<p className='p0 m0'>Blog</p>
							</Link> */}

							{/* <Link to="/support"
								className="menu"
								onClick={() => { updateStatus({ showMenuModal: false }) }}
							>
								<div className="icon" >
									<Icon icon="Support" size={20} />
								</div>

								<p className="p0 m0">Live Support</p>
							</Link> */}
						</StyledMenubar>

						<div className='mt3'>
							{logined && (
								<div className="flex middle center mt3 mb3">
									<Link to="/" className='mr3'>
										<Icon icon="User" />
									</Link>

									<Link to="/" className='ml1 mr3'>
										<Icon icon="Chat" size={19} />
									</Link>

									<div className='cursor ml1 mr3'
										style={{ color: '#7c7c7c' }}
										onClick={() => { logOut() }}
									>
										<Icon icon="Logout" size={24} />
									</div>
								</div>
							)}

							<div className="search" style={{ width: '100%', margin: '1rem 0' }}>
								<div className="icon">
									<Icon icon="Search" height={18}></Icon>
								</div>
								<input type="text" placeholder='Search' />
							</div>

							{logined && (
								<div className='balance'>
									<div className="flex middle coin">
										{state?.balance.toFixed(3) || 0}
										<img src={cbcToken} alt='coin'
											style={{ marginLeft: '8px' }}
											className='cbc-token'
										/>
									</div>
									<div className="wallet" onClick={() => { updateStatus({ showWalletModal: true }) }}>Wallet</div>
								</div>
							)}
						</div>

						{!logined && (
							<div className="flex center mt1" >
								<div className='sign-in' onClick={() => { updateStatus({ showLoginModal: true }) }}>SIGN IN</div>
								<div className='sign-up' onClick={() => { updateStatus({ showRegisterModal: true }) }}>REGISTER</div>
							</div>
						)}
					</div>
				</StyledModal>
			)}

			{/* rgister modal */}
			<Modal onClose={() => { updateStatus({ showRegisterModal: false }) }} show={status.showRegisterModal} >
				<div style={{ position: 'absolute', right: '1rem', top: '1rem', cursor: 'pointer' }} onClick={() => { updateStatus({ showRegisterModal: false }) }}>
					<Icon icon="Close" size={22} />
				</div>

				<h1 className='text-center mt3'>REGISTER</h1>
				<p className='mt3 mb1'>Email</p>

				<input type="text"
					style={{ width: '100%', fontSize: '18px' }}
					value={status.signupmail}
					onChange={(v) => { updateStatus({ signupmail: v.target.value }) }}
				/>

				<p className='mt3 mb1'>Username</p>

				<input type="text"
					style={{ width: '100%', fontSize: '18px' }}
					value={status.signupname}
					onChange={(v) => { updateStatus({ signupname: v.target.value }) }}
				/>

				<button className="btn mt3" style={{ backgroundColor: '#1F8A00' }} onClick={signup}>
					{wallet.status !== "connected" && ("Connect metamask")}
					{wallet.status === "connected" && ("Sign")}
				</button>

				<p className='text-center'>Already have an account? <span style={{ color: '#1F8A00', cursor: 'pointer' }} onClick={() => { updateStatus({ showLoginModal: true, showRegisterModal: false }) }}>Sign In</span></p>
			</Modal>

			{/* login modal */}
			<Modal onClose={() => { updateStatus({ showLoginModal: false }) }} show={status.showLoginModal} >
				<div
					onClick={() => { updateStatus({ showLoginModal: false }) }}
					style={{
						position: 'absolute',
						right: '1rem',
						top: '1rem',
						cursor: 'pointer'
					}}
				>
					<Icon icon="Close" size={22} />
				</div>

				<h1 className='text-center mt3'>
					SIGN IN
				</h1>

				<button className="btn mt3" style={{ backgroundColor: '#1F8A00' }} onClick={login}>
					{wallet.status !== "connected" && ("Connect metamask")}
					{wallet.status === "connected" && ("Sign")}
				</button>

				<p className='text-center'>Forgot Password?</p>
				<p className='text-center'>New user? <span style={{ color: '#1F8A00', cursor: 'pointer' }} onClick={() => { updateStatus({ showLoginModal: false, showRegisterModal: true }) }}>Sign UP Now</span></p>
			</Modal>

			<Modal show={status.showWalletModal}
				onClose={() => { updateStatus({ showWalletModal: false }) }}
			>
				<div className="flex center mt1">
					<StyledTab>
						<div className={`menu ${status.walletTab === 1 ? 'active' : ''}`} onClick={() => { updateStatus({ walletTab: 1 }) }}>
							Deposit
						</div>

						<div className={`menu ${status.walletTab === 2 ? 'active' : ''}`} onClick={() => { updateStatus({ walletTab: 2 }) }}>
							Withdraw
						</div>
					</StyledTab>
				</div>

				{status.walletTab === 1 && (
					<>
						<div className='balance-wrapper'>
							<p className='mt3 mb1'>Amount</p>

							<div className='balance-max'>
								<span>Balance: {state.amount}</span>

								<div className='max-btn'
									onClick={() => { setDepositAmount(state.amount) }}
								>
									Max
								</div>
							</div>
						</div>

						<input type="number"
							value={depositAmount}
							style={{ width: '100%', fontSize: '18px' }}
							onChange={({ target }) => {
								let value = Number(target.value)
								setDepositAmount(value)
							}}
						/>

						<button className="btn mt3 mb5"
							style={{ backgroundColor: '#1F8A00' }}
							onClick={depositClick}
						>
							Deposit
						</button>
					</>
				)}

				{status.walletTab === 2 && (
					<>
						<p className='mt3 mb1'>Target address</p>

						<input type="text"
							value={withAddr}
							onChange={({ target }) => {
								setWithAddr(target.value)
							}}
							style={{ width: '100%', fontSize: '18px' }}
						/>

						<div className='balance-wrapper'>
							<p className='mt3 mb1'>Withdraw Amount</p>

							<div className='balance-max'>
								<span>Balance: {state.balance}</span>

								<div className='max-btn'
									onClick={() => { setWithAmount(state.balance) }}
								>
									Max
								</div>
							</div>
						</div>

						<input type="number"
							style={{ width: '100%', fontSize: '18px' }}
							value={withAmount}
							onChange={({ target }) => {
								let value = Number(target.value)
								setWithAmount(value)
							}}
						/>

						<button className="btn mt3 mb5"
							style={{ backgroundColor: '#1F8A00' }}
							onClick={withDrawFunc}
						>
							WITHDRAW
						</button>
					</>
				)}
			</Modal>

			<VipProgressModal showModal={showVip}
				closeModal={() => { setShowVip(false) }}
			/>
		</StyledHeader>
	)
};

export default Header;

const StyledMenubar = styled.div`
	.menu{
		display: flex;
		align-items: center;
		color:  ${({ theme }) => (theme.white)};
		text-decoration: none;
		.icon{
			padding: 8px;
			border-radius: 8px;
			display: flex;
			align-items: center;
			color: #2072b7;
			background-color:  ${({ theme }) => (theme.menuiconbg)};
			margin-right: 1rem;
			transition: 0.2s;
		}
		cursor: pointer;
		padding: 4px 0;
		min-width: 250px;
		font-size: 1.2rem;
		transition: 0.2s;
		&:hover {
			.icon {
				color: #2491ed;
				background-color:  #1c527e;
			}
		}
	}
`


const StyledModal = styled.div`
	display: flex;
	position: fixed;
	width: 100vw;
	height: 100vh;
	z-index: 10001;
	top: 0;
	left: 0;
	flex-direction: row;

	justify-content: flex-end;
	-webkit-animation: fadein 0.2s; /* Safari, Chrome and Opera > 12.1 */
	   -moz-animation: fadein 0.2s; /* Firefox < 16 */
		-ms-animation: fadein 0.2s; /* Internet Explorer */
		 -o-animation: fadein 0.2s; /* Opera < 12.1 */
			animation: fadein 0.2s;
	@keyframes fadein {
		from { opacity: 0; }
		to   { opacity: 1; }
	}
	.overlay{
		position: fixed;
		background-color: ${({ theme }) => theme.modalOverlay};
		width: 100%;
		height: 100%;
		left: 0;
		top: 0;
		opacity: ${({ theme }) => theme.modalOpacity};
	}
	.modal-container{
		display: block;
		height: 100vh;
		background-color:#1c1c1c;
		color: ${({ theme }) => theme.text};
		padding: 5rem 2rem 2rem;
		position: absolute;
		max-width: 600px;
		min-width: 300px;
		margin-left: auto;
		width: 50%;
		z-index: 10002;
		max-height: 100vh;
		overflow-y: auto;
		@media (max-width: 768px) {
			margin: 0;
			width: 100%;
			max-width: 100vw;
			border-radius: 0;
			position: fixed;
			bottom: 0;
			left: 0;
			max-height: 100vh;
			padding: 5rem 1rem;
		}
	}

	
	.btn {
		display: block;
		cursor: pointer;
		border-radius: 8px;
		padding:  1rem;
		width: 100%;
		text-align: center;
		color: ${({ theme }) => (theme.white)};
		border: none;
		font-weight: bold;
		font-size: 1rem;
		&:hover {
			filter: brightness(0.9);
		}
	}

	.menus {
		display: flex;
		align-items: center;
	}
	.search {
		border-color: #7c7c7c;
		border-width: 1px;
		border-style: solid;
		border-radius: 35px;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 2rem;
		.icon{
			margin: 0 0 0 1rem;
		}
		input {
			border: none;
			outline: none;
			background-color: transparent;
			width: 100px;
			margin: 0;
			padding: 8px 1rem;
			font-size: 1rem;
			@media (max-width: 768px) {
				width: 100%;
			}
		}
	}

	.balance {
		border-color: #16436a;
		border-width: 1px;
		border-style: solid;
		border-radius: 35px;
		display: flex;
		justify-content: space-between;
		.coin{
			margin: 0 1rem;
		}
		.wallet {
			right: 0;
			top: 0;
			cursor: pointer;
			background: #17a3c4;
			background: linear-gradient(96deg, #17a3c4 0.00%, #0a5096 100.00%);
			border-radius: 35px;
			padding: 8px 1rem;
			border-width: 1px;
			border-style: solid;
			border-color:   ${({ theme }) => (theme.header)};
			color:   ${({ theme }) => (theme.white)};
			min-width: 120px;
			text-align: center;
			&:hover {
				background: linear-gradient(36deg, #17a3c4 0.00%, #0a5096 100.00%);
			}
		}
	}
	.sign-in{
		cursor: pointer;
		background: #17a3c4;
		background: linear-gradient(96deg, #17a3c4 0.00%, #0a5096 100.00%);
		border-radius: 35px;
		padding: 8px 1rem;
		margin: 8px;
		border-width: 1px;
		border-style: solid;
		border-color:   ${({ theme }) => (theme.header)};
		color:   ${({ theme }) => (theme.white)};
		min-width: 120px;
		text-align: center;
		&:hover {
			background: linear-gradient(36deg, #17a3c4 0.00%, #0a5096 100.00%);
		}
	}
	.sign-up{
		cursor: pointer;
		background: #17a3c4;
		background: transparent;
		border-radius: 35px;
		padding: 8px 1rem;
		margin: 8px;
		border-width: 1px;
		border-style: solid;
		border-color: #39caff;
		color:   ${({ theme }) => (theme.white)};
		min-width: 120px;
		text-align: center;
		&:hover {
			border-color: #44ddff;
		}
	}
`

const StyledTab = styled.div`
	background-color: #021321;
	padding: 4px 2rem;
	display: flex;
	align-items: center;
	border-radius: 45px;
	.menu{
		cursor: pointer;
		margin: 0 4px;
		border-radius: 45px;
		background-color: transparent;
		color:  ${({ theme }) => (theme.grey)};
		padding: 10px 1rem;
		&.active {
			background-color: #154269;
			color: white;
		}
		&:hover {
			background-color: #054269;
			color: white;
		}
	}
`
const StyledHeader = styled.div`
	background-color:  ${({ theme }) => (theme.header)};
	padding: 8px 1rem;
	position: fixed;
	left: 0;
	top: 0;
	z-index: 10000;
	width: 100%;
	@media (max-width: 768px) {
		padding: 0.5rem 0;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		.sign-in{
			cursor: pointer;
			background: #17a3c4;
			background: linear-gradient(96deg, #17a3c4 0.00%, #0a5096 100.00%);
			border-radius: 35px;
			padding: 8px 1rem;
			margin: 8px;
			border-width: 1px;
			border-style: solid;
			border-color:   ${({ theme }) => (theme.header)};
			color:   ${({ theme }) => (theme.white)};
			min-width: 120px;
			text-align: center;
			&:hover {
				background: linear-gradient(36deg, #17a3c4 0.00%, #0a5096 100.00%);
			}
		}
		.sign-up{
			cursor: pointer;
			background: #17a3c4;
			background: transparent;
			border-radius: 35px;
			padding: 8px 1rem;
			margin: 8px;
			border-width: 1px;
			border-style: solid;
			border-color: #39caff;
			color:   ${({ theme }) => (theme.white)};
			min-width: 120px;
			text-align: center;
			&:hover {
				border-color: #44ddff;
			}
		}
	}
	.logo{
		display: flex;
		align-items: center;
		margin: 0 1rem;
		img {
			width: 60px;
		}
		text-decoration: none;
		color: ${({ theme }) => (theme.white)};
		@media (max-width: 768px) {
			img {
				width: 60px;
			}
			h2 {
				font-size: 1.4rem;
			}
		}
	}

	.btn {
		display: block;
		cursor: pointer;
		border-radius: 8px;
		padding:  1rem;
		width: 100%;
		text-align: center;
		color: ${({ theme }) => (theme.white)};
		border: none;
		font-weight: bold;
		font-size: 1rem;
		&:hover {
			filter: brightness(0.9);
		}
	}

	.menus {
		display: flex;
		align-items: center;
		@media (max-width: 768px) {
			display: none;
		}
	}
	.search {
		border-color: #7c7c7c;
		border-width: 1px;
		border-style: solid;
		border-radius: 35px;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 2rem;
		.icon{
			margin: 0 0 0 1rem;
		}
		input {
			border: none;
			outline: none;
			background-color: transparent;
			width: 100px;
			margin: 0;
			padding: 8px 1rem;
			font-size: 1rem;
			@media (max-width: 768px) {
				width: 100%;
			}
		}
		@media (max-width: 768px) {
			display: none;
		}
	}

	.balance {
		border-color: #16436a;
		border-width: 1px;
		border-style: solid;
		border-radius: 35px;
		display: flex;
		justify-content: space-between;
		.coin{
			margin: 0 1rem;
		}
		.wallet {
			right: 0;
			top: 0;
			cursor: pointer;
			background: #17a3c4;
			background: linear-gradient(96deg, #17a3c4 0.00%, #0a5096 100.00%);
			border-radius: 35px;
			padding: 8px 1rem;
			border-width: 1px;
			border-style: solid;
			border-color:   ${({ theme }) => (theme.header)};
			color:   ${({ theme }) => (theme.white)};
			min-width: 120px;
			text-align: center;
			&:hover {
				background: linear-gradient(36deg, #17a3c4 0.00%, #0a5096 100.00%);
			}
		}
	}
`