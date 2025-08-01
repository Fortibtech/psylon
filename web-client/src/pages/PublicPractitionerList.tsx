import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Calendar, Search, Clock } from 'lucide-react'

type User = {
  id: number
  email: string
  nom: string
  prenom: string
  photoUrl?: string | null
  timezone?: string
  speciality: string
  bio: string
}

const FeatureCard = ({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) => (
  <div className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition duration-300 transform hover:-translate-y-1 border border-gray-200">
    <div className="w-12 h-12 bg-sea-green-light rounded-full flex items-center justify-center mb-4">
      <div className="text-sea-green-accent">{icon}</div>
    </div>
    <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
)

const PublicPractitionerList: React.FC = () => {
  const [practitioners, setPractitioners] = useState<User[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    axios
      .get<User[]>('https://mel.maximuss-dev.com/practitioners')
      .then((resp) => {
        setPractitioners(Array.isArray(resp.data) ? resp.data : resp.data['member'] || [])
      })
      .catch((err) => {
        if (err.response?.status === 500) {
          setError("Une erreur est survenue sur le serveur. Veuillez réessayer plus tard.")
        } else if (err.response?.status === 404) {
          setError('Aucune donnée trouvée.')
        } else {
          setError('Impossible de charger les praticiens.')
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-sea-green-lighter to-white py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-end mb-6">
          <Link
            to="/login"
            className="px-6 py-2 rounded-full bg-sea-green-accent text-white font-semibold shadow-md hover:bg-sea-green-dark transition"
          >
            Connexion / Inscription
          </Link>
        </div>

        <h1 className="text-3xl font-semibold mb-8 text-gray-800 text-center">
          Découvrez nos praticiens
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <FeatureCard
            icon={<Calendar size={24} />}
            title="Prise de rendez-vous rapide"
            description="Planifiez vos rendez-vous facilement grâce à notre système intuitif."
          />
          <FeatureCard
            icon={<Search size={24} />}
            title="Recherche simplifiée"
            description="Trouvez rapidement les praticiens selon vos besoins spécifiques."
          />
          <FeatureCard
            icon={<Clock size={24} />}
            title="Consultations flexibles"
            description="Accédez à des consultations adaptées à votre emploi du temps."
          />
        </div>

        {loading && <p className="text-center">Chargement des praticiens…</p>}

        {error && (
          <p className="text-red-600 text-center font-medium">Erreur : {error}</p>
        )}

        {!loading && !error && practitioners.length === 0 && (
          <p className="text-center">Aucun praticien trouvé.</p>
        )}

        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {practitioners.map((pract) => (
            <li
              key={pract.id}
              className="shadow-lg rounded-lg overflow-hidden bg-white"
            >
              <Link to={`/practitioner/${pract.id}`}>
                {pract.photoUrl && (
                  <img
                    src={pract.photoUrl}
                    alt={`Photo de ${pract.prenom} ${pract.nom}`}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-4">
                  <h2 className="text-xl font-bold text-gray-900">
                    {pract.prenom} {pract.nom}
                  </h2>
                  <p className="mt-1 text-sea-green-accent capitalize">
                    {pract.speciality}
                  </p>
                  <p className="text-gray-600 mt-2">{pract.bio}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default PublicPractitionerList
