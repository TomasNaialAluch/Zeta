# La tira que avanza (apagada)

La cotización en forma de tira horizontal: una pregunta por vez, con la anterior y la siguiente asomando a los costados. Son 8 pasos: nombre, contacto, tipo de evento, lugar, fecha, personas, mensaje y revisar.

**Hoy no se muestra.** El 22/12/2026 se eligió el formulario con todos los campos en una pantalla (`components/contact/QuoteForm.tsx`), que es lo que habían pedido el chef y el feedback de marketing. La tira se guarda para seguir mejorándola.

## Cómo prenderla

En `content/site.ts`, cambiar:

```ts
export const quoteForm: 'pantalla' | 'tira' = 'tira'
```

Para volver al formulario de una pantalla, poner `'pantalla'`. No hay que tocar nada más: `app/contact/page.tsx` muestra uno u otro, y mientras la tira está apagada no se descarga.

Para probarla sin publicarla, cambiar el valor en la compu, correr `npm run dev` y abrir http://localhost:3000/contacto.

## Cómo funciona

- **Avanza sola:** 0,45 s después de elegir una opción o una fecha, y 1,5 s después de dejar de escribir si el dato está completo (`PICK_MS` y `TYPED_MS`). El mensaje se pasa a mano.
- **Contacto:** alcanza con el mail o el teléfono, que arranca con `+54 9 11`.
- **Personas:** se sientan alrededor de mesas dibujadas.
- **Mensaje:** incluye botones de restricciones y alergias, que el formulario de una pantalla no tiene.
- **Borrador:** lo escrito se guarda en el navegador hasta enviar o cerrar la pestaña.
- **Envío:** manda el pedido a `/api/contact`, igual que el otro formulario. Llega al mismo lugar del admin.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `tira/ContactWizard.tsx` | La tira: pasos, avance, validación y envío |
| `tira/index.tsx` | Hace que la tira se descargue solo cuando se muestra |
| `tira/PeopleTables.tsx` | Las mesas con comensales. Solo lo usa la tira |
| `DatePicker.tsx` | El calendario. Lo comparten los dos formularios |
| `ThankYou.tsx` | La pantalla de gracias. La comparten los dos |
| `lib/contact-fields.ts` | Cómo se reconoce un mail y un teléfono. Lo comparten los dos |
| `app/globals.css` | Estilos `wiz-` y `diner-` |

## Si se retoma

- Sigue con el diseño claro anterior. Hay un boceto en el estilo oscuro en las imágenes de la propuesta (`6-formulario-comparacion.jpg`, opción A).
- Los botones "Cotizar un menú por pasos", "Cotizar una cena" y los demás marcan lo elegido solo en el formulario de una pantalla. La tira todavía no lo lee (`lib/quote-preset.ts`).
