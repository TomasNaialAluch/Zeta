export type ExperienceVideo = {src: string; poster: string; title: string; type: string; note: string}

/** Videos de un día de evento. Para sumar uno: copiá el .mp4 y su miniatura .jpg a public/experience/ y agregalo acá. */
export const experienceVideos: ExperienceVideo[] = [
  {src: '/experience/pizza.mp4', poster: '/experience/pizza-poster.jpg', title: 'PIZZA OMAKASE', type: 'EVENTO', note: 'Un día de evento: la masa, el horno y el servicio.'},
  {src: '/experience/asado.mp4', poster: '/experience/asado-poster.jpg', title: 'ASADO', type: 'EVENTO — PARRILLA', note: 'Un día de evento: el fuego, la parrilla y la mesa.'},
]

/** A qué trabajo corresponde cada video, para el botón "Ver el video" de su página. */
export const videoProject: Record<string, string> = {
  '/experience/pizza.mp4': 'pizza-omakase',
  '/experience/asado.mp4': 'rock-n-roll',
}

/** Qué parte de la miniatura se ve en la tira de la portada, que es angosta. Sin indicar, el centro. */
export const stripFocus: Record<string, string> = {'/experience/pizza.mp4': '6% 50%'}
