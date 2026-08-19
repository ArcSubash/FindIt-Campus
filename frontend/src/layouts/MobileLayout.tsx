import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { Home, Search, Plus, MessageCircle, User } from 'lucide-react'
import { useState, useEffect } from 'react'
import { chatService } from '../services/chatService'
import { useWebSocket } from '../context/WebSocketContext'
import type { Message } from '../types'

export default function MobileLayout() {
  const [chatUnread, setChatUnread] = useState(0)
  const location = useLocation()
  const { stompClient, connected } = useWebSocket()
  
  useEffect(() => {
    chatService.getConversations().then(convs => {
      setChatUnread(convs.reduce((sum, c) => sum + (c.unreadCount || 0), 0))
    }).catch(() => {})
  }, [location.pathname])

  useEffect(() => {
    if (!connected || !stompClient) return
    const sub = stompClient.subscribe('/user/queue/messages', (msg) => {
      const newMsg: Message = JSON.parse(msg.body)
      if (!location.pathname.includes(`/messages/${newMsg.conversationId}`)) {
        setChatUnread(prev => prev + 1)
      }
    })
    return () => sub.unsubscribe()
  }, [connected, stompClient, location.pathname])

  return (
    <div className="page-container">
      <main>
        <Outlet />
      </main>

      <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
        <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Home size={22} strokeWidth={2} />
          <span>Home</span>
        </NavLink>

        <NavLink to="/search" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Search size={22} />
          <span>Search</span>
        </NavLink>

        <NavLink to="/report" className="nav-item-report" aria-label="Report item">
          <div className="nav-report-btn">
            <Plus size={22} strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: '10px', fontWeight: 500, color: 'var(--color-text-tertiary)' }}>Report</span>
        </NavLink>

        <NavLink to="/messages" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <div style={{ position: 'relative' }}>
            <MessageCircle size={22} />
            {chatUnread > 0 && (
              <span style={{
                position: 'absolute',
                top: -4,
                right: -6,
                width: 16,
                height: 16,
                background: 'var(--color-accent)',
                borderRadius: '50%',
                fontSize: 9,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
              }}>
                {chatUnread > 9 ? '9+' : chatUnread}
              </span>
            )}
          </div>
          <span>Messages</span>
        </NavLink>

        <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <User size={22} />
          <span>Profile</span>
        </NavLink>
      </nav>
    </div>
  )
}
