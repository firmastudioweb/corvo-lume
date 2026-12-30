/* Web de EJEMPLO de Firma Studio. "Corvo & Lume" es un negocio inventado: nombre,
   dirección, teléfono, horario, precios y opiniones son de muestra.
   Las marcas de los productos son de sus dueños; no hay relación con ellas. */
window.DATOS = {
  borrador: true,   // enseña los avisos de demostración y el panel de citas
  ejemplo: true,    // no llama, no escribe ni abre mapas: solo avisa de que es un ejemplo

  nombre: "Corvo & Lume",
  frase: "Entra con prisa. Sal con estilo.",
  ciudad: "Villa Lume",
  direccion: "Calle del Cuervo, 12, Villa Lume",
  telefono: "+34 000 000 000",
  whatsapp: "34000000000",
  correo: "hola@corvoylume.example",
  mapaEnlace: "",
  tiktok: "https://example.com/tiktok",
  instagram: "https://example.com/instagram",

  horario: [
    { dia: "Lunes", horas: "Cerrado" },
    { dia: "Martes", horas: "9:30 a 13:30 y 16:00 a 20:00" },
    { dia: "Miércoles", horas: "9:30 a 13:30 y 16:00 a 20:00" },
    { dia: "Jueves", horas: "9:30 a 13:30 y 16:00 a 20:00" },
    { dia: "Viernes", horas: "9:30 a 13:30 y 16:00 a 20:30" },
    { dia: "Sábado", horas: "9:00 a 14:00" },
    { dia: "Domingo", horas: "Cerrado" }
  ],

  peluqueria: {
    quien: "Álex abrió Corvo & Lume para cortar sin prisas: tijera, navaja, toalla caliente y un café mientras esperas.",
    fotos: [
      { archivo: "", ambiente: "maquina", alt: "Máquina de cortar", pide: "" },
      { archivo: "", ambiente: "brocha", alt: "Brocha de afeitar", pide: "" },
      { archivo: "", ambiente: "productos", alt: "Productos", pide: "" }
    ]
  },

  servicios: [
    { nombre: "Corte", confirmado: true, detalle: "Lavado, corte y peinado", minutos: 30, precio: "16 €" },
    { nombre: "Barba y afeitado", confirmado: true, detalle: "Perfilado a navaja con toalla caliente", minutos: 30, precio: "13 €" },
    { nombre: "Corte y barba", confirmado: true, detalle: "El repaso completo", minutos: 60, precio: "26 €" }
  ],

  citas: { cadaMinutos: 30, diasVista: 60, festivos: ["2027-01-01", "2027-01-06"] },

  /* Productos. No se venden por la web. Textos resumidos de las webs de cada marca. */
  productos: [
    { nombre: "Hair & Body Cleansing Bar", es: "Champú sólido para cabello y cuerpo", marca: "STMNT Grooming Goods", tipo: "Lavado", tamano: "125 g",
      descripcion: "Pastilla para lavar pelo, cuerpo, cara y manos. Es hidratante y lleva carbón activado, que arrastra la suciedad con suavidad. Va bien para el gimnasio y para viajar.",
      detalles: ["Sin sulfatos (SLS) ni siliconas", "Fórmula vegana", "Huele a cítricos y lavanda, con haba tonka"], uso: "Haz espuma con las manos húmedas, aplícala y aclara bien.", duda: "", foto: "", muestra: "caja", forma: "caja", corto: "Cleansing Bar" },
    { nombre: "All-in-One Cleanser", es: "Champú todo en uno", marca: "STMNT Grooming Goods", tipo: "Lavado", tamano: "80, 300 y 750 ml",
      descripcion: "Champú de uso diario para lavarlo todo: pelo, barba, cuerpo, cara y manos. Con carbón activo y mentol.",
      detalles: ["Sin sulfatos (SLS) ni aceites de silicona", "Fórmula vegana", "Huele a cítricos y lavanda, con haba tonka"], uso: "Sobre el pelo y el cuerpo mojados. Haz espuma y aclara con agua tibia.", duda: "", foto: "", muestra: "limpiador", forma: "limpiador", corto: "All-in-One" },
    { nombre: "Fiber Pomade", es: "Pomada fibrosa", marca: "STMNT Grooming Goods", tipo: "Peinado", tamano: "30 y 100 ml",
      descripcion: "Pomada flexible con fibras elásticas, para separar el pelo y darle una textura que se puede volver a moldear.",
      detalles: ["Control fuerte", "Acabado semimate", "Se va fácil al lavar", "Fórmula vegana"], uso: "Una pequeña cantidad sobre el pelo seco. Se reactiva con agua.", duda: "", foto: "", muestra: "bote", forma: "bote", corto: "Fiber Pomade" },
    { nombre: "Silhouette Mousse Super Hold", es: "Espuma de fijación extra fuerte", marca: "Schwarzkopf Professional", tipo: "Peinado", tamano: "500 ml",
      descripcion: "Espuma de fijación muy fuerte que mantiene el brillo del pelo.",
      detalles: ["Control fuerte y duradero", "Mucho brillo"], uso: "", duda: "", foto: "", muestra: "espuma", forma: "espuma", corto: "Silhouette" },
    { nombre: "Espray Salino", es: "Textura de efecto playa", marca: "Corvo & Lume", tipo: "Peinado", tamano: "200 ml",
      descripcion: "El espray de la casa: da cuerpo y textura con acabado mate.",
      detalles: ["Fijación ligera", "Acabado mate"], uso: "Sobre el pelo húmedo; después, secador y dedos.", duda: "", foto: "", muestra: "espray", forma: "espray", corto: "Espray Salino" }
  ],

  resenas: {                        // opiniones INVENTADAS, de muestra
    enlaceGoogle: "",
    nota: "5,0", total: "",
    lista: [
      { nombre: "Marc V.", texto: "Salí con el corte que pedía y sin esperar. El café, de diez." },
      { nombre: "Laura P.", texto: "Llevo a mi hijo y sale encantado. Paciencia y muy buen trato." },
      { nombre: "Iván R.", texto: "El afeitado con toalla caliente merece la pena solo por el rato." },
      { nombre: "Sergio M.", texto: "Pedí hora desde el móvil en un minuto. El degradado, perfecto." },
      { nombre: "Nuria G.", texto: "Local cuidado y limpio, y te explican qué producto usar en casa." }
    ]
  },

  legal: { titular: "Corvo & Lume (negocio inventado)", nif: "00000000-X", domicilio: "Calle del Cuervo, 12, Villa Lume" }
};
