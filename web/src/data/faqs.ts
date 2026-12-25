export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: '¿Este sitio está aceptando contrataciones comerciales ahora?',
    answer:
      'No. ReferGo se encuentra actualmente en pausa comercial y se publica como caso de estudio de ingeniería y sandbox interactivo en vivo. Puedes explorar la arquitectura, probar el bot con datos sintéticos (12345678) y revisar el código sanitizado en GitHub.',
  },
  {
    question: '¿Necesito cambiar mi número de WhatsApp para usar ReferGo?',
    answer:
      'El diseño soporta conectar una línea existente de WhatsApp Business sin perder la aplicación móvil. Cuando una persona responde manualmente a un cliente, el bot aplica una pausa automática de 30 minutos (GREATEST lock en PostgreSQL) para evitar interrupciones.',
  },
  {
    question: '¿Solo automatiza envíos por Shalom y Olva, o también otros rubros?',
    answer:
      'El Módulo Estrella productizado resuelve envíos por agencia (planes de referencia: Emprendedor S/ 49, Chamba Pro IA S/ 119 e Imperio Mayorista S/ 249). Además el sandbox incluye micro-simulaciones para citas y servicios, delivery local con control antifraude Yape/Plin y calificación de leads B2B con Sheets, CRM o ERP. Cotizamos según alcance y requerimientos.',
  },
  {
    question: '¿Cuál es la cobertura real de sedes Shalom y Olva Courier?',
    answer:
      'Trabajamos con un catálogo propio verificado de 941 sedes activas sincronizadas semanalmente: 511 Shalom a nivel nacional y 430 Olva Courier en los 25 departamentos (407 con GPS y búsqueda por texto para las demás). El selector híbrido usa GPS en WhatsApp móvil o búsqueda por distrito y referencia local.',
  },
  {
    question: '¿Cuál es la diferencia entre Emprendedor (S/ 49) y Chamba Pro IA (S/ 119)?',
    answer:
      'Emprendedor funciona con un flujo guiado determinista activado mediante el Quick Reply /envio (máxima precisión para registrar DNI, celular y sede). Chamba Pro IA suma inteligencia artificial conversacional 24/7 para entender notas de voz, mensajes con varios datos juntos y referencias coloquiales.',
  },
  {
    question: '¿Cómo funciona la verificación de capturas Yape o Plin en pedidos locales?',
    answer:
      'Por protección antifraude ante comprobantes editados, el bot nunca aprueba un pago solo leyendo una imagen. Recibe la captura del cliente y la adjunta ordenada junto a la ficha del pedido para que se confirme el abono real en la billetera antes de despachar.',
  },
  {
    question: '¿Cómo evita ReferGo que la IA invente sedes o filtre datos sensibles?',
    answer:
      'Las agencias nunca se dejan a la memoria del LLM: se consultan contra PostgreSQL (941 sedes sincronizadas semanalmente con guardias SCHEMA_DRIFT). Todo texto o audio del usuario se encapsula en <untrusted_context> contra prompt injection y las salidas pasan por un sanitizador determinista más límites fail-closed diarios y mensuales.',
  },
  {
    question: '¿Cómo protegen la privacidad en el sandbox público (Ley N° 29733)?',
    answer:
      'En modo portafolio el sandbox opera exclusivamente con datos sintéticos de prueba (DNI 12345678 / CARLOS DEMO PEREZ), deshabilitando consultas reales de DNI para evitar exposición de datos personales. Además se ejecutan purgas automáticas de pedidos demo y sesiones abandonadas a los 7 días, e historiales de chat a los 30 días.',
  },
];
