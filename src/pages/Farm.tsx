import { Link } from 'react-router-dom';
import styled, { ThemeContext } from 'styled-components'
import React, { useContext, useEffect, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react/swiper-react.js';
import { FreeMode, Pagination, Autoplay } from "swiper";

import "swiper/swiper.min.css";
import '../assets/style/slider.css'
import "swiper/modules/free-mode/free-mode.min.css";
import "swiper/modules/pagination/pagination.min.css";

import Layout from '../components/Layout/Layout';
import { useBlockchainContext } from 'providers';
import line from '../assets/img/backline.webp'


const Farm = () => {
	// @ts-ignore
	const theme = useContext(ThemeContext)
	const [state] = useBlockchainContext();
	const [gamesList, setGamesList] = useState([])
	const [totalStake, setTotalStake] = useState<number>(0)

	useEffect(() => {
		let tempList = state?.gamesList;
		if (tempList?.length > 0) {
			setGamesList(tempList)
		} else if (gamesList?.length !== 0) {
			setGamesList([])
		}
	}, [state?.gamesList])

	useEffect(() => {
		let poolKeys = Object.keys(state.stakePools)
		let total = poolKeys.reduce((total, key) => {
			let poolInfo = state.stakePools[key]
			return total + poolInfo.total
		}, 0)

		if (totalStake !== total) {
			setTotalStake(total)
		}
	}, [state.stakePools])

	return (
		<Layout>
			<StyledFarmPanel>
				<div className="backimg">
					<img src={line} alt="line-back" />
				</div>

				<div className="container">
					<h1>CBC <span className='blue'>Staking</span></h1>

					<div className="justify mt3 ">
						<h3>Pick the gaming</h3>

						<div className='flex' style={{ borderRadius: '8px', zIndex: 100 }}>
							<h4 style={{ color: 'white', backgroundColor: '#02060A', padding: '1rem 1.2rem', borderRadius: '8px 0 0 8px', border: '1px solid #60ceff', borderRight: 'none' }}>
								Total Stake
							</h4>

							<h4 style={{ color: 'white', backgroundColor: theme.dropdown, padding: '1rem 1.2rem', borderRadius: '0 8px 8px 0' }}>
								{totalStake.toFixed(2)} <span className='blue'>CBT</span>
							</h4>
						</div>
					</div>

					<Swiper
						slidesPerView={window.innerWidth / 300}
						spaceBetween={10}
						freeMode={true}
						pagination={{
							clickable: true
						}}
						navigation={true}
						modules={[FreeMode, Pagination, Autoplay]}
						className="mySwiper"
						loop={true}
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
									flexDirection: 'row',
									justifyContent: 'center',
								}}
							>
								<Link className="card"
									to={`/farm-detail/${gameInfo?.poolAddress}`}
								>
									<img alt={gameInfo?.name}
										src={gameInfo?.gameImageUrl}
										className='casino-game-logo'
									/>
								</Link>
							</SwiperSlide>
						))}
					</Swiper>

					<p className='grey mt3 mb5'>You can stack for each games and receive more gifts</p>
				</div>
			</StyledFarmPanel>
		</Layout>
	)
}

export default Farm;


const StyledFarmPanel = styled.div`
	background: #154269;
	background: linear-gradient(143deg, #154269 0.00%, #010305 100.00%);
	width: 100%;
	padding: 3rem;
	position: relative;
	overflow: hidden;
	@media (max-width: 768px) {
		padding: 3rem 8px;
	}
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
`