import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Users, Package, Search, BarChart2, MapPin, LogOut } from 'lucide-react'
import { adminService, locationService } from '../services/locationService'
import { itemService } from '../services/itemService'
import { useAuth } from '../context/AuthContext'
import type { AdminStats, AdminUserResponse, Item, Location, Match } from '../types'
import LogoutConfirmationModal from '../components/LogoutConfirmationModal'

export default function AdminDashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'Overview' | 'Items' | 'Users' | 'Matches' | 'Locations'>('Overview')
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
  
  // User Management State
  const [userQuery, setUserQuery] = useState('')
  const [usersList, setUsersList] = useState<AdminUserResponse[]>([])
  const [usersLoading, setUsersLoading] = useState(false)

  // Items Management State
  const [itemsQuery, setItemsQuery] = useState('')
  const [itemsList, setItemsList] = useState<Item[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)

  // Locations Management State
  const [locationsQuery, setLocationsQuery] = useState('')
  const [locationsList, setLocationsList] = useState<Location[]>([])
  const [locationsLoading, setLocationsLoading] = useState(false)

  // Matches Management State
  const [matchesList, setMatchesList] = useState<Match[]>([])
  const [matchesLoading, setMatchesLoading] = useState(false)

  useEffect(() => {
    adminService.getStats().then(setStats).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (activeTab === 'Users') {
      const delayDebounceFn = setTimeout(() => {
        setUsersLoading(true)
        adminService.searchUsers(userQuery, 0, 50).then(p => {
          setUsersList(p.content)
        }).finally(() => setUsersLoading(false))
      }, 300)
      return () => clearTimeout(delayDebounceFn)
    }
  }, [userQuery, activeTab])

  useEffect(() => {
    if (activeTab === 'Items') {
      const delayDebounceFn = setTimeout(() => {
        setItemsLoading(true)
        itemService.search({ q: itemsQuery, size: 50 }).then(p => {
          setItemsList(p.content)
        }).finally(() => setItemsLoading(false))
      }, 300)
      return () => clearTimeout(delayDebounceFn)
    }
  }, [itemsQuery, activeTab])

  useEffect(() => {
    if (activeTab === 'Locations') {
      setLocationsLoading(true)
      locationService.getAll().then(allLocations => {
        if (!locationsQuery) {
          setLocationsList(allLocations)
        } else {
          const lowerQ = locationsQuery.toLowerCase()
          setLocationsList(allLocations.filter(loc => 
            loc.name.toLowerCase().includes(lowerQ) || 
            (loc.description && loc.description.toLowerCase().includes(lowerQ))
          ))
        }
      }).finally(() => setLocationsLoading(false))
    }
  }, [locationsQuery, activeTab])

  useEffect(() => {
    if (activeTab === 'Matches') {
      setMatchesLoading(true)
      adminService.searchMatches(0, 50).then(p => {
        setMatchesList(p.content)
      }).finally(() => setMatchesLoading(false))
    }
  }, [activeTab])

  const handleLogoutConfirm = () => { logout(); navigate('/login') }

  const StatCard = ({ label, value, color = 'var(--color-accent)' }: { label: string; value: number; color?: string }) => (
    <div style={{ background: 'white', border: '1px solid var(--color-border)', borderRadius: 16, padding: '20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ fontSize: 13, color: 'var(--color-text-secondary)', fontWeight: 500 }}>{label}</span>
      {loading ? <div className="skeleton" style={{ height: 32, width: 60 }} /> : (
        <span style={{ fontSize: 32, fontWeight: 700, color }}>{value ?? 0}</span>
      )}
    </div>
  )

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--color-bg)', display: 'flex' }}>
      {/* Sidebar */}
      <div style={{ width: 240, background: 'white', borderRight: '1px solid var(--color-border)', padding: '24px 0', display: 'flex', flexDirection: 'column', position: 'fixed', height: '100dvh', overflow: 'hidden' }}>
        <div style={{ padding: '0 20px 24px', borderBottom: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ width: 28, height: 28, background: 'var(--color-accent)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: 'white', fontSize: 14, fontWeight: 700 }}>F</span>
            </div>
            <span style={{ fontWeight: 700, fontSize: 15 }}>FindIt Admin</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0 }}>{user?.email}</p>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {[
            { icon: <BarChart2 size={18} />, label: 'Overview', action: () => setActiveTab('Overview'), active: activeTab === 'Overview' },
            { icon: <Package size={18} />, label: 'Items', action: () => setActiveTab('Items'), active: activeTab === 'Items' },
            { icon: <Users size={18} />, label: 'Users', action: () => setActiveTab('Users'), active: activeTab === 'Users' },
            { icon: <Search size={18} />, label: 'Matches', action: () => setActiveTab('Matches'), active: activeTab === 'Matches' },
            { icon: <MapPin size={18} />, label: 'Locations', action: () => setActiveTab('Locations'), active: activeTab === 'Locations' },
          ].map(item => (
            <button
              key={item.label}
              onClick={item.action}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 10,
                border: 'none',
                background: item.active ? 'var(--color-accent-light)' : 'transparent',
                color: item.active ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                fontSize: 14,
                fontWeight: item.active ? 600 : 400,
                cursor: 'pointer',
                marginBottom: 2,
                fontFamily: 'inherit',
                textAlign: 'left',
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: '16px 12px', borderTop: '1px solid var(--color-border)' }}>
          <button onClick={() => setIsLogoutModalOpen(true)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, border: 'none', background: 'transparent', color: 'var(--color-error)', fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 240, flex: 1, padding: '32px' }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          
          {activeTab === 'Overview' && (
            <>
              <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, letterSpacing: -0.5 }}>Dashboard</h1>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: 32 }}>Overview of FindIt Campus</p>

              {/* Stats grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 40 }}>
                <StatCard label="Total users" value={stats?.totalUsers ?? 0} />
                <StatCard label="Active lost items" value={stats?.activeLostItems ?? 0} color="#DC2626" />
                <StatCard label="Active found items" value={stats?.activeFoundItems ?? 0} color="#059669" />
                <StatCard label="Total matches" value={stats?.totalMatches ?? 0} />
                <StatCard label="Items returned" value={stats?.returnedItems ?? 0} color="#059669" />
                <StatCard label="Pending verification" value={stats?.pendingVerification ?? 0} color="#D97706" />
                <StatCard label="Flagged items" value={stats?.flaggedItems ?? 0} color="#DC2626" />
                <StatCard label="Successful matches" value={stats?.successfulMatches ?? 0} color="#059669" />
              </div>

              {/* Summary */}
              <div style={{ background: 'white', border: '1px solid var(--color-border)', borderRadius: 20, padding: 24 }}>
                <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Platform health</h2>
                {stats && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[
                      {
                        label: 'Match success rate',
                        value: stats.totalMatches > 0 ? Math.round((stats.successfulMatches / stats.totalMatches) * 100) : 0,
                        suffix: '%'
                      },
                      {
                        label: 'Items in verification',
                        value: stats.pendingVerification,
                        suffix: ' items'
                      },
                    ].map(m => (
                      <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                        <span style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>{m.label}</span>
                        <span style={{ fontSize: 16, fontWeight: 600 }}>{m.value}{m.suffix}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'Users' && (
            <>
              <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, letterSpacing: -0.5 }}>User Management</h1>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24 }}>Search and manage campus users</p>

              <div style={{ marginBottom: 24, position: 'relative' }}>
                <Search size={20} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="Search by name, email, or student ID..."
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: 48, background: 'white', border: '1px solid var(--color-border)', borderRadius: 16, width: '100%', maxWidth: 400 }}
                />
              </div>

              <div style={{ background: 'white', border: '1px solid var(--color-border)', borderRadius: 20, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)' }}>
                    <tr>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>User</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Student ID</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Role</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Department</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersLoading ? (
                      <tr>
                        <td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-tertiary)' }}>Loading users...</td>
                      </tr>
                    ) : usersList.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-tertiary)' }}>No users found.</td>
                      </tr>
                    ) : (
                      usersList.map(u => (
                        <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              {u.profileImage ? (
                                <img src={u.profileImage} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                              ) : (
                                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--color-accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                  {u.name[0]?.toUpperCase()}
                                </div>
                              )}
                              <div>
                                <p style={{ fontWeight: 600, fontSize: 14, margin: '0 0 2px' }}>{u.name}</p>
                                <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0 }}>{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: 14, color: 'var(--color-text-secondary)' }}>{u.studentId || '-'}</td>
                          <td style={{ padding: '16px 20px' }}>
                            <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 8px', borderRadius: 12, background: u.role === 'ADMIN' ? 'var(--color-accent-light)' : 'var(--color-bg)', color: u.role === 'ADMIN' ? 'var(--color-accent)' : 'var(--color-text-secondary)' }}>
                              {u.role}
                            </span>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: 14, color: 'var(--color-text-secondary)' }}>{u.department || '-'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {activeTab === 'Items' && (
            <>
              <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, letterSpacing: -0.5 }}>Items Management</h1>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24 }}>View and manage reported items</p>

              <div style={{ marginBottom: 24, position: 'relative' }}>
                <Search size={20} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="Search items by title, category, or keyword..."
                  value={itemsQuery}
                  onChange={(e) => setItemsQuery(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: 48, background: 'white', border: '1px solid var(--color-border)', borderRadius: 16, width: '100%', maxWidth: 400 }}
                />
              </div>

              <div style={{ background: 'white', border: '1px solid var(--color-border)', borderRadius: 20, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)' }}>
                    <tr>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Item</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Reporter</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Type</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Status</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemsLoading ? (
                      <tr>
                        <td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-tertiary)' }}>Loading items...</td>
                      </tr>
                    ) : itemsList.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-tertiary)' }}>No items found.</td>
                      </tr>
                    ) : (
                      itemsList.map(item => (
                        <tr key={item.id} onClick={() => navigate(`/items/${item.id}`)} style={{ borderBottom: '1px solid var(--color-border-subtle)', cursor: 'pointer' }} className="hover-bg-subtle">
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--color-border-subtle)', overflow: 'hidden', flexShrink: 0 }}>
                                {item.images?.[0] ? (
                                  <img src={item.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>📦</div>
                                )}
                              </div>
                              <div>
                                <p style={{ fontWeight: 600, fontSize: 14, margin: '0 0 2px' }}>{item.title}</p>
                                <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0 }}>{new Date(item.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              {item.reporterImage ? (
                                <img src={item.reporterImage} alt="" style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} />
                              ) : (
                                <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--color-accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 'bold' }}>
                                  {item.reporterName?.[0]?.toUpperCase() || '?'}
                                </div>
                              )}
                              <span style={{ fontSize: 13, color: 'var(--color-text-primary)' }}>{item.reporterName}</span>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 8px', borderRadius: 12, background: item.type === 'LOST' ? 'var(--color-error)' : 'var(--color-success)', color: 'white', opacity: 0.9 }}>
                              {item.type}
                            </span>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <span className={`badge badge-${item.status.toLowerCase()}`}>{item.status.replace(/_/g, ' ')}</span>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: 13, color: 'var(--color-text-secondary)' }}>
                            {item.category || '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'Matches' && (
            <>
              <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, letterSpacing: -0.5 }}>Matches Management</h1>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24 }}>View and manage item matches</p>

              <div style={{ background: 'white', border: '1px solid var(--color-border)', borderRadius: 20, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)' }}>
                    <tr>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Match Details</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Score</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Classification</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matchesLoading ? (
                      <tr>
                        <td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-tertiary)' }}>Loading matches...</td>
                      </tr>
                    ) : matchesList.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-tertiary)' }}>No matches found.</td>
                      </tr>
                    ) : (
                      matchesList.map(match => (
                        <tr key={match.id} style={{ borderBottom: '1px solid var(--color-border-subtle)' }} className="hover-bg-subtle">
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ fontSize: 10, fontWeight: 700, background: 'var(--color-error)', color: 'white', padding: '2px 6px', borderRadius: 6 }}>L</span>
                                <span style={{ fontSize: 14, fontWeight: 500 }}>{match.lostItem?.title || 'Unknown Item'}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ fontSize: 10, fontWeight: 700, background: 'var(--color-success)', color: 'white', padding: '2px 6px', borderRadius: 6 }}>F</span>
                                <span style={{ fontSize: 14, fontWeight: 500 }}>{match.foundItem?.title || 'Unknown Item'}</span>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 12 }}>
                                {match.score || 0}%
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: 14, color: 'var(--color-text-primary)' }}>
                            {match.classification || '-'}
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            {match.status ? (
                              <span className={`badge badge-${match.status.toLowerCase()}`}>{match.status.replace(/_/g, ' ')}</span>
                            ) : (
                              <span className="badge badge-active">UNKNOWN</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'Locations' && (
            <>
              <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, letterSpacing: -0.5 }}>Locations Management</h1>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24 }}>Manage campus locations</p>

              <div style={{ marginBottom: 24, position: 'relative' }}>
                <Search size={20} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="Search locations by name or description..."
                  value={locationsQuery}
                  onChange={(e) => setLocationsQuery(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: 48, background: 'white', border: '1px solid var(--color-border)', borderRadius: 16, width: '100%', maxWidth: 400 }}
                />
              </div>

              <div style={{ background: 'white', border: '1px solid var(--color-border)', borderRadius: 20, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)' }}>
                    <tr>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Name</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Description</th>
                      <th style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {locationsLoading ? (
                      <tr>
                        <td colSpan={3} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-tertiary)' }}>Loading locations...</td>
                      </tr>
                    ) : locationsList.length === 0 ? (
                      <tr>
                        <td colSpan={3} style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-tertiary)' }}>No locations found.</td>
                      </tr>
                    ) : (
                      locationsList.map(loc => (
                        <tr key={loc.id} style={{ borderBottom: '1px solid var(--color-border-subtle)' }} className="hover-bg-subtle">
                          <td style={{ padding: '16px 20px', fontWeight: 600 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <MapPin size={18} color="var(--color-text-tertiary)" />
                              {loc.name}
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: 14, color: 'var(--color-text-secondary)' }}>
                            {loc.description || '-'}
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 8px', borderRadius: 12, background: loc.active ? 'var(--color-success)' : 'var(--color-border)', color: loc.active ? 'white' : 'var(--color-text-secondary)' }}>
                              {loc.active ? 'ACTIVE' : 'INACTIVE'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
          
        </div>
      </div>
      
      <LogoutConfirmationModal 
        isOpen={isLogoutModalOpen} 
        onConfirm={handleLogoutConfirm} 
        onCancel={() => setIsLogoutModalOpen(false)} 
      />
    </div>
  )
}
