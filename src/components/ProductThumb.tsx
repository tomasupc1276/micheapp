import { colorDeProducto } from "@/lib/formato";

/** Foto del producto; si no tiene, un bloque de color generado con su nombre. */
export default function ProductThumb({
  nombre,
  imagen,
  className = "",
}: {
  nombre: string;
  imagen?: string;
  className?: string;
}) {
  const fondo = imagen
    ? { backgroundImage: `url(${imagen})`, backgroundSize: "cover", backgroundPosition: "center" }
    : { background: colorDeProducto(nombre) };

  return <div role="img" aria-label={nombre} className={`rounded-xl ${className}`} style={fondo} />;
}
