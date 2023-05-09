import React from "react"

export const config = {
  BACKEND_URL: process.env.REACT_APP_BASE_BACKEND_URL,
  FRONTEND_URL: process.env.REACT_APP_BASE_FRONTEND_URL,
  CHAINID: Number(process.env.REACT_APP_BASE_CHANID) || 421613,
}