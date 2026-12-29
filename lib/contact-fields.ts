export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
export const digits = (v: string) => v.replace(/\D/g, '')
/** Un celular argentino (549…) tiene 13 dígitos; para el resto alcanza con un largo razonable. */
export const isPhone = (v: string) => {
  const d = digits(v)
  return /^[+()\-\s\d]+$/.test(v) && (d.startsWith('549') ? d.length === 13 : d.length >= 8 && d.length <= 15)
}
