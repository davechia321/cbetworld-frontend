import React from 'react'
import styled from 'styled-components';
import Header from './Header';
import Footer from './Footer';
import Sidebar from './Sidebar';



const Layout = ({ children }: any) => {
	// @ts-ignore

	return (
		<StyledMain>
			<Header />

			<StyledBody>
				<Sidebar />
				<div className='body'>
					<div className='body-container'>
						{children}
					</div>

					<Footer />
				</div>
			</StyledBody>
		</StyledMain>
	)
};

export default Layout;

const StyledBody = styled.div`
	padding-top: 60px;
	min-height: 100vh;

	.body {
		display: flex;
    flex-direction: column;
		justify-content: space-between;

		min-height: 100%;
		margin-left: 250px;
		width: calc(100vw - 250px);
		@media (max-width: 1280px) {
			margin-left: 100px;
			width: calc(100vw - 100px);
		}
        @media (max-width: 768px) {
			margin-left: 0;
			width: 100vw;
		}

		.body-container{
			flex:1;
			display: flex;
    	flex-direction: column;
			background: linear-gradient(143deg,#154269 0.00%,#010305 100.00%);
		}
	}

	.blue {
		color: ${({ theme }) => (theme.bluetext)};
	}

	.grey {
		color: ${({ theme }) => (theme.grey)};
	}
`

const StyledMain = styled.div`
	display: flex;
	height: 100vh;
	flex-direction: row;
	color:  ${({ theme }) => (theme.text)};
	background-color:  ${({ theme }) => (theme.background)};
	overflow-x: hidden;
	overflow-y: auto;
`