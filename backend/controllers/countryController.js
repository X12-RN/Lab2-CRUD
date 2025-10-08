const { query, run, get } = require('../db');

// Obtener todos los países
exports.getAllCountries = async (req, res) => {
  try {
    const result = await query('SELECT * FROM country ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener los países:', error);
    res.status(500).json({ error: 'Error al obtener los países' });
  }
};

// Obtener un país por ID
exports.getCountryById = async (req, res) => {
  try {
    const country = await get('SELECT * FROM country WHERE id = ?', [req.params.id]);
    
    if (!country) {
      return res.status(404).json({ error: 'País no encontrado' });
    }
    
    res.json(country);
  } catch (error) {
    console.error('Error al obtener el país:', error);
    res.status(500).json({ error: 'Error al obtener el país' });
  }
};

// Crear un nuevo país
exports.createCountry = async (req, res) => {
  const { name, capital, currency } = req.body;
  
  // Validación básica
  if (!name) {
    return res.status(400).json({ error: 'El nombre del país es obligatorio' });
  }

  try {
    const result = await run(
      'INSERT INTO country (name, capital, currency) VALUES (?, ?, ?)',
      [name, capital, currency]
    );
    
    // Obtener el país recién creado
    const newCountry = await get('SELECT * FROM country WHERE id = ?', [result.lastID]);
    
    res.status(201).json(newCountry);
  } catch (error) {
    console.error('Error al crear el país:', error);
    res.status(500).json({ error: 'Error al crear el país' });
  }
};

// Actualizar un país existente
exports.updateCountry = async (req, res) => {
  const { name, capital, currency } = req.body;
  const countryId = req.params.id;
  
  // Validación básica
  if (!name) {
    return res.status(400).json({ error: 'El nombre del país es obligatorio' });
  }

  try {
    // Verificar si el país existe
    const existingCountry = await get('SELECT * FROM country WHERE id = ?', [countryId]);
    
    if (!existingCountry) {
      return res.status(404).json({ error: 'País no encontrado' });
    }
    
    // Actualizar el país
    await run(
      'UPDATE country SET name = ?, capital = ?, currency = ? WHERE id = ?',
      [name, capital, currency, countryId]
    );
    
    // Obtener el país actualizado
    const updatedCountry = await get('SELECT * FROM country WHERE id = ?', [countryId]);
    
    res.json(updatedCountry);
  } catch (error) {
    console.error('Error al actualizar el país:', error);
    res.status(500).json({ error: 'Error al actualizar el país' });
  }
};

// Eliminar un país
exports.deleteCountry = async (req, res) => {
  const countryId = req.params.id;

  try {
    // Verificar si el país existe
    const existingCountry = await get('SELECT * FROM country WHERE id = ?', [countryId]);
    
    if (!existingCountry) {
      return res.status(404).json({ error: 'País no encontrado' });
    }
    
    // Eliminar el país
    await run('DELETE FROM country WHERE id = ?', [countryId]);
    
    res.json({ message: 'País eliminado con éxito' });
  } catch (error) {
    console.error('Error al eliminar el país:', error);
    res.status(500).json({ error: 'Error al eliminar el país' });
  }
};
