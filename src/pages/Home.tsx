import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useEffect, useState, memo } from 'react';
import { FreeMode, Pagination, Autoplay } from "swiper";
import { Swiper, SwiperSlide } from 'swiper/react/swiper-react.js';

import Icon from '../components/Icon';
import Dropdown from '../components/Dropdown';
import Layout from '../components/Layout/Layout';
import { useBlockchainContext } from '../providers';
import { VipProgress } from '../components/vipProgress/vipProgress';
import { VipProgressModal } from '../components/vipProgress/vipProgress';

import "swiper/swiper.min.css";
import "swiper/modules/free-mode/free-mode.min.css";
import "swiper/modules/pagination/pagination.min.css";
import '../assets/style/slider.css'

import line from '../assets/img/backline.webp'
import cbcToken from '../assets/img/cbcToken.png'
import casino from '../assets/img/casinoback.png'

export const Home = memo(() => {
	const [state] = useBlockchainContext();

	const [showVip, setShowVip] = useState<boolean>(false)
	const [sortType, setsortType] = useState<string>('popular')
	const [gamesList, setGamesList] = useState<GameInfoObject[]>([])
	const [searchGame, setSearchGame] = useState<string>('')

	useEffect(() => {
		getGamesList()
	}, [state?.gamesList, searchGame])

	const getGamesList = async () => {
		let tempList = state?.gamesList;

		tempList = tempList.filter((data: GameInfoObject) => {
			let tempName = data.name.toLowerCase()
			let searchName = searchGame.toLowerCase()
			return tempName.includes(searchName)
		})

		setGamesList(tempList)
	}

	const viewAll = () => {
		if (searchGame !== '') {
			setSearchGame('')
		}
	}

	return (
		<Layout>
			<StyledAbout>
				<div className="backimg">
					<img src={line} alt="line-back" />
				</div>

				<div className="container">
					<div className="row">
						<div onClick={() => { setShowVip(true) }}
							className="col-lg-4 col-sm-12 cursor-pointer"
						>
							{state.authInfo.logined && (
								<h2>Welcome back, <span className='blue'>Loganworld</span></h2>
							)}

							{!state.authInfo.logined && (
								<>
									<h2>Welcome to CBET World!</h2>

									<span>
										Sign up today to unlock the full potential of CBET World and embark on an unforgettable journey of entertainment and winnings.
										Start your adventure now
									</span>
								</>
							)}

							<VipProgress />
						</div>

						<div className="col-lg-8 col-sm-12 flex center middle">
							<img src={casino} alt="casino" className='casino-img' />
						</div>
					</div>
				</div>
			</StyledAbout>

			<StyledCardPanel>
				<div className="container">
					<div className="search-bar mb3">
						<div className="search-input">
							<div className="icon">
								<Icon size={20}
									icon="Search"
									marginLeft={20}
									height={22}
								/>
							</div>

							<input type="text"
								value={searchGame}
								placeholder='Search your game'
								onChange={({ target }: any) => {
									setSearchGame(target.value)
								}}
							/>

							<button onClick={viewAll}>VIEW ALL</button>
						</div>

						<div className="flex middle sort right">
							<div className="flex middle mr3">
								<Icon size={16}
									icon="Sort"
									height={25}
									margin={10}
									marginLeft={10}
								/>

								<p>Sort By</p>
							</div>

							<Dropdown selectedKey={sortType}
								onChange={(key: string) => { setsortType(key) }}
								values={[
									{ name: "Popular", key: "popular" },
									{ name: "Latest", key: "Latest" }
								]}
							/>
						</div>
					</div>

					<Swiper
						loop={false}
						freeMode={true}
						navigation={true}
						spaceBetween={10}
						className="mySwiper"
						pagination={{ clickable: true }}
						slidesPerView={window.innerWidth / 300}
						modules={[FreeMode, Pagination, Autoplay]}
						autoplay={{
							delay: 2000,
							disableOnInteraction: false
						}}
					>
						{gamesList.map((gameInfo, key) => (
							<SwiperSlide
								key={key}
								style={{
									display: 'flex',
									justifyContent: 'center',
									flexDirection: 'row'
								}}>
								<Link className="card"
									to={`/casino/game/${gameInfo.poolAddress}`}
								>
									<img alt={gameInfo?.name}
										src={gameInfo?.gameImageUrl}
										className='casino-game-logo'
									/>
								</Link>
							</SwiperSlide>
						))}
					</Swiper>
				</div>
			</StyledCardPanel>

			<BetHistorys />

			<VipProgressModal showModal={showVip}
				closeModal={() => { setShowVip(false) }}
			/>
		</Layout>
	)
})

export const BetHistorys = () => {
	const [state] = useBlockchainContext();
	const [myBetTap, setMyBetTap] = useState<Boolean>(false)
	const [betHistory, setBetHistory] = useState<BetHistoryObject[]>([])

	useEffect(() => {
		let tempShowLists = []
		let tempHistorys = state.betHistorys
		let userName = state.authInfo.accountName

		if (myBetTap) {
			tempShowLists = tempHistorys.filter((data: BetHistoryObject) => {
				return data.name === userName
			})
		} else tempShowLists = tempHistorys

		setBetHistory(tempShowLists)
	}, [state.betHistorys, myBetTap])

	useEffect(() => {
		if (!state.authInfo.logined) {
			if (myBetTap) {
				setMyBetTap(false)
			}
		}
	}, [state.authInfo.logined])

	const activeMybetTap = () => { setMyBetTap(true) }
	const unActiveMybetTap = () => { setMyBetTap(false) }

	return (
		<StyledBetPanel>
			<div className="container">
				<div className="panel">
					<div className="tab-list">
						<div className={`tab-menu ${!myBetTap && 'active'}`} onClick={unActiveMybetTap}>
							Casino Bets
						</div>

						{state.authInfo.logined && (
							<div className={`tab-menu ${myBetTap && ('active')}`} onClick={activeMybetTap}>
								My Bets
							</div>
						)}
					</div>

					<div className="table mt3">
						<div className="tr th">
							<div className="td">Game</div>
							<div className="td">User</div>
							<div className="td">Time</div>
							<div className="td">Type</div>
							<div className="td">Amount</div>
						</div>

						<div className="tbody">
							{betHistory.map((history, key) => (
								<BetTableItem key={key}
									history={history}
								/>
							))}
						</div>
					</div>
				</div>
			</div>
		</StyledBetPanel>
	)
}

const BetTableItem = ({ history }: { history: BetHistoryObject }) => {
	return (
		<div className="tr">
			<div className="td">{history.gameName}</div>
			<div className="td">{history.name}</div>
			<div className="td">{history.time}</div>
			<div className="td">{history.type}</div>

			<div className="td">
				<span className=''>
					{history.amount.toFixed(2)}
				</span>

				<img src={cbcToken} alt="coin-img"
					style={{ margin: '0 8px' }}
					className='cbc-token'
				/>
			</div>
		</div>
	)
}

const StyledBetPanel = styled.div`
	padding: 3rem;

	.panel {
		background-color: #072d4e;
		border-radius: 30px;
		padding: 1rem;
		.green {
			color: #33E24E;
		}
		.table{
			.tbody{
				max-height: 700px;
				overflow: auto;
			}

			.tr{
				display: flex;
				transition: 0.1s;
				cursor: pointer;
				padding: 1rem 0;
				border-radius: 8px;

				&:hover {
					background-color: #00466e!important;
				}

				.td {
					padding: 0 1rem;
					display: flex;
					min-width: 100px;
					align-items: center;
					&:nth-child(1) { flex:2;}
					&:nth-child(2) { flex:2;}
					&:nth-child(3) { flex:2;}
					&:nth-child(4) { flex:2;}
					&:nth-child(5) { flex:2;}
					&:nth-child(6) { flex:2;}
					@media (max-width: 768px) {
						padding: 0;
					}
				}

				&.th {
					color: #a3a3a3;
					@media (max-width: 768px) {
						display: none;
					}
				}

				&:nth-child(2n) {
					background-color: #002443;
				}
			}
		}
	}
	.tab-list {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		.tab-menu {
			transition: 0.2s;
			cursor: pointer;
			background: #02223d;
			border-radius: 1rem;
			padding: 1rem 2rem;
			margin-right: 1rem;
			border: none;
			color:   ${({ theme }) => (theme.white)};
			min-width: 120px;
			text-align: center;
			&:hover {
				&.active {
					background: linear-gradient(36deg, #17a3c4 0.00%, #0a5096 100.00%);
				}
				background: #0c3c64;
			}
			&.active {
				background: linear-gradient(96deg, #17a3c4 0.00%, #0a5096 100.00%);
			}
			@media (max-width: 768px) {
				padding: 10px;
				margin: 4px auto;
			}
		}
	}
	@media (max-width: 768px) {
		padding: 3rem 8px;	
	}
`

const StyledCardPanel = styled.div`
	padding: 3rem;
	.search-bar{
		display: flex;
		align-items: center;
		justify-content: space-between;
		.search-input {
			flex: 9;
			display: flex;
			align-items: center;
			justify-content: center;
			position: relative;
			background-color: #011c33;
			border: 1px solid none;
			border-radius: 40px;
			padding: 0;
			input {
				font-size: 1.2rem;
				color: ${({ theme }) => (theme.white)};
				border: none;
				background: none;
				width: 100%;
				margin: 0 1rem;
				outline: none;
				@media (max-width: 768px) {
					margin: 0;
				}
			}
			button {
				cursor: pointer;
				background: #17a3c4;
				background: linear-gradient(96deg, #17a3c4 0.00%, #0a5096 100.00%);
				border-radius: 35px;
				padding: 8px 1rem;
				margin: 8px;
				color:   ${({ theme }) => (theme.white)};
				border: none;
				min-width: 120px;
				text-align: center;
				&:hover {
					background: linear-gradient(36deg, #17a3c4 0.00%, #0a5096 100.00%);
				}
			}
		}
		.sort {
			flex: 3;
			@media (max-width: 768px) {
				justify-content: center;
			}
		}
		@media (max-width: 768px) {
			display: block;	
		}
	}
	.card{
		cursor: pointer;
		border-radius: 1rem;
		overflow: hidden;
		img {
			width: 100%;
			transition: 0.2s;
			border-radius: 1rem;
			max-width: 250px;
			&:hover {
				transform: scale(1.06);
				filter: 
			}
		}
	}
	@media (max-width: 768px) {
		padding: 3rem 8px;
	}
`

const StyledAbout = styled.div`
	background: #154269;
	background: linear-gradient(143deg, #154269 0.00%, #010305 100.00%);
	width: 100%;
	padding: 3rem;
	position: relative;
	overflow: hidden;
	.blue {
		color: ${({ theme }) => (theme.bluetext)};
	}
	.grey {
		color: ${({ theme }) => (theme.grey)};
	}
	.backimg {
		img {
			width: 700px;
			position: absolute;
			top: 0;
			right: 0;
			z-index: 0;
			-webkit-animation: line-animation 3s infinite; /* Safari, Chrome and Opera > 12.1 */
			-moz-animation: line-animation 3s infinite; /* Firefox < 16 */
			-ms-animation: line-animation 3s infinite; /* Internet Explorer */
			-o-animation: line-animation 3s infinite; /* Opera < 12.1 */
				animation: line-animation 3s infinite;
		}	
		@keyframes line-animation {
			0% { opacity: 0.6;  }
			25% { opacity: 0.7; }
			50% { opacity: 0.9; }
			75%   { opacity: 1; }
			100%   { opacity: 0.6; }
		}
	}
	.casino-img {
		-webkit-animation: img-animation 16s infinite; /* Safari, Chrome and Opera > 12.1 */
			-moz-animation: img-animation 16s infinite; /* Firefox < 16 */
			-ms-animation: img-animation 16s infinite; /* Internet Explorer */
			-o-animation: img-animation 16s infinite; /* Opera < 12.1 */
				animation: img-animation 16s infinite;
		@keyframes img-animation {
			0% { 
				transform: translateY(-2px);
			}
			15% {
				transform: translateY(5px) translateX(-2px) translateZ(3px);
			}
			30% {
				transform: translateY(5px) translateX(5px) translateZ(-3px);
			}
			50% {
				transform: translateY(-3px) translateX(-3px) translateZ(-5px);
			}
			65% {
				transform: translateY(6px) translateX(2px) translateZ(5px);
			}
			80% {
				transform: translateY(5px) translateX(2px) translateZ(3px);
			}
			100% {
				transform: none;
			}
		}
        @media (max-width: 768px) {
			width: 250px;
		}
	}
	@media (max-width: 768px) {
		h2 {
			font-size: 1.1rem;
		}
		padding: 3rem 8px;
	}
`