export interface ChatBubble {
  sender: 'customer' | 'bot';
  time: string;
  text: string;
  highlight?: string;
}

export interface DispatchPreview {
  recipientName: string;
  dni: string;
  dniStatus: string;
  phone: string;
  courier: string;
  branchName: string;
  branchAddress: string;
  branchReference: string;
  readyState: string;
  orderCode?: string;
}

export interface ChatDemoStep {
  id: 'identidad' | 'sede' | 'despacho';
  tabNumber: string;
  tabLabel: string;
  tabSummary: string;
  flowStates: string;
  takeoverNote?: string;
  bubbles: ChatBubble[];
  dispatchCard: DispatchPreview;
}

/**
 * Interactive 3-step showcase for the live WhatsApp automation flow
 * (DNI validation, Shalom/Olva pilot branch selection, and ready waybill + 30-min human pause).
 */
export const CHAT_DEMO_STEPS: ChatDemoStep[] = [
  {
    id: 'identidad',
    tabNumber: '01',
    tabLabel: 'Audio / DNI',
    tabSummary: 'Entiende texto o nota de voz y valida DNI al instante',
    flowStates: 'Identidad OK',
    bubbles: [
      {
        sender: 'customer',
        time: '19:42',
        text: '🎙️ Nota de voz (0:06): "Hola, quiero un envío a Trujillo, uso DNI demo 12345678."',
      },
      {
        sender: 'bot',
        time: '19:42',
        text: 'Datos de prueba cargados. ¿Confirmas para continuar?',
        highlight: 'CARLOS DEMO PEREZ\nDNI 12345678 · Fixture ✅',
      },
      {
        sender: 'customer',
        time: '19:42',
        text: 'Sí, celular demo 999000111.',
      },
    ],
    dispatchCard: {
      recipientName: 'CARLOS DEMO PEREZ',
      dni: '12345678',
      dniStatus: 'Fixture ✅',
      phone: '999000111',
      courier: 'Shalom / Olva (941 sedes)',
      branchName: 'Por confirmar...',
      branchAddress: '—',
      branchReference: '—',
      readyState: 'DNI verificado',
    },
  },
  {
    id: 'sede',
    tabNumber: '02',
    tabLabel: 'Ubica Sede',
    tabSummary: '941 sedes (Shalom + Olva) en 25 departamentos por GPS o distrito',
    flowStates: 'GPS / Distrito',
    bubbles: [
      {
        sender: 'customer',
        time: '19:43',
        text: 'Por Shalom. Estoy cerca al Óvalo Papal en Trujillo.',
      },
      {
        sender: 'bot',
        time: '19:43',
        text: '3 agencias Shalom más cercanas:',
        highlight:
          '1️⃣ Shalom Trujillo América Sur · Av. América Sur 2145\n2️⃣ Shalom Trujillo Mansiche · Av. Mansiche 1080\n3️⃣ Shalom Trujillo Larco · Av. Víctor Larco 842',
      },
    ],
    dispatchCard: {
      recipientName: 'CARLOS DEMO PEREZ',
      dni: '12345678',
      dniStatus: 'Fixture ✅',
      phone: '999000111',
      courier: 'Shalom',
      branchName: '3 opciones cercanas',
      branchAddress: 'Av. América Sur 2145',
      branchReference: 'A 2 cdas. del Óvalo Papal',
      readyState: 'Sede ubicada',
    },
  },
  {
    id: 'despacho',
    tabNumber: '03',
    tabLabel: 'Ficha + 30 min',
    tabSummary: 'Ficha lista + pausa automática de 30 min al intervenir tú',
    flowStates: 'Pedido #RG-108',
    takeoverNote: 'Si respondes manualmente, el bot se pausa 30 min en ese chat.',
    bubbles: [
      {
        sender: 'customer',
        time: '19:43',
        text: 'Opción 1, América Sur. ¡Confirmo!',
      },
      {
        sender: 'bot',
        time: '19:43',
        text: '¡Pedido #RG-108 listo! Ficha enviada a tu mostrador.',
        highlight:
          'Sede: Shalom Trujillo América Sur ✅\nSi escribes tú, el bot pausa 30 min automáticamente.',
      },
    ],
    dispatchCard: {
      recipientName: 'CARLOS DEMO PEREZ',
      dni: '12345678',
      dniStatus: 'Fixture ✅',
      phone: '999000111',
      courier: 'Shalom',
      branchName: 'Trujillo — América Sur',
      branchAddress: 'Av. América Sur 2145, Trujillo',
      branchReference: 'A 2 cdas. del Óvalo Papal',
      readyState: 'LISTO PARA DESPACHAR',
      orderCode: '#RG-108',
    },
  },
];
