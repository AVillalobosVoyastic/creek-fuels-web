import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './GasRequestForm.css';
import { useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import Switch from 'react-switch';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const MySwal = withReactContent(Swal);

const GasOrderForm = () => {
  const query = useQuery();
  const id = query.get('id');

  const [cliente, setCliente] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [servicios, setServicios] = useState({});
  const [terminales, setTerminales] = useState([]);

  const [formData, setFormData] = useState({
    fca: false,
    estacion: '',
    estacion2: '',
    tipoRemolque: '',
    gasolina1: '',
    gasolina2: '',
    proveedor: '',
    terminal: '',
    fechaEntrega: '',
    observaciones: '',
  });

  const tiposGasolina = ['Regular', 'Premium', 'Diesel'];

  useEffect(() => {
    if (cliente) {
      const hasNoEstaciones = cliente.estaciones.length === 0;
      const oneEstacion = cliente.estaciones.length === 1;
      const estacionUnica = oneEstacion ? cliente.estaciones[0] : '';

      setFormData((f) => ({
        ...f,
        fca: hasNoEstaciones,
        estacion: estacionUnica,
        estacion2: estacionUnica,
      }));
    }
  }, [cliente]);

  useEffect(() => {
    if (terminales.length === 1) {
      setFormData((f) => ({
        ...f,
        terminal: terminales[0],
      }));
    }
  }, [terminales]);

  useEffect(() => {
    // Actualiza las terminales disponibles según el proveedor seleccionado
    const terminalesProveedor = servicios?.[formData.proveedor]?.terminales || [];
    setTerminales(terminalesProveedor);
  }, [formData.proveedor, servicios]);

  useEffect(() => {
    async function fetchCliente() {
      if (!id) {
        setError('URL inválida: no se proporcionó identificador');
        return;
      }
      try {
        const resp = await fetch('/clientes.json');
        const data = await resp.json();
        const c = data.clientes.find((cl) => cl.id === id);
        if (!c) {
          setError(`Identificador "${id}" no encontrado`);
        } else {
          setCliente(c);
          setServicios(data.servicios || {});
        }
      } catch (err) {
        console.error(err);
        setError('Error cargando datos de cliente');
      }
    }
    fetchCliente();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Reset gasolina selects si cambia tipoRemolque
    if (name === 'tipoRemolque') {
      const oneEstacion = cliente.estaciones.length === 1;
      const estacionUnica = oneEstacion ? cliente.estaciones[0] : '';

      setFormData((f) => ({
        ...f,
        [name]: value,
        gasolina1: '',
        gasolina2: '',
        estacion: oneEstacion ? estacionUnica : f.estacion,
        estacion2: ['Full', 'Patona compartida'].includes(value) && oneEstacion ? estacionUnica : '',
      }));
      return;
    }

    // Reset terminal si cambia el proveedor
    if (name === 'proveedor') {
      setFormData((f) => ({ ...f, proveedor: value, terminal: '' }));
      return;
    }

    setFormData((f) => ({ ...f, [name]: value }));
  };

  const handleReset = () => {
    const hasNoEstaciones = cliente.estaciones.length === 0;
    const oneEstacion = cliente.estaciones.length === 1;
    const estacionUnica = oneEstacion ? cliente.estaciones[0] : '';

    setFormData({
      fca: hasNoEstaciones,
      estacion: estacionUnica,
      estacion2: estacionUnica,
      tipoRemolque: '',
      gasolina1: '',
      gasolina2: '',
      proveedor: '',
      terminal: '',
      fechaEntrega: '',
      observaciones: '',
    });
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  const resumen = `
    <div style="
      display: grid;
      grid-template-columns: max-content auto;
      gap: 8px 16px;
      text-align: left;
      font-size: 16px;
      justify-content: center;
      margin-top: 10px;
    ">
      <div><strong>FCA:</strong></div> <div>${formData.fca ? 'Sí' : 'No'}</div>
      <div><strong>Tipo Remolque:</strong></div> <div>${formData.tipoRemolque}</div>
      ${
        cliente.estaciones.length > 0
          ? `<div><strong>Estación 1:</strong></div> <div>${formData.estacion}</div>`
          : ''
      }
      ${
        ['Full', 'Patona compartida'].includes(formData.tipoRemolque) && cliente.estaciones.length > 0
          ? `<div><strong>Estación 2:</strong></div> <div>${formData.estacion2}</div>`
          : ''
      }
      <div><strong>Combustible R1:</strong></div> <div>${formData.gasolina1}</div>
      ${
        ['Full', 'Patona compartida'].includes(formData.tipoRemolque)
          ? `<div><strong>Combustible R2:</strong></div> <div>${formData.gasolina2}</div>`
          : ''
      }
      <div><strong>Proveedor:</strong></div> <div>${formData.proveedor}</div>
      <div><strong>Terminal:</strong></div> <div>${formData.terminal}</div>
      <div><strong>${formData.fca ? 'Fecha de carga:' : 'Fecha de entrega:'}</strong></div>
      <div>${formData.fechaEntrega}</div>
      ${formData.observaciones ? `<div><strong>Observaciones:</strong></div> <div>${formData.observaciones}</div>` : ''}
    </div>
  `;

  const result = await MySwal.fire({
    title: '¿Confirmar envío del pedido?',
    html: resumen,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, enviar',
    cancelButtonText: 'Cancelar',
    customClass: {
      confirmButton: 'swal-confirm-button',
      cancelButton: 'swal-cancel-button'
    },
    buttonsStyling: false
  });

  if (!result.isConfirmed) return;

  setIsLoading(true);

  const payload = {
    nombreCliente: cliente.nombre,
    nombreGrupo: cliente.grupo,
    fca: formData.fca ? 1 : 0,
    estacion: cliente.estaciones.length > 0 ? formData.estacion : null,
    estacion2: ['Full', 'Patona compartida'].includes(formData.tipoRemolque) ? formData.estacion2 : null,
    tipoRemolque: formData.tipoRemolque,
    gasolina1: formData.gasolina1,
    gasolina2: ['Full', 'Patona compartida'].includes(formData.tipoRemolque) ? formData.gasolina2 : null,
    proveedor: formData.proveedor,
    terminal: formData.terminal,
    fechaEntrega: formData.fechaEntrega,
    observaciones: formData.observaciones,
  };

  try {
    await axios.post('https://creek-fuels-api.up.railway.app/send-message', payload);
    //await axios.post('http://localhost:8080/send-message', payload);
    setIsLoading(false); // ✅ Desactiva el spinner antes de mostrar mensaje
    await MySwal.fire('¡Pedido enviado!', 'El pedido fue enviado correctamente.', 'success');
    handleReset();
  } catch (err) {
    setIsLoading(false); // ✅ También aquí antes del error
    console.error(err);
    await MySwal.fire('Error', 'Ocurrió un error al enviar el pedido.', 'error');
  }
};



  if (error) {
  return <div className="form-container"><p className="error-message">{error}</p></div>;
  }
  if (!cliente) {
    return <div className="form-container"><p>Cargando cliente...</p></div>;
  }

  return (
    <div className='form'>
        <div className="form-container">
        {isLoading && (
          <div className="spinner-overlay">
            <div className="spinner" />
          </div>
        )}
        <h2>Pedido de combustible de {cliente.nombre}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group fca-switch">
              <label style={{ fontWeight: 'bold' }}>FCA</label>
              <Switch
                onChange={(checked) => setFormData((f) => ({ ...f, fca: checked }))}
                checked={formData.fca}
                disabled={cliente.estaciones.length === 0}
                onColor="#198754"
                offColor="#ccc"
                uncheckedIcon={false}
                checkedIcon={false}
                height={20}
                width={48}
              />
            </div>

            <div className="form-group">
              <label>Tipo Remolque</label>
              <select name="tipoRemolque" value={formData.tipoRemolque} onChange={handleChange} required>
                <option value="">Selecciona</option>
                <option value="Patona">Patona</option>
                <option value="Patona compartida">Patona compartida</option>
                <option value="Sencillo">Sencillo</option>
                <option value="Full">Full</option>
              </select>
            </div>
            
            {cliente.estaciones.length > 0 && (
              <div className="form-group">
                <label>Estación</label>
                <select name="estacion" value={formData.estacion} onChange={handleChange} required>
                  <option value="">Selecciona</option>
                  {cliente.estaciones.map((est) => (
                    <option key={est} value={est}>{est}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Combustible Remolque 1</label>
              <select name="gasolina1" value={formData.gasolina1} onChange={handleChange} required>
                <option value="">Tipo</option>
                {tiposGasolina.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {['Full', 'Patona compartida'].includes(formData.tipoRemolque) && cliente.estaciones.length > 0 && (
              <div className="form-group">
                <label>Estación 2</label>
                <select name="estacion2" value={formData.estacion2} onChange={handleChange} required>
                  <option value="">Selecciona</option>
                  {cliente.estaciones.map((est) => (
                    <option key={est} value={est}>{est}</option>
                  ))}
                </select>
              </div>
            )}

            {['Full', 'Patona compartida'].includes(formData.tipoRemolque) && (
              <div className="form-group">
                <label>Combustible Remolque 2</label>
                <select name="gasolina2" value={formData.gasolina2} onChange={handleChange} required>
                  <option value="">Tipo</option>
                  {tiposGasolina.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Proveedor</label>
              <select name="proveedor" value={formData.proveedor} onChange={handleChange} required>
                <option value="">Selecciona</option>
                {Object.keys(servicios).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Terminal</label>
              <select name="terminal" value={formData.terminal} onChange={handleChange} required disabled={!formData.proveedor}>
                <option value="">Selecciona</option>
                {terminales.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="form-group date-compact">
              <label>{formData.fca ? 'Fecha de carga' : 'Fecha de entrega'}</label>
              <input
                type="date"
                name="fechaEntrega"
                value={formData.fechaEntrega}
                onChange={handleChange}
                required
                min={new Date().toISOString().split('T')[0]} // hoy
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Observaciones</label>
              <textarea
                name="observaciones"
                value={formData.observaciones}
                onChange={handleChange}
                placeholder="Información adicional (opcional)"
                rows="4"
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" onClick={handleReset}>Limpiar</button>
            <button type="submit">Enviar</button>
          </div>
        </form>
        </div>
    </div>
  );
};

export default GasOrderForm;
