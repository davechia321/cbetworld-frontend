import { useParams, Link } from "react-router-dom";
import { FullScreen, useFullScreenHandle } from "react-full-screen";
import React, { useState, useEffect, useCallback, useRef } from "react";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import CloseIcon from "@mui/icons-material/Close";

import './gameCom.scss'
import { useBlockchainContext } from "../../providers";

interface IFrameProps {
  src: string;
}

export const GameCom = () => {
  let { poolAddress } = useParams<any>();
  const [state] = useBlockchainContext();
  const [gameInfo, setGameInfo] = useState<any>(null)

  const fullscreen = useFullScreenHandle();
  const [height, setHeight] = useState<number>(85);

  useEffect(() => {
    let tempList = state?.gamesList;
    if (tempList?.length > 0) {
      let checkGame = tempList.findIndex((list: any) => {
        return list.poolAddress === poolAddress
      })

      if (checkGame !== -1) {
        setGameInfo(tempList[checkGame])
      }
    }
  }, [state?.gamesList])

  const reportChange = useCallback((state, handle) => {
    if (state) setHeight(100);
    else setHeight(85);
  }, [fullscreen]);

  return (
    <>
      {!!gameInfo && (
        <div className='gamepage-wrapper'>
          <div className="jump-section">
            <Link to={'/'}>
              <CloseIcon />
            </Link>

            <FullscreenIcon
              className="fullscreen"
              onClick={fullscreen.enter}
            />
          </div>

          <FullScreen handle={fullscreen} onChange={reportChange}>
            <div className="gamePanel-container"
              style={{ height: height + "vh" }}
            >
              <IFrame
                src={gameInfo.frontendurl}
              />
            </div>
          </FullScreen>
        </div>
      )}
    </>
  )
}

let tempState = null
const IFrame: React.FC<IFrameProps> = ({ src }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  let { poolAddress } = useParams<any>();
  const [state] = useBlockchainContext();

  useEffect(() => {
    tempState = state
  }, [state])

  useEffect(() => {
    const iframeEl = iframeRef.current
    const token = tempState.authInfo.token

    window.onmessage = (e: any) => {
      if (e.data.name === "iframe_message") {
        const msg_data = {
          poolAddress: poolAddress,
          name: "iframe_message",
          allowanceAmount: tempState.balance,
          token: token,
        };

        iframeEl.contentWindow.postMessage(msg_data, "*");
      }
    };
  }, [])

  const onLoad = () => {

  }

  return (
    <iframe
      src={src}
      ref={iframeRef}
      id="gameIframe"
      onLoad={onLoad}
      frameBorder="0"
    />
  );
};