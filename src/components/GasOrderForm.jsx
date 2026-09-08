import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './GasRequestForm.css';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import Switch from 'react-switch';

const MySwal = withReactContent(Swal);

const GasOrderForm = () => {
  const [clientes, setClientes] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [terminales, setTerminales] = useState([]);
  const [grupoWhatsapp, setGrupoWhatsapp] = useState('');
  const [cliente, setCliente] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const proveedorTextoRef = useRef(null);
  const terminalTextoRef = useRef(null);
  const clienteTextoRef = useRef(null);
  const estacionTextoRef = useRef(null);

  const [formData, setFormData] = useState({
    clienteId: '',
    clienteManual: false,
    clienteTexto: '',
    fca: false,
    estacion: '',
    estacion2: '',
    estacionManual: false,
    estacionTexto: '',
    estacion2Texto: '',
    tipoRemolque: '',
    gasolina1: '',
    gasolina2: '',
    proveedor: '',
    proveedorManual: false,
    proveedorTexto: '',
    terminal: '',
    terminalManual: false,
    terminalTexto: '',
    fechaEntrega: '',
    observaciones: '',
  });

  const estacionManualActivo = formData.clienteManual || formData.estacionManual;

  const tiposGasolina = ['Regular', 'Premium', 'Diesel'];

  useEffect(() => {
    async function fetchDatos() {
      try {
        const resp = await fetch('/clientes.json');
        const data = await resp.json();
        setClientes(data.clientes || []);
        setProveedores(data.proveedores || []);
        setTerminales(data.terminales || []);
        setGrupoWhatsapp(data.grupoWhatsapp || '');
      } catch (err) {
        console.error(err);
        setError('Error cargando datos del formulario');
      }
    }
    fetchDatos();
  }, []);

  useEffect(() => {
    if (!cliente) return;
    const oneEstacion = cliente.estaciones.length === 1;
    const estacionUnica = oneEstacion ? cliente.estaciones[0] : '';

    setFormData((f) => ({
      ...f,
      estacion: estacionUnica,
      estacion2: estacionUnica,
      tipoRemolque: '',
      gasolina1: '',
      gasolina2: '',
      proveedor: '',
      proveedorManual: false,
      proveedorTexto: '',
      terminal: '',
      terminalManual: false,
      terminalTexto: '',
      fechaEntrega: '',
      observaciones: '',
    }));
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
    if (formData.proveedorManual) {
      proveedorTextoRef.current?.focus();
    }
  }, [formData.proveedorManual]);

  useEffect(() => {
    if (formData.terminalManual) {
      terminalTextoRef.current?.focus();
    }
  }, [formData.terminalManual]);

  useEffect(() => {
    if (formData.clienteManual) {
      clienteTextoRef.current?.focus();
    }
  }, [formData.clienteManual]);

  useEffect(() => {
    if (estacionManualActivo) {
      estacionTextoRef.current?.focus();
    }
  }, [estacionManualActivo]);

  useEffect(() => {
    // Si no hay cliente seleccionado (manual), la estación obligatoriamente también es manual
    if (formData.clienteManual && !formData.estacionManual) {
      setFormData((f) => ({ ...f, estacionManual: true }));
    }
  }, [formData.clienteManual, formData.estacionManual]);

  const handleClienteChange = (e) => {
    const selectedId = e.target.value;
    const c = clientes.find((cl) => cl.id === selectedId) || null;
    setFormData((f) => ({ ...f, clienteId: selectedId }));
    setCliente(c);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Reset gasolina selects si cambia tipoRemolque
    if (name === 'tipoRemolque') {
      const estaciones = cliente?.estaciones || [];
      const oneEstacion = estaciones.length === 1;
      const estacionUnica = oneEstacion ? estaciones[0] : '';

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

    setFormData((f) => ({ ...f, [name]: value }));
  };

  const toggleProveedorManual = (checked) => {
    setFormData((f) => ({
      ...f,
      proveedorManual: checked,
      proveedor: '',
      proveedorTexto: '',
    }));
  };

  const toggleTerminalManual = (checked) => {
    setFormData((f) => ({
      ...f,
      terminalManual: checked,
      terminal: '',
      terminalTexto: '',
    }));
  };

  const toggleClienteManual = (checked) => {
    setCliente(null);
    setFormData((f) => ({
      ...f,
      clienteManual: checked,
      clienteId: '',
      clienteTexto: '',
      // Sin cliente seleccionado no se pueden cargar sus estaciones: forzar modo manual
      estacionManual: checked ? true : f.estacionManual,
      estacion: '',
      estacion2: '',
      estacionTexto: '',
      estacion2Texto: '',
    }));
  };

  const toggleEstacionManual = (checked) => {
    if (formData.clienteManual) return; // obligatorio mientras el cliente sea manual
    setFormData((f) => ({
      ...f,
      estacionManual: checked,
      estacion: '',
      estacion2: '',
      estacionTexto: '',
      estacion2Texto: '',
    }));
  };

  const handleReset = () => {
    const estaciones = cliente?.estaciones || [];
    const hasNoEstaciones = !formData.clienteManual && estaciones.length === 0;
    const oneEstacion = estaciones.length === 1;
    const estacionUnica = oneEstacion ? estaciones[0] : '';

    setFormData((f) => ({
      ...f,
      fca: hasNoEstaciones,
      estacion: estacionUnica,
      estacion2: estacionUnica,
      estacionTexto: '',
      estacion2Texto: '',
      tipoRemolque: '',
      gasolina1: '',
      gasolina2: '',
      proveedor: '',
      proveedorManual: false,
      proveedorTexto: '',
      terminal: '',
      terminalManual: false,
      terminalTexto: '',
      fechaEntrega: '',
      observaciones: '',
    }));
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  const nombreProveedor = formData.proveedorManual ? formData.proveedorTexto : formData.proveedor;
  const nombreTerminal = formData.terminalManual ? formData.terminalTexto : formData.terminal;
  const nombreCliente = formData.clienteManual ? formData.clienteTexto : cliente?.nombre;
  const hasEstaciones = formData.clienteManual || (cliente?.estaciones?.length ?? 0) > 0;
  const nombreEstacion = estacionManualActivo ? formData.estacionTexto : formData.estacion;
  const nombreEstacion2 = estacionManualActivo ? formData.estacion2Texto : formData.estacion2;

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
      <div><strong>Cliente:</strong></div> <div>${nombreCliente}</div>
      <div><strong>Tipo Remolque:</strong></div> <div>${formData.tipoRemolque}</div>
      ${
        hasEstaciones
          ? `<div><strong>Estación 1:</strong></div> <div>${nombreEstacion}</div>`
          : ''
      }
      ${
        ['Full', 'Patona compartida'].includes(formData.tipoRemolque) && hasEstaciones
          ? `<div><strong>Estación 2:</strong></div> <div>${nombreEstacion2}</div>`
          : ''
      }
      <div><strong>Combustible R1:</strong></div> <div>${formData.gasolina1}</div>
      ${
        ['Full', 'Patona compartida'].includes(formData.tipoRemolque)
          ? `<div><strong>Combustible R2:</strong></div> <div>${formData.gasolina2}</div>`
          : ''
      }
      <div><strong>Proveedor:</strong></div> <div>${nombreProveedor}</div>
      <div><strong>Terminal:</strong></div> <div>${nombreTerminal}</div>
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
    nombreCliente,
    nombreGrupo: grupoWhatsapp,
    fca: formData.fca ? 1 : 0,
    estacion: hasEstaciones ? nombreEstacion : null,
    estacion2: ['Full', 'Patona compartida'].includes(formData.tipoRemolque) && hasEstaciones ? nombreEstacion2 : null,
    tipoRemolque: formData.tipoRemolque,
    gasolina1: formData.gasolina1,
    gasolina2: ['Full', 'Patona compartida'].includes(formData.tipoRemolque) ? formData.gasolina2 : null,
    proveedor: nombreProveedor,
    terminal: nombreTerminal,
    fechaEntrega: formData.fechaEntrega,
    observaciones: formData.observaciones,
  };

  try {
    await axios.post('https://pedidos-combustible-api.up.railway.app/send-message', payload);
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

  return (
    <div className='form'>
        <div className="form-container">
        {isLoading && (
          <div className="spinner-overlay">
            <div className="spinner" />
          </div>
        )}
        <h2>Pedido de combustible</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group fca-switch">
              <label style={{ fontWeight: 'bold' }}>FCA</label>
              <Switch
                onChange={(checked) => setFormData((f) => ({ ...f, fca: checked }))}
                checked={formData.fca}
                onColor="#198754"
                offColor="#ccc"
                uncheckedIcon={false}
                checkedIcon={false}
                height={20}
                width={48}
              />
            </div>

            <div className="form-group">
              <label>Cliente</label>
              {!formData.clienteManual ? (
                <select name="clienteId" value={formData.clienteId} onChange={handleClienteChange} required>
                  <option value="">Selecciona</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              ) : (
                <input
                  ref={clienteTextoRef}
                  type="text"
                  name="clienteTexto"
                  value={formData.clienteTexto}
                  onChange={handleChange}
                  placeholder="Escribe el nombre del cliente"
                  required
                />
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <Switch
                  onChange={(checked) => toggleClienteManual(checked)}
                  checked={formData.clienteManual}
                  onColor="#198754"
                  offColor="#ccc"
                  uncheckedIcon={false}
                  checkedIcon={false}
                  height={18}
                  width={40}
                />
                <span style={{ fontSize: '12px', color: '#fff' }}>No encuentro mi cliente</span>
              </div>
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

            {(formData.clienteManual || !cliente || cliente.estaciones.length > 0) && (
              <div className="form-group">
                <label>Estación</label>
                {!estacionManualActivo ? (
                  <select name="estacion" value={formData.estacion} onChange={handleChange} disabled={!cliente} required>
                    <option value="">Selecciona</option>
                    {(cliente?.estaciones || []).map((est) => (
                      <option key={est} value={est}>{est}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    ref={estacionTextoRef}
                    type="text"
                    name="estacionTexto"
                    value={formData.estacionTexto}
                    onChange={handleChange}
                    placeholder="Escribe la estación"
                    required
                  />
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                  <Switch
                    onChange={(checked) => toggleEstacionManual(checked)}
                    checked={estacionManualActivo}
                    disabled={formData.clienteManual}
                    onColor="#198754"
                    offColor="#ccc"
                    uncheckedIcon={false}
                    checkedIcon={false}
                    height={18}
                    width={40}
                  />
                  <span style={{ fontSize: '12px', color: '#fff' }}>No encuentro mi estación</span>
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Combustible Remolque 1</label>
              <select name="gasolina1" value={formData.gasolina1} onChange={handleChange} required>
                <option value="">Tipo</option>
                {tiposGasolina.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {['Full', 'Patona compartida'].includes(formData.tipoRemolque) && (formData.clienteManual || !cliente || cliente.estaciones.length > 0) && (
              <div className="form-group">
                <label>Estación 2</label>
                {!estacionManualActivo ? (
                  <select name="estacion2" value={formData.estacion2} onChange={handleChange} disabled={!cliente} required>
                    <option value="">Selecciona</option>
                    {(cliente?.estaciones || []).map((est) => (
                      <option key={est} value={est}>{est}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    name="estacion2Texto"
                    value={formData.estacion2Texto}
                    onChange={handleChange}
                    placeholder="Escribe la estación"
                    required
                  />
                )}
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
              {!formData.proveedorManual ? (
                <select name="proveedor" value={formData.proveedor} onChange={handleChange} required>
                  <option value="">Selecciona</option>
                  {proveedores.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              ) : (
                <input
                  ref={proveedorTextoRef}
                  type="text"
                  name="proveedorTexto"
                  value={formData.proveedorTexto}
                  onChange={handleChange}
                  placeholder="Escribe el proveedor"
                  required
                />
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <Switch
                  onChange={(checked) => toggleProveedorManual(checked)}
                  checked={formData.proveedorManual}
                  onColor="#198754"
                  offColor="#ccc"
                  uncheckedIcon={false}
                  checkedIcon={false}
                  height={18}
                  width={40}
                />
                <span style={{ fontSize: '12px', color: '#fff' }}>No encuentro mi proveedor</span>
              </div>
            </div>

            <div className="form-group">
              <label>Terminal</label>
              {!formData.terminalManual ? (
                <select name="terminal" value={formData.terminal} onChange={handleChange} required>
                  <option value="">Selecciona</option>
                  {terminales.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              ) : (
                <input
                  ref={terminalTextoRef}
                  type="text"
                  name="terminalTexto"
                  value={formData.terminalTexto}
                  onChange={handleChange}
                  placeholder="Escribe la terminal"
                  required
                />
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <Switch
                  onChange={(checked) => toggleTerminalManual(checked)}
                  checked={formData.terminalManual}
                  onColor="#198754"
                  offColor="#ccc"
                  uncheckedIcon={false}
                  checkedIcon={false}
                  height={18}
                  width={40}
                />
                <span style={{ fontSize: '12px', color: '#fff' }}>No encuentro mi terminal</span>
              </div>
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
