export interface Suspect {
  id: string;
  name: string;
  role: string;
  bio: string;
}

export const VICTIM = {
  name: "Julián Ferrer",
  bio: "Propietario del Gran Hotel Mirador, 61 años. Hallado muerto en su despacho del ático a las 23:38 de la noche del 14 de noviembre, durante la gala anual.",
};

export const SUSPECTS: readonly Suspect[] = [
  { id: "marina", name: "Marina Quiroga", role: "Esposa", bio: "Discutió con Julián esa noche por el testamento." },
  { id: "rodrigo", name: "Rodrigo Salas", role: "Gerente", bio: "Dirige el día a día del hotel. Acumulaba desacuerdos con Julián." },
  { id: "elena", name: "Elena Vidal", role: "Contable", bio: "Lleva las cuentas del hotel desde hace nueve años." },
  { id: "tomas", name: "Tomás Ibarra", role: "Jefe de seguridad", bio: "Controla las tarjetas de acceso de todo el edificio." },
  { id: "carla", name: "Carla Núñez", role: "Chef", bio: "Sirvió doscientos cubiertos esa noche." },
  { id: "dante", name: "Dante Roca", role: "Socio inversor", bio: "Tiene dinero invertido en el hotel y un carácter áspero." },
  { id: "lucia", name: "Lucía Paredes", role: "Recepcionista", bio: "Turno de noche en el vestíbulo." },
  { id: "gaspar", name: "Gaspar Leal", role: "Camarero", bio: "Atendía el Bar Mirador. Encontró el cuerpo." },
  { id: "irene", name: "Irene Solís", role: "Periodista", bio: "Cubría la gala para la prensa local." },
  { id: "valeria", name: "Valeria Mora", role: "Abogada", bio: "Abogada personal de Julián." },
];

export const EPILOGUE = {
  title: "Caso cerrado",
  text: [
    "Elena Vidal llevaba dos años desviando dinero del hotel a Consultoría Aurora SL, una empresa a su nombre. Julián lo descubrió y se lo dijo a Valeria: al día siguiente despediría a alguien de finanzas.",
    "Aquella noche Elena llamó dos veces a Julián para asegurarse de que seguía en el despacho, aparcó su utilitario gris en el garaje y, con una copia de la tarjeta de Tomás Ibarra hecha en la sala de contabilidad, subió en el ascensor privado.",
    "El error fue el reloj: la tarjeta original pasó por el garaje 35 segundos después de abrir el ático. Una tarjeta no puede estar en dos plantas a la vez. Tus consultas lo demostraron.",
  ],
};
