import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'https://countries-backend-eight.vercel.app/api/countries';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [country, setCountry] = useState(null);
  const [savedCountries, setSavedCountries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');

  // Cargar países guardados al iniciar
  useEffect(() => {
    fetchSavedCountries();
  }, []);

  const fetchSavedCountries = async () => {
    try {
      const response = await axios.get(API_URL);
      setSavedCountries(response.data.data);
    } catch (err) {
      console.error('Error al cargar países:', err);
    }
  };

  const searchCountry = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError('');
    setCountry(null);
    setSource('');

    try {
      const response = await axios.get(`${API_URL}/search/${searchTerm}`);
      setCountry(response.data.data);
      setSource(response.data.source);

      // Actualizar lista si es un nuevo país
      if (response.data.source === 'api') {
        fetchSavedCountries();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al buscar el país');
    } finally {
      setLoading(false);
    }
  };

  const deleteCountry = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este país?')) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchSavedCountries();
      if (country?._id === id) {
        setCountry(null);
      }
    } catch (err) {
      alert('Error al eliminar el país');
    }
  };

  const viewCountry = async (id) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      setCountry(response.data.data);
      setSource('database');
    } catch (err) {
      alert('Error al cargar el país');
    }
  };

  return (
    <div className="app">
      <header>
        <h1>🌍 Buscador de Países</h1>
        <p>Busca información de países y guárdala en tu base de datos</p>
      </header>

      <main>
        <section className="search-section">
          <form onSubmit={searchCountry}>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar país (ej: Colombia, Spain, Japan...)"
              disabled={loading}
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </form>

          {error && <div className="error">{error}</div>}

          {country && (
            <div className="country-detail">
              <div className="country-header">
                <img src={country.flags.svg} alt={country.flags.alt} />
                <div>
                  <h2>{country.name.common}</h2>
                  <p className="official">{country.name.official}</p>
                  <span className={`badge ${source}`}>
                    {source === 'database' ? '💾 Base de Datos' : '🌐 API Externa'}
                  </span>
                </div>
              </div>

              <div className="country-info">
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Capital:</strong>
                    <span>{country.capital?.join(', ') || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <strong>Región:</strong>
                    <span>{country.region}</span>
                  </div>
                  <div className="info-item">
                    <strong>Subregión:</strong>
                    <span>{country.subregion}</span>
                  </div>
                  <div className="info-item">
                    <strong>Población:</strong>
                    <span>{country.population?.toLocaleString()}</span>
                  </div>
                  <div className="info-item">
                    <strong>Área:</strong>
                    <span>{country.area?.toLocaleString()} km²</span>
                  </div>
                  <div className="info-item">
                    <strong>Código:</strong>
                    <span>{country.cca2} / {country.cca3}</span>
                  </div>
                  <div className="info-item">
                    <strong>Idiomas:</strong>
                    <span>{Object.values(country.languages || {}).join(', ')}</span>
                  </div>
                  <div className="info-item">
                    <strong>Monedas:</strong>
                    <span>
                      {Object.entries(country.currencies || {})
                        .map(([code, curr]) => `${curr.name} (${curr.symbol})`)
                        .join(', ')}
                    </span>
                  </div>
                  <div className="info-item">
                    <strong>Zona horaria:</strong>
                    <span>{country.timezones?.join(', ')}</span>
                  </div>
                  <div className="info-item">
                    <strong>Fronteras:</strong>
                    <span>{country.borders?.join(', ') || 'Sin fronteras terrestres'}</span>
                  </div>
                </div>

                <div className="maps">
                  <a href={country.maps.googleMaps} target="_blank" rel="noopener noreferrer">
                    🗺️ Ver en Google Maps
                  </a>
                  <a href={country.maps.openStreetMaps} target="_blank" rel="noopener noreferrer">
                    🗺️ Ver en OpenStreetMap
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="saved-section">
          <h2>📚 Países Guardados ({savedCountries.length})</h2>
          <div className="countries-grid">
            {savedCountries.map((c) => (
              <div key={c._id} className="country-card">
                <img src={c.flags.png} alt={c.name.common} />
                <h3>{c.name.common}</h3>
                <p>{c.capital?.[0]}</p>
                <div className="card-actions">
                  <button onClick={() => viewCountry(c._id)}>Ver</button>
                  <button onClick={() => deleteCountry(c._id)} className="delete">
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;