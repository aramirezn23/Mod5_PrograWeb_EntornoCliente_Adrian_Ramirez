// registro.js - Clase Registro (ESQUELETO DE APOYO)

// Reglas del negocio (constantes): ya están listas
const PRECIO_EXTRA = 8000;          // Instalación y configuración
const CANTIDAD_DESCUENTO = 3;      // desde esta cantidad hay descuento
const PORCENTAJE_DESCUENTO = 7;   // % de descuento

class Registro {
  constructor(cliente, item, cantidad, extra, fecha) {
    this.cliente = cliente;
    this.item = item;
    this.cantidad = Number(cantidad);
    this.extra = Boolean(extra);
    this.fecha = fecha || new Date().toISOString();
  }

  subtotal() {
    // precio del item × cantidad
    if (!this.item) return 0;
    return this.item.precio * this.cantidad; 
  }

  descuento() {
    // if: cantidad >= CANTIDAD_DESCUENTO →
    //     subtotal × PORCENTAJE / 100 (redondeado)
    // si no, 0
  }

  total() {
    // subtotal - descuento + (PRECIO_EXTRA si extra es true; si no, 0)
  }

  resumen() {
    // "cliente · cantidad × nombre · ₡total · fecha"
    // Fecha: new Date(this.fecha).toLocaleDateString("es-CR")
  }
}
