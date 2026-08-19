import React, { createContext, useContext, useEffect, useState, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useAuth } from './AuthContext'

interface WebSocketContextType {
  stompClient: Client | null
  connected: boolean
}

const WebSocketContext = createContext<WebSocketContextType>({ stompClient: null, connected: false })

export const useWebSocket = () => useContext(WebSocketContext)

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const [connected, setConnected] = useState(false)
  const clientRef = useRef<Client | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('findit_token')
    if (!isAuthenticated || !token) {
      if (clientRef.current) {
        clientRef.current.deactivate()
        clientRef.current = null
        setConnected(false)
      }
      return
    }

    const client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      debug: (str) => {
        // console.log(str) // uncomment for STOMP debug
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    })

    client.onConnect = () => {
      setConnected(true)
    }

    client.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message'])
      console.error('Additional details: ' + frame.body)
    }

    client.onWebSocketClose = () => {
      setConnected(false)
    }

    client.activate()
    clientRef.current = client

    return () => {
      client.deactivate()
    }
  }, [isAuthenticated])

  return (
    <WebSocketContext.Provider value={{ stompClient: clientRef.current, connected }}>
      {children}
    </WebSocketContext.Provider>
  )
}
