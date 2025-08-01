// src/pages/practitioner/PractitionerLayout.tsx

import React from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { FiCalendar, FiUser, FiMail, FiLogOut, FiList } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'

const PractitionerLayout: React.FC = () => {
  const { practitioner, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Logo/Title */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-sea-green-dark">e-psylon</h2>
        </div>

        {/* Infos du praticien */}
        {practitioner && (
          <div className="px-6 py-4 border-b border-gray-200 flex items-center space-x-3">
            {practitioner.photoUrl ? (
              <img
                src={practitioner.photoUrl}
                alt="Avatar"
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div className="h-10 w-10 bg-sea-green flex items-center justify-center rounded-full text-white">
                {practitioner.speciality.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="text-base font-medium text-gray-800">
                {practitioner.speciality}
              </div>
              <div className="text-sm text-gray-500">
                {/* Si vous voulez afficher nom/prenom du user, lisez useAuth().user */}
              </div>
            </div>
          </div>
        )}

        {/* Liens de navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          <NavLink
            to="slots"
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-md text-gray-700 ${
                isActive
                  ? 'bg-sea-green-light text-sea-green-dark font-semibold'
                  : 'hover:bg-sea-green-light'
              }`
            }
          >
            <FiCalendar size={20} className="mr-3" />
            <span>Créneaux</span>
          </NavLink>

          <NavLink
            to="appointments"
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-md text-gray-700 ${
                isActive
                  ? 'bg-sea-green-light text-sea-green-dark font-semibold'
                  : 'hover:bg-sea-green-light'
              }`
            }
          >
            <FiCalendar size={20} className="mr-3" />
            <span>Rendez‐vous</span>
          </NavLink>

          <NavLink
            to="profile"
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-md text-gray-700 ${
                isActive
                  ? 'bg-sea-green-light text-sea-green-dark font-semibold'
                  : 'hover:bg-sea-green-light'
              }`
            }
          >
            <FiUser size={20} className="mr-3" />
            <span>Mon profil</span>
          </NavLink>

          {/* <NavLink
            to="messages"
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-md text-gray-700 ${
                isActive
                  ? 'bg-sea-green-light text-sea-green-dark font-semibold'
                  : 'hover:bg-sea-green-light'
              }`
            }
          >
            <FiMail size={20} className="mr-3" />
            <span>Messages</span>
          </NavLink> */}
        </nav>

        {/* Bouton Déconnexion */}
        <div className="px-4 py-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
          >
            <FiLogOut size={20} className="mr-3" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </aside>

      {/* Zone principale */}
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}

export default PractitionerLayout
