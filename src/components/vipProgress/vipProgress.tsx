import React from 'react'
import styled, { ThemeContext } from 'styled-components';
import { useContext, useEffect, useState, memo } from 'react';
import FileDownloadDoneIcon from '@mui/icons-material/FileDownloadDone';

import './vipProgress.scss'

import Icon from '../Icon'
import Modal from '../Modal';
import Progress from '../Progress'
import { restApi } from '../../providers/restapi';
import { useBlockchainContext } from '../../providers';

import vip from '../../assets/img/vip.webp'
import star from '../../assets/img/star.png'
import bonus from '../../assets/img/bonus.webp'
import button from '../../assets/img/button.webp'
import bonusDiamond from '../../assets/img/diamon.png'

interface BonusObject {
  day: number
  amount: number
}

interface BonusCardProps {
  closeModal: any
  bonusData: BonusObject
}

const bonusList: BonusObject[] = [
  { day: 1, amount: 100 },
  { day: 2, amount: 100 },
  { day: 3, amount: 200 },
  { day: 4, amount: 300 },
  { day: 5, amount: 500 },
]

export const VipProgress = memo(() => {
  const [state] = useBlockchainContext();

  return (
    <div className='vipProgress-wrapper'>
      {state.authInfo.logined && (
        <>
          <div className="vip-header">
            <p>Your VIP Progress</p>

            <p className='blue'>
              {state.levelProgress.toFixed(2)} %
            </p>
          </div>

          <Progress value={state.levelProgress} />

          <div className="vip-content">
            <div className='vip-icons'>
              <div className='grey'>
                <Icon icon="Star" size={24} />
              </div>

              <div style={{ color: '#C7B318' }}>
                <Icon icon="Star" size={24} />
              </div>
            </div>

            <div className="vip-levels">
              <p className='m0 grey'>Level {state.level}</p>
              <p className='m0 grey'>Level {state.level + 1}</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
})

export const VipProgressModal = memo((props: VipProgressProps) => {
  // @ts-ignore
  const { closeModal, showModal } = props
  const [state] = useBlockchainContext();
  const theme = useContext(ThemeContext);
  const [activeTap, setActiveTap] = useState<number>(1)

  useEffect(() => {
    if (state.authInfo.logined) {
      setActiveTap(2)
    } else setActiveTap(1)
  }, [state.authInfo.logined])

  return (
    <Modal show={showModal} onClose={closeModal}>
      <div className="flex center mt1">
        <StyledVIPTab>
          <div onClick={() => { setActiveTap(1) }}
            className={`menu ${activeTap === 1 && ('active')}`}
          >
            How it work
          </div>

          {state.authInfo.logined && (
            <>
              <div onClick={() => { setActiveTap(2) }}
                className={`menu ${activeTap === 2 && ('active')}`}
              >
                VIP progress
              </div>

              <div onClick={() => { setActiveTap(3) }}
                className={`menu ${activeTap === 3 && ('active')}`}
              >
                Daily Bonus
              </div>
            </>
          )}
        </StyledVIPTab>
      </div>

      {activeTap === 1 && (
        <>
          <div className='mt3'
            style={{
              padding: '0 0 0 1rem',
              borderLeft: '1px solid rgba(255,255,255, 0.3)',
              position: 'relative'
            }}
          >
            <div style={{
              left: '-11px',
              top: '-1px',
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              position: 'absolute',
              backgroundColor: theme.modalBg,
              border: '1px solid rgba(255,255,255, 0.3)'
            }} />

            <div className='vip-guide-item'>
              <div className='vip-guide-header'>
                <h4>Step 1 :</h4>
                <span>Join the VIP Program</span>
              </div>

              <p className='pb3'>
                To join the VIP program, users need to sign up for an account on your CBETWORLD website and start playing the games available. As users play, they will earn points, and once they have accumulated enough points, they will be invited to join the VIP program.
              </p>
            </div>
          </div>

          <div className='mt3'
            style={{
              padding: '0 0 0 1rem',
              borderLeft: '1px solid rgba(255,255,255, 0.3)',
              position: 'relative'
            }}
          >
            <div style={{
              left: '-11px',
              top: '-1px',
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              position: 'absolute',
              backgroundColor: theme.modalBg,
              border: '1px solid rgba(255,255,255, 0.3)'
            }} />

            <div className='vip-guide-item'>
              <div className='vip-guide-header'>
                <h4>Step 2 :</h4>
                <span>Increase VIP Level</span>
              </div>

              <p className='pb3'>
                Once a user is part of the VIP program, their VIP level will increase based on their performance in the games. If they win, their VIP level will increase, and if they lose, their VIP level will not increase. This incentivizes users to perform well in the games and rewards those who are successful.
              </p>
            </div>
          </div>

          <div className='mt3'
            style={{
              padding: '0 0 0 1rem',
              borderLeft: '1px solid rgba(255,255,255, 0.3)',
              position: 'relative'
            }}
          >
            <div style={{
              left: '-11px',
              top: '-1px',
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              position: 'absolute',
              backgroundColor: theme.modalBg,
              border: '1px solid rgba(255,255,255, 0.3)'
            }} />

            <div className='vip-guide-item'>
              <div className='vip-guide-header'>
                <h4>Step 3 :</h4>
                <span> Enjoy VIP Benefits</span>
              </div>

              <p className='pb3'>
                In the future, you may also consider offering a VIP level upgrading bonus as an additional incentive for users to join and remain active in the VIP program.
              </p>
            </div>
          </div>
        </>
      )}

      {state.authInfo.logined && (
        <>
          {activeTap === 2 && (
            <>
              <div className="flex center mt1">
                <img src={vip} alt="vip" style={{ width: '250px', objectFit: 'cover' }} />
              </div>

              <VipProgress />

              <p style={{ color: '#cfcfcf' }}>
                Your progress is a sum accumulated through your wager on both our casino and sportsbook. Increasing through the tiers entitles you to bigger rewards and exclusive VIP treatment.
              </p>
            </>
          )}

          {activeTap === 3 && (
            <StyledBonusPanel className='mt3'>
              <div className="header">
                <div className="flex middle center">
                  <div className="flex wrap">
                    <img src={star} alt="star" style={{ width: '30px', margin: '2px' }} />
                    <img src={star} alt="star" style={{ width: '30px', margin: '2px' }} />
                    <img src={star} alt="star" style={{ width: '30px', margin: '2px' }} />
                  </div>

                  <img src={bonus} alt="bonus" style={{ width: '150px', height: '100px', objectFit: 'cover' }} />
                  <div className="flex wrap right">
                    <img src={star} alt="star" style={{ width: '30px', margin: '2px' }} />
                    <img src={star} alt="star" style={{ width: '30px', margin: '2px' }} />
                    <img src={star} alt="star" style={{ width: '30px', margin: '2px' }} />
                  </div>
                </div>
              </div>

              <div className="card-panel dailyBonus-wrapper">
                {bonusList.map((bonusData: BonusObject, key: number) => (
                  <BonusCards key={key}
                    bonusData={bonusData}
                    closeModal={closeModal}
                  />
                ))}
              </div>
            </StyledBonusPanel>
          )}
        </>
      )}
    </Modal>
  )
})

const BonusCards = ({ bonusData, closeModal }: BonusCardProps) => {
  const [state, { dispatch }] = useBlockchainContext();
  const { bonusDay, available } = state.dailyBonus

  const getDailyBonus = async () => {
    if (!available) return
    if (bonusDay !== bonusData.day) return
    dispatch({ type: "loading", payload: true })

    setTimeout(async () => {
      const token = state.authInfo.token
      const tempDaily = await restApi.getDailyBonus(token)

      dispatch({ type: "loading", payload: false })
      dispatch({ type: "dailyBonus", payload: tempDaily })
    }, 500);
  }

  let activeClass = ''
  if (bonusDay === bonusData.day) {
    activeClass = 'active-bonus'
  }

  return (
    <div onClick={getDailyBonus}
      className={`${activeClass} card`}
    >
      <p>{bonusData.day} Day</p>

      <div className="diamond">
        <img src={bonusDiamond} alt="diamond" />
      </div>

      <div className="bonus dailyBonus-btn"
        style={{
          backgroundImage: ` url(${button})`,
          backgroundSize: '100% 100%'
        }}
      >
        {(!available && bonusDay === bonusData.day) && (
          <FileDownloadDoneIcon />
        )}

        {(available && bonusDay === bonusData.day) && (
          'Get'
        )}

        {(bonusDay !== bonusData.day) && (
          bonusData.amount
        )}
      </div>
    </div>
  )
}

const StyledBonusPanel = styled.div`
	border-radius: 2rem;
	background: #ff7e32;
	background: linear-gradient(180deg, #ff7e32 0.00%, #fb345b 100.00%);
	padding: 1rem 0;
	.card-panel{
		display: grid;
		grid-template-columns: auto auto auto auto auto;
		grid-gap: 4px;
		border-radius: 1rem;
		background-color: rgba(0, 0, 0, 0.2);
		padding: 8px;
		margin: 8px 4px;
		@media (max-width: 768px) {
			grid-template-columns: auto auto auto;
		}
		.card {
			background: #ff7e32;
			background: linear-gradient(180deg, #ff7e32 0.00%, #fb345b 100.00%);
			border-radius: 1rem  1rem 1px 1px;
			text-align: center;
			cursor: pointer;
			.diamond{
				margin: 1rem auto;
				width: 50px;
				height: 50px;
				border-radius: 50%;
				background-color: rgba(0, 0, 0, 0.2);
				padding: 1rem;
				display: flex;
				align-items: center;
				justify-content: center;
				img {
					width: 40px;
					object-fit: cover;
				}
			}
			p{
				font-weight: bold;
			}
			.bonus{
				font-weight: bold;
				text-align: center;
				cursor: pointer;
				padding: 6px;
			}
			transition: 0.2s;
			&:hover {
				transform: translateY(-2px);
				box-shadow: 0 1px 3px #000000ab;
			}
		}
	}
`

const StyledVIPTab = styled.div`
	background-color: #021321;
	padding: 4px 0;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	border-radius: 45px;
	@media (max-width: 768px) {
		justify-content: center;
		padding: 8px;
	}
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