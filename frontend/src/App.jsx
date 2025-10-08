import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:5000/api/countries';

function App() {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    capital: '',
    currency: ''
  });

  // Cargar países al iniciar
  useEffect(() => {
    fetchCountries();
  }, []);

  // Obtener todos los países
  const fetchCountries = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Error al cargar los países');
      const data = await response.json();
      setCountries(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Manejar cambios en el formulario
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Abrir formulario para crear
  const openCreateForm = () => {
    setEditingCountry(null);
    setFormData({ name: '', capital: '', currency: '' });
    setIsFormOpen(true);
  };

  // Abrir formulario para editar
  const openEditForm = (country) => {
    setEditingCountry(country);
    setFormData({
      name: country.name,
      capital: country.capital || '',
      currency: country.currency || ''
    });
    setIsFormOpen(true);
  };

  // Cerrar formulario
  const closeForm = () => {
    setIsFormOpen(false);
    setEditingCountry(null);
    setFormData({ name: '', capital: '', currency: '' });
  };

  // Crear o actualizar país
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url = editingCountry 
        ? `${API_URL}/${editingCountry.id}` 
        : API_URL;
      
      const method = editingCountry ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Error al guardar el país');

      await fetchCountries();
      closeForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Eliminar país
  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este país?')) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Error al eliminar el país');

      await fetchCountries();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🌍 Gestión de Países</h1>
        <p className="subtitle">API con SQLite</p>
      </header>

      <main className="main-content">
        {error && (
          <div className="alert alert-error">
            <span>❌</span> {error}
          </div>
        )}

        <div className="actions">
          <button 
            className="btn btn-primary" 
            onClick={openCreateForm}
            disabled={loading}
          >
            ➕ Agregar País
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={fetchCountries}
            disabled={loading}
          >
            🔄 Recargar
          </button>
        </div>

        {loading && <div className="loader">Cargando...</div>}

        <div className="countries-grid">
          {countries.map((country) => (
            <div key={country.id} className="country-card">
              <div className="country-header">
                <h3>{country.name}</h3>
              </div>
              <div className="country-info">
                <div className="info-item">
                  <span className="label">🏛️ Capital:</span>
                  <span className="value">{country.capital || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="label">💰 Moneda:</span>
                  <span className="value">{country.currency || 'N/A'}</span>
                </div>
              </div>
              <div className="country-actions">
                <button 
                  className="btn btn-edit" 
                  onClick={() => openEditForm(country)}
                  disabled={loading}
                >
                  ✏️ Editar
                </button>
                <button 
                  className="btn btn-delete" 
                  onClick={() => handleDelete(country.id)}
                  disabled={loading}
                >
                  🗑️ Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>

        {countries.length === 0 && !loading && (
          <div className="empty-state">
            <p>📭 No hay países registrados</p>
            <button className="btn btn-primary" onClick={openCreateForm}>
              Agregar el primero
            </button>
          </div>
        )}
      </main>

      {/* Modal del formulario */}
      {isFormOpen && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingCountry ? '✏️ Editar País' : '➕ Agregar País'}</h2>
              <button className="btn-close" onClick={closeForm}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Nombre del País *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="Ej: México"
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label htmlFor="capital">Capital</label>
                <input
                  type="text"
                  id="capital"
                  name="capital"
                  value={formData.capital}
                  onChange={handleInputChange}
                  placeholder="Ej: Ciudad de México"
                />
              </div>
              <div className="form-group">
                <label htmlFor="currency">Moneda</label>
                <input
                  type="text"
                  id="currency"
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  placeholder="Ej: Peso mexicano (MXN)"
                />
              </div>
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={closeForm}
                  disabled={loading}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
