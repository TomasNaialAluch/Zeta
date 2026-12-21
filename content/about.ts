export type SobreMi = {photo: string; paragraphs: string[]; phrase: string; closing: string}

/** Contenido inicial de Sobre mí. Una vez que se guarda desde /admin, manda Firestore. */
export const sobreMi: SobreMi = {
  photo: '/about/damian-lezcano.jpg',
  paragraphs: [
    'ZETA nace de cocinar.',
    'Del producto, de repetir un gesto hasta entenderlo y de la hospitalidad como parte del oficio.',
    'Cocino cenas privadas, eventos y colaboraciones en Buenos Aires.',
    'Cambian el menú, el espacio y la cantidad de personas.',
    'La intención es la misma:',
  ],
  phrase: 'cocinar para que algo suceda.',
  closing: 'PRODUCTO. OFICIO. HOSPITALIDAD.',
}
