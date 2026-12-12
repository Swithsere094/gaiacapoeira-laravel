<?php

/**
 * Contenido PROVISORIO de Entrenar: 6 grupos, cada uno con un pool de
 * sesiones. Cada día la persona hace una sesión del grupo elegida al azar
 * (App\Support\SesionDelDia). Lo carga la migración load_entrenar_pools;
 * el contenido definitivo lo pasa el grupo en un documento y va en una
 * migración nueva.
 *
 * Armado por Claude (2026-12-12) a partir de fuentes de entrenamiento y
 * fisioterapia: rotaciones articulares controladas (CARs, Functional Range
 * Conditioning), guía de estiramiento del ACSM (sostener 10-30 s, unos 60 s
 * por grupo muscular), los "tres de McGill" para el core, hueco y arco de la
 * gimnasia, preparación de muñecas para apoyos de manos (GMB), plancha de
 * Copenhague (prevención de lesiones de ingle), entrenamiento de equilibrio
 * en un pie (prevención de esguinces de tobillo), nórdicos y la progresión
 * de flexiones. Rodilla, tobillo y muñeca son las lesiones más comunes en
 * capoeira (estudios epidemiológicos en Brasil), por eso pesan más.
 *
 * Todo sin equipo (a lo sumo una pared, una silla firme o una toalla). Cada
 * paso trae una opción más fácil o más difícil para que la misma sesión
 * sirva a todos los niveles.
 *
 * Cada grupo: [categoría, título, descripción, sesiones]. Cada sesión:
 * [título, descripción, pasos]; cada paso: [título, segundos, detalle].
 */
return [
    // ─────────────────────────────── Movilidad ───────────────────────────────
    ['movilidad-general', 'Movilidad general', 'Todo el cuerpo, articulación por articulación: más rango y más control para moverte en la roda.', [
        ['Rotaciones articulares', 'De la cabeza a los pies, cada articulación en su círculo más grande y lento.', [
            ['Respiración y postura', 60, 'De pie, pies al ancho de la cadera. Inhala por la nariz, exhala lento por la boca. Aprieta suave el abdomen y los glúteos.'],
            ['Cuello', 90, 'Círculos lentos y amplios con la cabeza, 3 hacia cada lado. Solo se mueve el cuello: los hombros quedan quietos.'],
            ['Hombros', 150, 'Brazo extendido, dibuja el círculo más grande que puedas, muy lento: 3 hacia adelante y 3 hacia atrás con cada brazo. El tronco no gira.'],
            ['Codos y muñecas', 90, 'Brazos al frente: gira los antebrazos (palmas arriba y abajo) y después haz círculos con las muñecas, 5 por sentido.'],
            ['Columna', 150, 'Manos en los muslos: redondea la espalda vértebra por vértebra y después arquéala. Sigue con inclinaciones a los lados. 5 lentas de cada una.'],
            ['Caderas', 180, 'De pie, con una mano en la pared: sube la rodilla, ábrela al costado, llévala atrás y vuelve. 3 círculos por sentido y por pierna, con la pelvis quieta.'],
            ['Rodillas y tobillos', 120, 'Manos en las rodillas, círculos suaves. Después, en un pie, círculos lentos con el otro tobillo, 5 por sentido.'],
            ['Cierre', 60, 'Sacude brazos y piernas y respira profundo.'],
        ]],
        ['Columna y caderas en el suelo', 'Espalda alta, columna y caderas, con el cuerpo apoyado y sin apuro.', [
            ['Gato y vaca', 120, 'En cuatro apoyos, redondea la espalda al exhalar y arquéala al inhalar. Lento, unas 10 veces.'],
            ['Rotación de la espalda alta', 150, 'En cuatro apoyos, siéntate un poco hacia los talones y pon una mano detrás de la cabeza. Abre el codo hacia el techo siguiéndolo con la mirada. 8 por lado.'],
            ['Libro abierto', 150, 'Acostado de lado, rodillas dobladas a 90° y brazos estirados al frente. Abre el brazo de arriba hacia el otro lado y quédate 2 s. 8 por lado.'],
            ['Cadera 90/90', 180, 'Sentado con las dos rodillas dobladas a 90° hacia el mismo lado. Pasa las rodillas al otro lado y vuelve, lento. Más fácil: manos atrás de apoyo. Más difícil: sin manos.'],
            ['Zancada con giro', 180, 'Zancada larga con la rodilla de atrás en el suelo. Mano del mismo lado del pie de adelante en el suelo; el otro brazo abre hacia el techo. 5 por lado.'],
            ['Postura del niño', 90, 'Rodillas abiertas, glúteos a los talones, brazos largos adelante. Respira lento hacia la espalda.'],
        ]],
        ['Movimientos de animales', 'Desplazamientos en el suelo que se parecen a la capoeira: hombros, caderas y coordinación a la vez.', [
            ['Movilidad rápida', 120, 'Círculos de muñecas, hombros y caderas. Termina con 5 sentadillas lentas.'],
            ['Oso', 150, 'En cuatro apoyos, rodillas a dos dedos del suelo. Aguanta 20 s y después camina despacio adelante y atrás. Espalda plana.'],
            ['Cangrejo', 150, 'Sentado, manos atrás con los dedos hacia afuera y la cadera arriba. Camina adelante y atrás; hacia el final, aguanta con la cadera bien alta.'],
            ['De cuclillas a pinza', 150, 'En cocorinha profunda, toma la punta de los pies y estira las piernas sin soltar. Vuelve a bajar. 8 lentas.'],
            ['De oso a cangrejo', 180, 'Desde oso, levanta una mano y gira la cadera hasta quedar en cangrejo. Vuelve y gira al otro lado. Recuerda a la negativa y al rolê: suave y continuo.'],
            ['Cuclillas y respiración', 90, 'Quédate en cocorinha, con los talones en el suelo si puedes, y respira lento. Más fácil: talones sobre un libro.'],
        ]],
        ['Estiramiento de cuerpo entero', 'Estiramientos sostenidos de todo el cuerpo: 30 s cada uno, sin rebotes, hasta sentir tensión pero no dolor.', [
            ['Calentamiento', 120, 'Trote suave en el puesto y balanceos de brazos. Estirar en caliente rinde más.'],
            ['Pecho en la pared', 120, 'Antebrazo en la pared a la altura del hombro y gira el cuerpo hacia el otro lado. 30 s por lado, 2 veces.'],
            ['Dorsales y costados', 120, 'Manos en una mesa, camina hacia atrás y deja bajar el pecho. Después, de pie, inclínate a cada lado con el brazo por encima de la cabeza.'],
            ['Isquiotibiales', 120, 'Talón sobre una silla baja, pierna recta y espalda larga. Inclínate desde la cadera. 30 s por pierna, 2 veces.'],
            ['Flexor de cadera', 120, 'Arrodillado en zancada, aprieta el glúteo de la pierna de atrás y lleva la cadera adelante. 30 s por lado, 2 veces.'],
            ['Cuádriceps', 120, 'Acostado de lado, toma el empeine de la pierna de arriba y lleva el talón al glúteo. Rodillas juntas. 30 s por lado, 2 veces.'],
            ['Esfinge y niño', 120, 'Boca abajo apoyado en los antebrazos, pecho arriba, 30 s. Después postura del niño 30 s. Repite.'],
            ['Respiración', 60, 'Acostado boca arriba, una mano en la barriga: inhala en 4 tiempos y exhala en 6.'],
        ]],
        ['Control y equilibrio', 'Movilidad con un pie en el suelo o en posiciones bajas: para moverte amplio sin perder el centro.', [
            ['Respiración', 60, 'De pie, ojos al frente. Respira lento y siente el peso repartido en los dos pies.'],
            ['Bisagra en un pie', 180, 'En un pie, inclina el tronco adelante mientras la otra pierna sube atrás, recta. Quédate 2 s abajo y vuelve. 6 por lado. Más fácil: una mano en la pared.'],
            ['Círculos de cadera en un pie', 150, 'Sin apoyarte: sube la rodilla, ábrela, llévala atrás y vuelve. 3 por sentido y por pierna. Si pierdes el equilibrio, apoya la punta del pie y sigue.'],
            ['Cocorinha con giro', 150, 'En cuclillas profundas, una mano en el suelo y el otro brazo hacia el techo girando el pecho. Alterna lado a lado, 8 por lado.'],
            ['Mesa invertida', 150, 'Sentado, manos atrás y pies apoyados: sube la cadera hasta formar una mesa. 3 s arriba y baja. 8 veces. Abre hombros y pecho.'],
            ['Rodar sobre la espalda', 120, 'Sentado, abraza las rodillas y rueda hacia atrás y adelante por la columna. Masajea la espalda y prepara para el rolamento.'],
            ['Cierre', 60, 'De pie, cierra los ojos 30 s y siente el equilibrio. Respira.'],
        ]],
    ]],

    ['movilidad-superior', 'Movilidad del tren superior', 'Muñecas, hombros y espalda alta: prepara todo lo que se apoya en las manos (aú, bananeira, queda de rins).', [
        ['Muñecas a prueba de aú', 'Las muñecas cargan todo el peso en los apoyos: se preparan de a poco y todos los días.', [
            ['Círculos de muñecas', 90, 'Dedos entrelazados, círculos lentos en los dos sentidos. Después abre y cierra los puños con fuerza 10 veces.'],
            ['Balanceos sobre las palmas', 150, 'En cuatro apoyos, dedos hacia adelante. Lleva el peso adelante, atrás y a los lados, lento y sin dolor.'],
            ['Dedos hacia las rodillas', 120, 'Gira las manos con los dedos hacia ti, palmas en el suelo, y siéntate hacia atrás suave. 20 s, 3 veces.'],
            ['Dorso de la mano', 90, 'Apoya el dorso de las manos con muy poco peso. 15 s, 3 veces. Si molesta, hazlo de pie contra una mesa.'],
            ['Despegar las palmas', 120, 'En cuatro apoyos, levanta las palmas dejando apoyados solo los dedos y vuelve a bajar. 3 series de 10 lentas.'],
            ['Pliegues del codo', 120, 'En cuatro apoyos con brazos rectos, gira los pliegues de los codos hacia adelante y hacia atrás. 3 series de 10.'],
            ['Plancha alta', 90, 'Manos bajo los hombros, cuerpo recto, empuja el suelo. 3 veces 20 s, con descansos.'],
            ['Sacudir y respirar', 60, 'Sacude las manos y estira los antebrazos: brazo al frente, palma arriba y después abajo.'],
        ]],
        ['Hombros libres', 'Rango completo en los hombros para levantar los brazos sin compensar con la espalda.', [
            ['Círculos de brazos', 90, 'Círculos amplios hacia adelante y hacia atrás, primero lentos y después más rápidos.'],
            ['Deslizamientos en la pared', 150, 'Espalda y antebrazos contra la pared, codos a 90°. Sube los brazos sin despegarlos y baja. 3 series de 8.'],
            ['Rotaciones controladas de hombro', 150, 'Brazo estirado, dibuja el círculo más grande y lento que puedas sin girar el tronco. 3 por sentido y por brazo.'],
            ['Pasar la toalla', 150, 'Toalla tensa con las manos bien separadas: llévala por encima de la cabeza hacia atrás y vuelve. 10 lentas. Si cuesta, separa más las manos.'],
            ['Pecho en el marco de una puerta', 120, 'Antebrazos en el marco, codos a la altura de los hombros. Da un paso adelante. 30 s, 3 veces.'],
            ['Hilo en la aguja', 150, 'En cuatro apoyos, pasa un brazo por debajo del otro hasta apoyar el hombro en el suelo. 20 s y después ábrelo hacia el techo. 3 por lado.'],
            ['Respiración', 60, 'De pie, brazos relajados: sube los hombros al inhalar y suéltalos al exhalar.'],
        ]],
        ['Espalda alta y pecho', 'Extensión de la espalda alta: la que se necesita en la ponte, la bananeira y una ginga erguida.', [
            ['Gato y vaca', 120, 'En cuatro apoyos, alterna redondear y arquear con la respiración. Unas 10 lentas.'],
            ['Rotación de la espalda alta', 150, 'En cuatro apoyos, mano detrás de la cabeza: abre el codo hacia el techo y vuelve. 8 por lado.'],
            ['Esfinge y cobra', 120, 'Boca abajo, apóyate en los antebrazos 20 s; después estira los brazos lo que puedas sin dolor, 10 s. 3 veces.'],
            ['Extensión con silla', 150, 'Arrodillado frente a una silla, codos apoyados y manos juntas detrás de la cabeza. Deja bajar el pecho. 30 s, 3 veces.'],
            ['Libro abierto', 150, 'Acostado de lado con las rodillas dobladas, abre el brazo de arriba al otro lado y quédate 2 s. 8 por lado.'],
            ['Medio puente', 120, 'Boca arriba, sube la cadera (puente). Si no hay dolor, pon las manos junto a las orejas y empuja un poco. 5 veces 10 s. Más fácil: solo el puente de cadera.'],
            ['Postura del niño', 90, 'Brazos largos adelante y glúteos a los talones. Respira hacia la espalda.'],
        ]],
        ['Manos al suelo', 'Movilidad de muñecas, escápulas y hombros pensando en la bananeira y el aú.', [
            ['Muñecas', 150, 'Círculos, balanceos en cuatro apoyos y dedos hacia las rodillas: un poco de cada uno.'],
            ['Escápulas en cuatro apoyos', 150, 'Con brazos rectos, deja que el pecho baje entre los hombros y después empuja el suelo lejos. 3 series de 10 lentas.'],
            ['Perro boca abajo', 150, 'Cadera arriba y manos empujando el suelo. Pedalea doblando una rodilla y la otra. 3 veces 30 s.'],
            ['Dorsales en la pared', 120, 'Manos en la pared por encima de la cabeza, camina hacia atrás y deja bajar el pecho. 30 s, 3 veces.'],
            ['Cangrejo con apertura', 150, 'Desde cangrejo, lleva un brazo por encima girando hasta mirar al suelo y vuelve. 5 por lado.'],
            ['Antebrazos', 120, 'Brazo al frente, palma arriba, estira los dedos hacia ti con la otra mano 30 s. Repite con la palma abajo. Los dos brazos.'],
            ['Sacudir y respirar', 60, 'Sacude las manos y suelta los hombros.'],
        ]],
        ['Cuello y hombros sueltos', 'Sesión suave de descarga: para soltar tensión después de días de mucho apoyo de manos.', [
            ['Respiración abdominal', 90, 'Acostado, una mano en el pecho y otra en la barriga. Que suba la barriga al inhalar.'],
            ['Cuello', 120, 'Sentado: inclina la oreja al hombro, gira mirando atrás y lleva el mentón al pecho. 20 s cada posición, a los dos lados.'],
            ['Hombros', 90, 'Sube los hombros, llévalos atrás y bájalos. 10 círculos lentos hacia cada lado.'],
            ['Trapecio', 120, 'Mano detrás de la espalda, inclina la cabeza hacia el otro lado y ayúdate suave con la otra mano. 30 s por lado, 2 veces.'],
            ['Hilo en la aguja', 150, 'En cuatro apoyos, brazo por debajo del otro, hombro al suelo. 30 s por lado, 2 veces.'],
            ['Estrella boca abajo', 150, 'Boca abajo, un brazo estirado al costado. Gira el cuerpo hacia el otro lado y apoya el pie atrás. 30 s por lado, 2 veces.'],
            ['Giro de columna acostado', 120, 'Boca arriba, rodillas dobladas: déjalas caer a un lado y mira al otro. 30 s por lado, 2 veces.'],
            ['Respiración', 60, 'Exhala más largo de lo que inhalas.'],
        ]],
    ]],

    ['movilidad-inferior', 'Movilidad del tren inferior', 'Caderas, piernas y tobillos: más amplitud para las patadas y para quedarse cómodo abajo, en la cocorinha.', [
        ['Caderas en 90/90', 'Rotación de cadera hacia adentro y hacia afuera, la que más se usa en la ginga y los giros.', [
            ['Círculos de cadera de pie', 120, 'Con una mano en la pared, círculos grandes con la rodilla. 5 por sentido y por pierna.'],
            ['Cambios 90/90', 180, 'Sentado en 90/90, pasa las rodillas de un lado al otro, lento. Más fácil: manos atrás. Más difícil: sin manos y con el pecho alto.'],
            ['90/90 inclinado', 150, 'En 90/90, inclínate adelante sobre la pierna de adelante con la espalda larga. 30 s por lado, 2 veces.'],
            ['Mariposa', 120, 'Sentado, plantas de los pies juntas, espalda larga. Deja bajar las rodillas. 30 s, 3 veces.'],
            ['Paloma', 180, 'Pierna de adelante doblada en el suelo y la de atrás estirada. Inclínate adelante. 45 s por lado, 2 veces. Más fácil: boca arriba con el tobillo sobre la rodilla contraria.'],
            ['Cocorinha', 120, 'En cuclillas profundas, codos abriendo las rodillas. 30 s, 3 veces.'],
            ['Respiración', 60, 'Acostado con las piernas en mariposa, respira lento.'],
        ]],
        ['Piernas para las patadas', 'Isquiotibiales y aductores: la parte de atrás y de adentro de las piernas, que limitan la altura de las patadas.', [
            ['Balanceos de pierna', 150, 'Con una mano en la pared, balancea la pierna adelante y atrás 10 veces y después de lado a lado 10 veces. Cada vez un poco más alto.'],
            ['Pinza sentado', 150, 'Piernas estiradas, espalda larga, inclínate desde la cadera. 30 s, 3 veces, sin rebotes.'],
            ['Rana', 150, 'En cuatro apoyos, abre las rodillas bien separadas, tobillos alineados con las rodillas. Lleva la cadera atrás despacio. 30 s, 3 veces.'],
            ['Apertura sentado', 180, 'Piernas abiertas lo que puedas: inclínate al centro y después a cada pierna. 30 s cada posición.'],
            ['Cosaco', 150, 'Piernas muy abiertas: baja hacia una pierna doblada con la otra estirada y pasa al otro lado. 6 por lado, lento.'],
            ['Isquiotibiales acostado', 120, 'Boca arriba, toalla en el pie y pierna recta hacia el techo. 30 s por pierna, 2 veces.'],
            ['Respiración', 60, 'Acostado, rodillas dobladas, respira lento.'],
        ]],
        ['Tobillos y pies', 'El tobillo es de lo que más se lesiona en capoeira: movilidad y control para que aguante.', [
            ['Círculos de tobillos y dedos', 90, 'Sentado, círculos lentos con cada tobillo y después abre y cierra los dedos de los pies.'],
            ['Rodilla a la pared', 150, 'Pie a unos dedos de la pared: lleva la rodilla a tocarla sin levantar el talón. 10 por pierna, 2 series. Si toca fácil, aleja un poco el pie.'],
            ['Gemelos en la pared', 120, 'Manos en la pared, una pierna atrás con el talón en el suelo. 30 s con la rodilla recta y 30 s doblada, por pierna.'],
            ['Sentado sobre los talones', 120, 'Arrodillado, siéntate sobre los talones con los empeines en el suelo. 30 s, 3 veces. Más fácil: un cojín bajo los glúteos.'],
            ['Caminar en puntas y talones', 150, 'Camina 20 s en puntas, 20 s en talones y 20 s por los bordes de afuera de los pies. 2 vueltas.'],
            ['Cocorinha con balanceo', 150, 'En cuclillas profundas, pasa el peso de un pie al otro y adelante y atrás, sin levantar los talones si puedes.'],
            ['Sacudir y respirar', 60, 'Sacude las piernas y respira.'],
        ]],
        ['Cadera adelante', 'Flexores de cadera y cuádriceps: se acortan sentados todo el día y frenan la ginga y la ponte.', [
            ['Rodillas arriba', 120, 'Marcha en el puesto subiendo bien las rodillas y después talones a los glúteos.'],
            ['Zancada baja', 180, 'Rodilla de atrás en el suelo, aprieta ese glúteo y lleva la cadera adelante. 45 s por lado, 2 veces.'],
            ['Cuádriceps contra la pared', 150, 'Rodilla de atrás en el suelo junto a la pared y empeine apoyado en ella. 30 s por lado, 2 veces. Más fácil: acostado de lado tomando el empeine.'],
            ['Zancada con giro', 150, 'Zancada larga, mano en el suelo y el otro brazo hacia el techo. 5 por lado.'],
            ['Sentadilla profunda', 150, 'Baja a cocorinha y empuja las rodillas hacia afuera con los codos. 30 s, 3 veces.'],
            ['Puente de cadera', 90, 'Boca arriba, sube la cadera apretando los glúteos y baja lento. 12 veces. Activa lo que acabas de estirar.'],
            ['Respiración', 60, 'Acostado, piernas sueltas.'],
        ]],
        ['Camino a la abertura', 'Hacia los splits, de frente y de lado, de a poco y sin forzar.', [
            ['Calentamiento', 120, 'Sentadillas suaves y balanceos de pierna en todas las direcciones.'],
            ['Media separación', 150, 'Rodilla de atrás en el suelo, pierna de adelante estirada con el talón apoyado. Inclínate adelante con la espalda larga. 30 s por lado, 2 veces.'],
            ['Separación frontal asistida', 180, 'Desde zancada, desliza la pierna de adelante y baja lo que puedas con las manos en el suelo o sobre libros. 30 s por lado, 3 veces.'],
            ['Separación lateral asistida', 180, 'De pie, abre las piernas y baja con las manos en el suelo. Ve abriendo de a poco. 30 s, 3 veces.'],
            ['Levantar la pierna recta', 120, 'Sentado con las piernas estiradas, manos a los lados: levanta una pierna recta unos centímetros y aguanta 3 s. 8 por pierna. Flexibilidad que se puede usar.'],
            ['Mariposa', 90, 'Plantas juntas, respira y deja caer las rodillas.'],
            ['Respiración', 60, 'Acostado, piernas sueltas.'],
        ]],
    ]],

    // ──────────────────────────── Fortalecimiento ────────────────────────────
    ['fuerza-core', 'Fortalecimiento del core', 'Abdomen, espalda y costados firmes: la base del aú, la queda de rins y las esquivas. Si algo duele de forma aguda, para.', [
        ['Los tres de McGill', 'Tres ejercicios que fortalecen el core cuidando la espalda baja: aguantes cortos de 10 s.', [
            ['Activación', 120, 'Gato y vaca 6 veces y respiración abdominal. Después aprieta suave el abdomen como si fueran a empujarte.'],
            ['Abdominal corto', 180, 'Boca arriba, una rodilla doblada y las manos bajo la espalda baja. Levanta un poco la cabeza y los hombros, en bloque, 10 s. Haz 6, después 4 y después 2; cambia de pierna a la mitad.'],
            ['Plancha lateral', 240, 'Sobre el antebrazo y las rodillas (más difícil: los pies), cuerpo recto. 10 s arriba: 6, 4 y 2 por lado, con descansos cortos.'],
            ['Perro de caza', 240, 'En cuatro apoyos, estira el brazo y la pierna contraria y aguanta 10 s. 6, 4 y 2 por lado. Más difícil: dibuja un cuadrado con la mano y el pie.'],
            ['Estiramiento', 90, 'Postura del niño y respiración.'],
        ]],
        ['Hueco y arco', 'El core de los gimnastas: la posición hueca y el arco son la base de la bananeira y de los apoyos invertidos.', [
            ['Activación', 120, 'Gato y vaca y 10 respiraciones apretando el abdomen al exhalar.'],
            ['Bicho muerto', 180, 'Boca arriba, brazos al techo y rodillas a 90°. Estira un brazo y la pierna contraria sin despegar la espalda baja. 3 series de 8 por lado.'],
            ['Posición hueca', 180, 'Espalda baja pegada al suelo, hombros y piernas despegados. 5 veces 20 s. Más fácil: rodillas dobladas y brazos a los lados. Más difícil: brazos estirados detrás de la cabeza.'],
            ['Arco', 150, 'Boca abajo, levanta brazos, pecho y piernas, mirando al suelo. 3 veces 20 s.'],
            ['Balanceo hueco', 120, 'En posición hueca, balancéate adelante y atrás sin perder la forma. 3 series de 10. Más fácil: solo aguanta la posición.'],
            ['Girar de hueco a arco', 120, 'Desde hueco, gira de lado hasta quedar en arco sin apoyar manos ni pies, y vuelve. 5 vueltas por lado.'],
            ['Estiramiento', 90, 'Esfinge 30 s y postura del niño 30 s.'],
        ]],
        ['Planchas', 'Planchas de frente y de lado, y aguantar sin que el cuerpo gire.', [
            ['Activación', 120, 'Gato y vaca y 10 círculos de cadera de pie.'],
            ['Plancha frontal', 180, 'Sobre los antebrazos, cuerpo recto y glúteos apretados. 3 veces 30 s, con 30 s de descanso. Más fácil: sobre las rodillas.'],
            ['Toques de hombro', 150, 'En plancha alta con los pies separados, toca el hombro contrario sin mover la cadera. Lento, 3 series de 10.'],
            ['Plancha lateral con elevaciones', 180, 'En plancha lateral, baja la cadera casi al suelo y súbela. 2 series de 10 por lado.'],
            ['Plancha arriba y abajo', 120, 'De plancha sobre antebrazos a plancha sobre las manos, un brazo y después el otro. 2 series de 8, cambiando de brazo inicial.'],
            ['Oso con elevaciones', 150, 'En oso (rodillas despegadas), levanta una mano o un pie sin mover la cadera. Alterna. 3 series de 30 s.'],
            ['Estiramiento', 90, 'Cobra suave y postura del niño.'],
        ]],
        ['Core para el aú y las esquivas', 'Costados, aductores y giro: el core que se usa de lado y rotando.', [
            ['Activación', 120, 'Inclinaciones laterales, giros de tronco y 10 sentadillas.'],
            ['Plancha de Copenhague corta', 180, 'De lado, la rodilla de arriba apoyada en una silla o sofá y la pierna de abajo suelta. Sube la cadera. 3 veces 15 s por lado. Fortalece la ingle, que se resiente con las patadas.'],
            ['Giros sentado', 150, 'Sentado, inclinado hacia atrás con los pies en el suelo, gira el tronco de lado a lado, lento. 3 series de 12. Más difícil: pies despegados.'],
            ['Elevación de piernas', 150, 'Boca arriba, manos bajo la espalda baja, baja las piernas lento sin despegar la espalda. 3 series de 8. Más fácil: rodillas dobladas.'],
            ['Hilo en plancha lateral', 150, 'En plancha lateral, pasa el brazo de arriba por debajo del cuerpo y vuelve a abrir. 2 series de 8 por lado.'],
            ['Estiramiento', 90, 'Giro de columna acostado y mariposa.'],
        ]],
        ['Circuito de core', 'Dos rondas de seis ejercicios: 40 s de trabajo y 20 s para pasar al siguiente.', [
            ['Activación', 120, 'Gato y vaca, círculos de cadera y 10 respiraciones con el abdomen firme.'],
            ['Plancha frontal', 60, '40 s de plancha sobre antebrazos y 20 s de descanso.'],
            ['Bicho muerto', 60, '40 s alternando lados, la espalda baja pegada al suelo.'],
            ['Plancha lateral derecha', 60, '40 s sobre el antebrazo derecho. Más fácil: rodillas en el suelo.'],
            ['Plancha lateral izquierda', 60, '40 s sobre el antebrazo izquierdo.'],
            ['Escaladores lentos', 60, '40 s en plancha alta llevando una rodilla al pecho y después la otra, sin saltar.'],
            ['Arco', 60, '40 s boca abajo con brazos y piernas arriba (puedes bajar a descansar y volver).'],
            ['Plancha frontal', 60, 'Segunda ronda: 40 s.'],
            ['Bicho muerto', 60, '40 s alternando lados.'],
            ['Plancha lateral derecha', 60, '40 s.'],
            ['Plancha lateral izquierda', 60, '40 s.'],
            ['Escaladores lentos', 60, '40 s.'],
            ['Posición hueca', 60, 'Para cerrar: 40 s en hueco (puedes cortar en dos de 20 s).'],
            ['Estiramiento y respiración', 120, 'Postura del niño, esfinge y respiración lenta.'],
        ]],
    ]],

    ['fuerza-superior', 'Fortalecimiento del tren superior', 'Brazos, hombros y espalda: para sostenerte en las manos con fuerza y sin lesiones. Si algo duele de forma aguda, para.', [
        ['Flexiones por niveles', 'Flexiones de pecho a tu nivel, con escápulas y hombros activos.', [
            ['Calentamiento', 150, 'Círculos de muñecas y hombros. Después 10 flexiones de escápulas: en plancha alta, junta y separa los omóplatos sin doblar los codos.'],
            ['Flexiones', 300, '4 series de las que puedas con buena forma, dejando 2 en reserva; 60 s de descanso entre series. Más fácil: manos en una mesa o en la pared. Más difícil: pies sobre una silla.'],
            ['Flexión con empuje extra', 150, 'En plancha alta, empuja el suelo lejos al final para separar los omóplatos. 3 series de 10.'],
            ['Plancha alta', 120, 'Manos bajo los hombros, cuerpo recto. 3 veces 20 s.'],
            ['Y, T y W boca abajo', 180, 'Boca abajo, pulgares hacia el techo: sube los brazos en Y 5 veces, en T 5 y en W 5. 3 vueltas. Eleva con la espalda alta, no con el cuello.'],
            ['Estiramiento', 90, 'Pecho en la pared y antebrazos, 30 s cada uno.'],
        ]],
        ['Hombros para la bananeira', 'Empuje por encima de la cabeza: la fuerza que sostiene la bananeira.', [
            ['Calentamiento', 150, 'Muñecas, círculos de brazos y 10 flexiones de escápulas.'],
            ['Flexión en pica', 240, 'Cadera arriba en V invertida: dobla los codos y lleva la cabeza hacia el suelo, delante de las manos. 4 series de 5 a 8. Más fácil: aguanta la pica 20 s. Más difícil: pies sobre una silla.'],
            ['Caminar por la pared', 180, 'De espaldas a la pared, en plancha alta: sube los pies por la pared mientras acercas las manos, solo lo que puedas controlar. Aguanta 10 a 20 s y baja. 3 veces. Más fácil: solo los pies sobre una silla.'],
            ['Y en el suelo', 150, 'Boca abajo, brazos en Y con los pulgares arriba: súbelos y aguanta 3 s. 3 series de 8.'],
            ['Fondos en silla', 180, 'Silla firme contra la pared, manos en el borde: baja doblando los codos y sube. 3 series de 8 a 12. Más fácil: rodillas dobladas. Si el hombro molesta, cámbialo por flexiones con las manos juntas en la pared.'],
            ['Estiramiento', 90, 'Dorsales en la pared y pecho en el marco de una puerta.'],
        ]],
        ['Espalda fuerte sin barra', 'Ejercicios de tirar con lo que hay en casa: equilibran todo el empuje de la capoeira.', [
            ['Calentamiento', 120, 'Círculos de hombros, abrazos amplios y deslizamientos en la pared.'],
            ['Remo bajo una mesa', 240, 'Acostado bajo una mesa firme (comprueba antes que aguante tu peso), toma el borde y tira del pecho hacia ella con el cuerpo recto. 4 series de 6 a 10. Más fácil: rodillas dobladas. Sin mesa segura: remo con una toalla atada a una baranda firme.'],
            ['Jalón boca abajo', 150, 'Boca abajo, brazos en Y: tira de los codos hacia las costillas apretando los omóplatos y vuelve a estirar. 3 series de 10.'],
            ['Deslizamientos en la pared', 120, 'Espalda y antebrazos contra la pared: sube y baja sin despegarlos. 2 series de 10.'],
            ['I, Y y T boca abajo', 150, 'Brazos junto al cuerpo (I), en Y y en T, 5 de cada uno con 2 s arriba. 2 vueltas.'],
            ['Estiramiento', 90, 'Hilo en la aguja y postura del niño.'],
        ]],
        ['Fuerza en las manos', 'Apoyos de capoeira: caminar, girar y equilibrarse sobre las manos.', [
            ['Muñecas', 150, 'Círculos, balanceos en cuatro apoyos y despegar las palmas.'],
            ['Plancha alta con balanceo', 150, 'En plancha alta, lleva los hombros por delante de las manos y vuelve. 3 series de 10, lento.'],
            ['Caminar en oso', 180, 'Rodillas despegadas, camina adelante y atrás. 3 veces 30 s con 30 s de descanso.'],
            ['Caminar en cangrejo', 150, 'Cadera alta, camina adelante y atrás. 3 veces 30 s.'],
            ['Flexión con giro', 180, 'Haz una flexión y al subir gira a plancha lateral con el brazo al techo. Alterna lados. 3 series de 6. Más fácil: flexión con las rodillas apoyadas.'],
            ['Preparación del equilibrio de manos', 150, 'En cuclillas, manos en el suelo y rodillas apoyadas en los codos. Inclínate adelante hasta despegar los pies. 5 veces de 5 a 10 s. Más fácil: un pie y después el otro.'],
            ['Estiramiento', 90, 'Antebrazos y muñecas, y sacudir.'],
        ]],
        ['Circuito de empuje y tirón', 'Dos rondas de seis ejercicios: 40 s de trabajo y 20 s para pasar al siguiente.', [
            ['Calentamiento', 120, 'Muñecas, hombros y 10 flexiones de escápulas.'],
            ['Flexiones', 60, '40 s de flexiones a tu nivel (rodillas, mesa o normales).'],
            ['Jalón boca abajo', 60, '40 s tirando de los codos hacia las costillas.'],
            ['Flexión en pica', 60, '40 s de flexiones en pica (o aguantar la pica).'],
            ['Toques de hombro', 60, '40 s en plancha alta, sin mover la cadera.'],
            ['Fondos en silla', 60, '40 s, con las rodillas dobladas si hace falta.'],
            ['Oso', 60, '40 s aguantando en oso o caminando.'],
            ['Flexiones', 60, 'Segunda ronda: 40 s.'],
            ['Jalón boca abajo', 60, '40 s.'],
            ['Flexión en pica', 60, '40 s.'],
            ['Toques de hombro', 60, '40 s.'],
            ['Fondos en silla', 60, '40 s.'],
            ['Oso', 60, '40 s.'],
            ['Estiramiento', 120, 'Pecho, dorsales, antebrazos y respiración.'],
        ]],
    ]],

    ['fuerza-inferior', 'Fortalecimiento del tren inferior', 'Piernas, glúteos y tobillos fuertes: aguante en la ginga, estabilidad en las patadas y rodillas y tobillos protegidos. Si algo duele de forma aguda, para.', [
        ['Sentadillas y zancadas', 'Lo básico de las piernas, despacio y con buena forma.', [
            ['Calentamiento', 150, 'Trote suave, 10 sentadillas sin peso y balanceos de pierna.'],
            ['Sentadilla', 240, '4 series de 12 a 15, bajando en 3 s. Rodillas en la dirección de los pies. Más fácil: siéntate y levántate de una silla. Más difícil: 3 s de pausa abajo.'],
            ['Zancada atrás', 240, 'Paso largo atrás, baja la rodilla casi al suelo y vuelve. 3 series de 8 a 10 por pierna.'],
            ['Puente a una pierna', 180, 'Boca arriba, un pie apoyado y la otra pierna arriba: sube la cadera apretando el glúteo. 3 series de 10 por pierna. Más fácil: con los dos pies.'],
            ['Elevación de talones', 120, 'En el borde de un escalón, sube en puntas y baja lento. 3 series de 15.'],
            ['Estiramiento', 90, 'Cuádriceps, isquiotibiales y gemelos.'],
        ]],
        ['Una pierna', 'Fuerza y equilibrio en un pie: así se gira, se patea y se esquiva. Ayuda a prevenir esguinces de tobillo.', [
            ['Calentamiento', 120, 'Trote suave, círculos de tobillos y 10 sentadillas.'],
            ['Equilibrio en un pie', 150, '30 s en cada pie, rodilla apenas doblada. Después, en un pie, mueve la otra pierna adelante, al lado y atrás. Más difícil: ojos cerrados.'],
            ['Sentadilla búlgara', 240, 'El empeine de atrás sobre una silla, baja con la pierna de adelante. 3 series de 8 por pierna. Más fácil: zancada sin silla.'],
            ['Peso muerto a una pierna', 180, 'En un pie, inclínate adelante con la espalda recta mientras la otra pierna sube atrás, y vuelve. 3 series de 8 por pierna.'],
            ['Talones a una pierna', 150, 'En un pie, sube en puntas y baja lento. 3 series de 10 a 12 por pierna. Con una mano en la pared.'],
            ['Estiramiento', 90, 'Gemelos, cuádriceps y cadera.'],
        ]],
        ['Glúteos e isquiotibiales', 'La parte de atrás de las piernas: protege las rodillas y da potencia a la ginga.', [
            ['Calentamiento', 120, 'Balanceos de pierna, 10 puentes de cadera lentos y 10 sentadillas.'],
            ['Puente de cadera', 150, '3 series de 15 con 2 s arriba, apretando los glúteos.'],
            ['Nórdico asistido', 240, 'De rodillas sobre un cojín, con los talones sujetos bajo un sofá o por alguien. Baja el cuerpo hacia adelante lo más lento posible y frena con las manos. 3 series de 4 a 6. Más fácil: puente con los talones lejos de la cadera.'],
            ['Marcha en puente', 150, 'En puente, levanta un pie y después el otro sin que la cadera baje. 3 series de 10.'],
            ['Sentadilla en la pared', 150, 'Espalda contra la pared y rodillas a 90°. 3 veces 30 a 45 s. Más fácil: no bajes tanto.'],
            ['Patada atrás boca abajo', 120, 'Boca abajo, sube una pierna recta apretando el glúteo y baja. 2 series de 12 por pierna.'],
            ['Estiramiento', 90, 'Isquiotibiales, glúteos y flexores de cadera.'],
        ]],
        ['Patadas fuertes', 'Fuerza para levantar y controlar la pierna: la meia lua, la armada y la bênção.', [
            ['Calentamiento', 150, 'Balanceos de pierna adelante, atrás y de lado, cada vez más altos.'],
            ['Elevación lateral de pie', 180, 'Con una mano en la pared, sube la pierna recta al costado y baja lento. 3 series de 10 por pierna. Más difícil: 3 s arriba.'],
            ['Patada lenta', 180, 'En un pie, sube la rodilla, estira la pierna adelante bien despacio y vuelve sin apoyar. 3 series de 6 por pierna.'],
            ['Cosaco', 180, 'Piernas abiertas, baja de lado a una pierna doblada con la otra estirada. 3 series de 6 por lado. Más fácil: no bajes tanto o apóyate en algo.'],
            ['Aductores de lado', 150, 'Acostado de lado, pie de la pierna de arriba apoyado adelante: sube la pierna de abajo recta. 3 series de 12 por lado.'],
            ['Elevación de talones', 120, '3 series de 15, lento y en un escalón si tienes.'],
            ['Estiramiento', 90, 'Aductores, isquiotibiales y cadera.'],
        ]],
        ['Circuito de piernas', 'Dos rondas de seis ejercicios: 40 s de trabajo y 20 s para pasar al siguiente. Con un poco de salto, como la ginga.', [
            ['Calentamiento', 150, 'Trote suave, sentadillas, zancadas y balanceos de pierna.'],
            ['Sentadilla con salto', 60, '40 s. Cae suave, con las rodillas en la dirección de los pies. Más fácil: sentadilla sin salto.'],
            ['Zancadas alternas', 60, '40 s, una pierna y después la otra.'],
            ['Puente de cadera', 60, '40 s subiendo y bajando, con 1 s arriba.'],
            ['Saltos de patinador', 60, '40 s saltando de un pie al otro hacia los costados, aterrizando suave. Más fácil: paso lateral sin salto.'],
            ['Sentadilla en la pared', 60, '40 s con la espalda contra la pared.'],
            ['Elevación de talones', 60, '40 s subiendo y bajando.'],
            ['Sentadilla con salto', 60, 'Segunda ronda: 40 s.'],
            ['Zancadas alternas', 60, '40 s.'],
            ['Puente de cadera', 60, '40 s.'],
            ['Saltos de patinador', 60, '40 s.'],
            ['Sentadilla en la pared', 60, '40 s.'],
            ['Elevación de talones', 60, '40 s.'],
            ['Estiramiento', 120, 'Cuádriceps, isquiotibiales, gemelos y respiración.'],
        ]],
    ]],
];
