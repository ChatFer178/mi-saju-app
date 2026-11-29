export const elements = {
  wood: { id: 'madera', name: 'Madera', hanja: '木', ko: '목', text: 'Eres quien tiene tres esquejes en vasitos de agua junto a la ventana y ya les puso nombre, aunque todavía no tienen ni una raíz. Cuando el plan del finde se cae, eres tú quien escribe en el grupo: «¿Y si mejor vamos al parque con unas empanadas?»' },
  fire: { id: 'fuego', name: 'Fuego', hanja: '火', ko: '화', text: 'Eres quien ya está en la puerta con las llaves en la mano gritando «¡vámonos, que se hace tarde!», mientras los demás todavía buscan un zapato. Y cuando suena tu canción en la fiesta, eres tú quien arrastra a la pista hasta a esa persona que juró que no bailaba.' },
  earth: { id: 'tierra', name: 'Tierra', hanja: '土', ko: '토', text: 'Eres quien siempre lleva el táper extra «por si alguien no comió» y tiene en la mochila curitas, pañuelos y un cargador para quien se quede sin batería. Cuando alguien querido anda mal, no preguntas tanto: llegas con su comida favorita y te quedas en su sofá el tiempo que haga falta.' },
  metal: { id: 'metal', name: 'Metal', hanja: '金', ko: '금', text: 'Eres quien dobla la ropa por colores, ordena la lista del súper por pasillos y revisa dos veces que la estufa esté apagada antes de salir. Cuando alguien te pide tu opinión sincera sobre su plan, la dices clara y sin rodeos, y aunque a veces pica, después te lo agradecen.' },
  water: { id: 'agua', name: 'Agua', hanja: '水', ko: '수', text: 'Eres quien se queda en silencio en plena reunión y de pronto suelta la pregunta que nadie se atrevía a hacer. A las dos de la mañana sigues sin sueño y con los audífonos puestos, repasando una conversación de hace una semana, y por eso eres a quien le cuentan sus secretos.' },
} as const

export type ElementKey = keyof typeof elements
export const elementKeys = ['wood', 'fire', 'earth', 'metal', 'water'] as const satisfies readonly ElementKey[]

export function buildShareUrl(base: string, element: ElementKey): string {
  const url = new URL(base)
  url.search = ''
  url.hash = ''
  url.searchParams.set('amigo', elements[element].id)
  return url.href
}

export function decodeFriend(search: string): ElementKey | undefined {
  const values = new URLSearchParams(search).getAll('amigo')
  if (values.length !== 1) return undefined
  return elementKeys.find(key => elements[key].id === values[0])
}

const generating = {
  wood: ['fire', 'alimenta', 'Un plan pequeño se vuelve una noche inolvidable.'],
  fire: ['earth', 'nutre', 'De sus aventuras siempre queda algo que vale la pena guardar.'],
  earth: ['metal', 'da origen a', 'Hasta una idea enterrada encuentra cómo brillar.'],
  metal: ['water', 'recoge', 'Con un poco de estructura, las ideas fluyen.'],
  water: ['wood', 'nutre', 'Una buena charla y ya tienen otro plan echando raíces.'],
} as const

const controlling = {
  wood: ['earth', 'abre camino en', 'Unas raíces inquietas le dan aire a la rutina.'],
  earth: ['water', 'encauza', 'Con un borde firme, las ideas llegan más lejos.'],
  water: ['fire', 'apaga', 'Una pausa a tiempo salva el plan y deja ganas de repetirlo.'],
  fire: ['metal', 'templa', 'Un poco de calor ayuda a que el plan se doble sin romperse.'],
  metal: ['wood', 'poda', 'Un recorte a tiempo deja espacio para nuevas ramas.'],
} as const

export function compatibility(a: ElementKey, b: ElementKey) {
  if (a === b) return { kind: 'same', text: 'Mismo elemento: se entienden sin hablar.' } as const
  const source = generating[a][0] === b || controlling[a][0] === b ? a : b
  const target = source === a ? b : a
  if (generating[source][0] === target) {
    return { kind: 'generating', source, target, verb: generating[source][1], text: generating[source][2] } as const
  }
  return { kind: 'controlling', source, target, verb: controlling[source][1], text: controlling[source][2] } as const
}
