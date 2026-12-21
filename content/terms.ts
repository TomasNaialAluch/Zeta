/** Términos y condiciones de contratación. Es el texto de ZETA tal cual: no editarlo sin que lo apruebe. */
export const termsTitle = 'Términos y condiciones de contratación'
export const termsValidity = 'Vigencia: 2027'
export const termsIntro =
  'Cada experiencia requiere planificación, organización, compromiso y dedicación. Las siguientes condiciones buscan garantizar una relación clara y transparente entre ZETA y quienes confían en nuestro trabajo.'

/** Cada bloque es un párrafo o una lista. */
export const terms: {n: string; title: string; body: (string | string[])[]}[] = [
  {
    n: '01',
    title: 'Reserva de fecha',
    body: [
      'La contratación del servicio se confirma mediante el pago de una seña equivalente al 50% del presupuesto acordado y la aceptación de las presentes condiciones.',
      'El envío de un presupuesto no implica la reserva de la fecha.',
    ],
  },
  {
    n: '02',
    title: 'Política de cancelación',
    body: [
      'En caso de cancelación por parte del contratante, se aplicarán las siguientes condiciones:',
      [
        'Más de 60 días de anticipación: devolución del 75% de la seña.',
        'Entre 31 y 60 días de anticipación: devolución del 50% de la seña.',
        'Entre 15 y 30 días de anticipación: devolución del 25% de la seña.',
        'Menos de 15 días de anticipación: la seña no será reembolsable.',
      ],
      'Los porcentajes se calculan sobre el importe de la seña abonada y no sobre el valor total del servicio, sin perjuicio de los derechos irrenunciables del consumidor.',
    ],
  },
  {
    n: '03',
    title: 'Reprogramación',
    body: [
      'Las solicitudes de cambio de fecha estarán sujetas a la disponibilidad de ZETA.',
      'La seña podrá trasladarse a una nueva fecha dentro de los seis meses posteriores a la fecha originalmente contratada.',
      'El presupuesto será actualizado a los valores vigentes, contemplando los gastos no recuperables previamente realizados.',
    ],
  },
  {
    n: '04',
    title: 'Cantidad de invitados',
    body: [
      'La cantidad definitiva de invitados deberá confirmarse con un mínimo de 15 días de anticipación al evento.',
      'Una vez confirmada, las reducciones posteriores no modificarán el importe acordado. Los aumentos estarán sujetos a disponibilidad operativa y a la correspondiente actualización del presupuesto.',
    ],
  },
  {
    n: '05',
    title: 'Fuerza mayor',
    body: [
      'Ante situaciones extraordinarias, emergencias familiares o circunstancias de fuerza mayor, cada caso será evaluado individualmente, procurando alcanzar una solución de común acuerdo y respetando los derechos de ambas partes.',
    ],
  },
  {
    n: '06',
    title: 'Cancelación por parte de ZETA',
    body: [
      'En caso de cancelación por motivos atribuibles a ZETA, se realizará la devolución del 100% de los importes abonados, sin perjuicio de los derechos que legalmente correspondan al contratante.',
    ],
  },
  {
    n: '07',
    title: 'Condiciones climáticas',
    body: [
      'Para eventos realizados al aire libre, el contratante deberá prever un espacio alternativo que permita desarrollar el servicio en condiciones adecuadas y seguras.',
    ],
  },
  {
    n: '08',
    title: 'Extensión del servicio',
    body: [
      'Toda extensión de la jornada originalmente contratada estará sujeta a la disponibilidad del equipo y a la cobertura de seguros correspondiente.',
      'Las horas adicionales tendrán un costo extra, previamente acordado entre ambas partes.',
    ],
  },
  {
    n: '09',
    title: 'Vigencia y actualización de presupuestos',
    body: [
      'Los presupuestos tendrán una vigencia de siete días corridos desde su emisión, salvo indicación expresa.',
      'Para eventos contratados con anticipación, podrá aplicarse una actualización sobre el saldo pendiente según el Índice de Precios al Consumidor (IPC) publicado por el INDEC, siempre que haya sido expresamente acordada al momento de la contratación.',
    ],
  },
  {
    n: '10',
    title: 'Aceptación de las condiciones',
    body: [
      'Las presentes condiciones deberán ponerse a disposición del contratante antes de confirmar la reserva y ser aceptadas expresamente.',
      'Su aplicación respetará los derechos del consumidor establecidos por la legislación vigente.',
    ],
  },
]
