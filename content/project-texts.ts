/**
 * Texto descriptivo de cada proyecto (lo que lee Google). Se muestra solo si el evento no tiene
 * "contexto" cargado desde /admin: lo que escribas ahí le gana a esto. Lo que no esté confirmado por ZETA no va. Párrafos separados por línea en blanco.
 */
export const projectTexts: Record<string, string> = {
  uchi: `UCHI × ZETA es una colaboración entre dos proyectos que comparten una manera de entender la gastronomía y la hospitalidad.

Este encuentro fue una experiencia gastronómica de menú por pasos, con servicio de mesa.

Nos divierte explorar distintos formatos sin perder nuestra identidad.`,

  'uchi-pp': `PP es el otro encuentro de UCHI × ZETA: una propuesta totalmente descontracturada, con panchos de autor, papas fritas, birra, buena música y un bingo musical para cerrar.

UCHI × ZETA es una colaboración entre dos proyectos que comparten una manera de entender la gastronomía y la hospitalidad.`,

  sanguches: `Un evento para 150 personas, con una propuesta de sanguches de carne desmechada, papines bravos y curry.`,

  'rock-n-roll': `Una parrilla para 50 invitados en Buenos Aires. Chorizos, morcillas y achuras sobre las brasas, salsa criolla recién hecha y el cocinero trabajando frente a los invitados.

Un asado para un evento tiene algo que no tiene otro tipo de catering: la gente se acerca a mirar. El humo, el fuego y la parrilla son parte de la reunión.

Contanos el lugar, la fecha y la cantidad de personas.`,

  peru: `Una cena privada de cocina peruana para cinco personas en Buenos Aires. El menú: gatuzo, aguachile, lomo saltado y, para cerrar, suspiro limeño.

Una mesa chica permite cocinar de otra manera. Los tiempos se acomodan a la conversación, cada plato sale cuando tiene que salir y el menú se puede pensar alrededor de quienes se van a sentar.

Escribinos con la fecha y cuántos son.`,

  mar: `Una cena privada dedicada al mar: handrolls, sashimi, trucha, lisa y langostinos.

Con pescados y mariscos el trabajo empieza mucho antes de prender la cocina, en la elección del producto. Después se trata de intervenir lo justo: un buen corte, la temperatura correcta y que llegue a la mesa a tiempo.`,

  pulpo: `Una cena privada en Buenos Aires, en cuatro pasos: gilda, pasta, pulpo y pavlova.

Cada cena privada de ZETA se diseña alrededor de la mesa, el espacio y las personas. Contanos qué tenés en mente y armamos el menú.`,

  'pizza-omakase': `Omakase quiere decir dejar la elección en manos de quien cocina. Aplicado a la pizza: te sentás y las pizzas van llegando, una detrás de otra, a medida que salen del horno.

Esta fue para un grupo de entre 20 y 30 invitados en Buenos Aires, con horno a leña y servicio a la mesa.

Escribinos con la fecha, el lugar y cuántos son.`,

  collaborations: `ZETA también cocina con otros: marcas, espacios, artistas y proyectos con los que tenga sentido compartir mesa.

De esas colaboraciones salieron baos negros con pollo crocante, dumplings armados a mano, ravioles crocantes con pepinillos, bocados de salmón sobre tostada.

Si tenés un espacio, una marca o una idea para un pop up gastronómico en Buenos Aires, escribinos y lo pensamos juntos.`,

  referencias: `Antes de un menú hay muchas cosas que se miran. Esta sección junta referencias de Japón: fotografía, producto y cultura.`,
}

/** Segunda parte del texto, debajo de las fotos. Habla del plato o del formato, no agrega datos del evento. */
export const projectMore: Record<string, string> = {
  'rock-n-roll': `El asado tiene sus tiempos. El fuego se prende bastante antes de que llegue el primer invitado, las brasas se administran durante todo el servicio y cada corte pide algo distinto: las achuras y los chorizos pueden salir primero para que la gente empiece a picar, mientras la carne se hace más despacio.

Para un grupo grande, buena parte del trabajo es calcular. Cuánta carne por persona, cuántos comen poco, cuántos no comen carne, en qué orden sale cada cosa para que nadie espere con el plato vacío y nada llegue frío. También mirar el lugar: si hay parrilla o hay que llevarla, hacia dónde va el humo, dónde se emplata y dónde se sienta la gente.`,

  peru: `La cocina peruana es una mezcla de muchas cocinas: la indígena, la española, la africana, la china y la japonesa fueron dejando algo. Por eso en un mismo menú pueden convivir un plato frío y cítrico, un salteado al wok y un postre criollo.

El aguachile, que viene del norte de México y dialoga muy bien con el ceviche peruano, es producto crudo o apenas curado con limón y ají: fresco, picante y directo. El lomo saltado es herencia chifa, la cocina de los inmigrantes chinos en Perú: carne a fuego muy alto, cebolla, tomate, salsa de soja y papas fritas. Y el suspiro limeño es un manjar de leche con yemas cubierto con merengue, por lo general perfumado con oporto y terminado con canela.`,

  mar: `Un menú de mar se suele ordenar de lo más delicado a lo más sabroso. El sashimi va temprano, cuando el paladar está limpio: es pescado cortado y nada más, así que la frescura y el corte hacen todo. El handroll es casi lo opuesto en el gesto, se arma y se come en la mano, enseguida, antes de que el alga pierda lo crocante.

La trucha tiene una carne grasa y amable que funciona cruda, curada o apenas cocida. La lisa es un pescado menos obvio, de sabor más marcado, de esos que ganan mucho con un buen tratamiento. Los langostinos argentinos son dulces y piden poco fuego, porque un minuto de más les cambia la textura.

Si hay alergias a pescados o mariscos, o alguien que no come crudo, conviene saberlo antes para pensar el menú.`,

  pulpo: `Cada paso de este menú hace un trabajo distinto. La gilda es un clásico de los bares del País Vasco: aceituna, anchoa y guindilla en un palillo, un bocado salado, ácido y apenas picante que abre el apetito y va bien con la primera copa.

El pulpo es un producto que pide paciencia, porque necesita una cocción larga para quedar tierno y después, muchas veces, un golpe de calor fuerte para dorarlo por fuera. Acepta acompañamientos simples, como papas, pimentón y un buen aceite de oliva.

La pavlova cierra con contraste: merengue crocante por fuera y blando por dentro, crema y fruta. Después de varios pasos salados, la acidez de la fruta aliviana el final.`,

  'pizza-omakase': `La palabra viene del japonés y se asocia sobre todo al sushi: el comensal no elige de una carta, confía en el cocinero y recibe lo que ese día tiene sentido servir. Llevado a la pizza, permite algo que en una pizzería no suele pasar, que es pensar toda la comida como un recorrido.

El horno a leña trabaja a temperaturas muy altas: la pizza se cocina en poco tiempo, el borde se infla, aparecen las manchas tostadas y queda un punto de humo. También pone condiciones, así que antes de un evento hay que mirar el espacio, la ventilación y cuánto tarda en tomar temperatura.

Las restricciones, como el gluten, hay que consultarlas antes.`,

  collaborations: `Lo interesante de una colaboración suele estar en el cruce. Un bao o un dumpling vienen de una tradición con técnica propia, el pliegue, el vapor, el punto de la masa, y al mismo tiempo admiten rellenos y salsas de cualquier lado. Trabajar con otros obliga a salir del repertorio de siempre.

Para que funcione hay algunas cosas que conviene definir temprano: qué se quiere que pase esa noche, cuánta gente va a venir, con qué cocina y qué equipamiento se cuenta, quién se ocupa de la bebida y del servicio, y cómo se va a comunicar. Con eso claro, el menú es la parte divertida.`,

  referencias: `Hay ideas de la cocina japonesa que sirven para cocinar cualquier cosa. Una es *shun*, el momento del año en que un producto está en su mejor punto, y la consecuencia obvia de eso: si está bien, hay que hacerle poco. Otra es *omotenashi*, una forma de hospitalidad que consiste en anticiparse a lo que la otra persona va a necesitar sin que lo tenga que pedir.

También está *shokunin*, la figura de quien se dedica a un oficio y lo sigue puliendo durante años. El que hace solo soba, solo tempura o solo café, y todos los días intenta que salga un poco mejor que ayer.

Y está lo visual: la vajilla que no combina pero convive, el espacio vacío en un plato, la barra desde la que se ve trabajar.`,
}
