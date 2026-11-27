/**
 * Utilidades de validación y errores de negocio del backend.
 * Define ErrorNegocio (status HTTP + mensaje) y idDe() para validar IDs enteros positivos.
 */
class ErrorNegocio extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

function idDe(valor, nombre = 'id') {
  const n = Number(valor);
  if (!Number.isInteger(n) || n <= 0) {
    throw new ErrorNegocio(400, `El ${nombre} debe ser un número entero positivo`);
  }
  return n;
}

module.exports = { ErrorNegocio, idDe };