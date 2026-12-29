export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
export const digits = (v: string) => v.replace(/\D/g, '')
/** Un celular argentino (549…) tiene 13 dígitos; para el resto alcanza con un largo razonable. */
export const isPhone = (v: string) => {
  const d = digits(v)
  return /^[+()\-\s\d]+$/.test(v) && (d.startsWith('549') ? d.length === 13 : d.length >= 8 && d.length <= 15)
}

/** El contacto se guarda en un solo texto, "WhatsApp / mail", con uno de los dos o los dos. Acá se separa. */
export const partesContacto = (contacto: string) => {
  const partes = contacto.split(/\s+\/\s+/).map((v) => v.trim())
  return {whatsapp: partes.find(isPhone) ?? '', mail: partes.find(isEmail) ?? ''}
}
