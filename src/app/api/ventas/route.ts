import { NextResponse } from "next/server";
import { conectarDB } from "@/lib/db";
import { exigirSesion } from "@/lib/session";
import { siguienteNumero } from "@/lib/contador";
import { validarVenta } from "@/lib/validarVenta";
import { Product } from "@/models/Product";
import { Sale } from "@/models/Sale";

/**
 * Registra una venta (admin o mesero).
 *  - El precio y el costo salen de la base de datos, nunca del cliente.
 *  - Descuenta las existencias; si algún producto no alcanza, no se registra nada.
 *  - Una mesa tiene UNA sola cuenta abierta: si la mesa ya tiene un pedido pendiente,
 *    los productos nuevos se AGREGAN a ese pedido en vez de crear otra venta.
 *  - Estado: lo que registra el admin queda "cobrado"; lo del mesero queda "pendiente"
 *    (la mesa sigue activa hasta que el admin la cobre).
 */
export async function POST(req: Request) {
  const auth = await exigirSesion();
  if (!auth.ok) return auth.respuesta;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const v = validarVenta(body);
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
  const { datos } = v;
  const esAdmin = auth.sesion.rol === "admin";

  await conectarDB();

  // 1. Los productos deben existir y estar activos
  const productos = await Product.find({ _id: { $in: datos.items.map((i) => i.producto) } }).lean();
  const porId = new Map(productos.map((p) => [String(p._id), p]));

  for (const it of datos.items) {
    const p = porId.get(it.producto);
    if (!p) return NextResponse.json({ error: "Un producto del pedido ya no existe" }, { status: 409 });
    if (!p.activo) return NextResponse.json({ error: `"${p.nombre}" no está disponible` }, { status: 409 });
  }

  // 2. ¿La mesa ya tiene una cuenta abierta?
  const abierta =
    datos.tipo === "mesa"
      ? await Sale.findOne({ tipo: "mesa", mesa: datos.mesa, estado: "pendiente" }).select("_id").lean()
      : null;

  // 3. Descuenta existencias. Cada descuento solo ocurre si todavía alcanza el stock;
  //    si uno falla, se devuelven los que ya se habían descontado.
  const descontados: { id: string; cantidad: number }[] = [];
  /** Devuelve al inventario lo descontado desde la posición `desde` (0 = todo). */
  const revertir = (desde = 0) =>
    Promise.all(
      descontados.slice(desde).map((d) => Product.updateOne({ _id: d.id }, { $inc: { stock: d.cantidad } }))
    );

  for (const it of datos.items) {
    const r = await Product.updateOne(
      { _id: it.producto, activo: true, stock: { $gte: it.cantidad } },
      { $inc: { stock: -it.cantidad } }
    );
    if (r.modifiedCount !== 1) {
      await revertir();
      const nombre = porId.get(it.producto)?.nombre ?? "un producto";
      return NextResponse.json({ error: `No hay suficientes existencias de "${nombre}"` }, { status: 409 });
    }
    descontados.push({ id: it.producto, cantidad: it.cantidad });
  }

  // 4. Registra con una "foto" de nombre, precio y costo del momento
  const lineas = datos.items.map((it) => {
    const p = porId.get(it.producto)!;
    return { producto: p._id, nombre: p.nombre, precio: p.precio, costo: p.costo, cantidad: it.cantidad };
  });

  let aplicados = 0; // productos ya incluidos en la venta (para devolver el stock de los demás si algo falla)
  try {
    // 4a. Agregar a la cuenta abierta de la mesa
    if (abierta) {
      for (const l of lineas) {
        const subtotal = l.precio * l.cantidad;

        // Si ya hay una línea del mismo producto (mismo precio y costo), suma la cantidad
        let r = await Sale.updateOne(
          {
            _id: abierta._id,
            estado: "pendiente",
            items: { $elemMatch: { producto: l.producto, precio: l.precio, costo: l.costo } },
          },
          { $inc: { "items.$.cantidad": l.cantidad, total: subtotal } }
        );
        // Si no, agrega una línea nueva
        if (r.matchedCount === 0) {
          r = await Sale.updateOne(
            { _id: abierta._id, estado: "pendiente" },
            { $push: { items: l }, $inc: { total: subtotal } }
          );
        }
        // Si tampoco, la cuenta se cobró justo mientras tanto
        if (r.matchedCount === 0) {
          await revertir(aplicados);
          return NextResponse.json(
            { error: `La Mesa ${datos.mesa} ya fue cobrada. Actualiza la pantalla y registra un pedido nuevo.` },
            { status: 409 }
          );
        }
        aplicados++;
      }

      // El admin cobra al instante; el mesero deja la cuenta abierta
      await Sale.updateOne(
        { _id: abierta._id },
        { $set: esAdmin ? { estado: "cobrado", metodoPago: datos.metodoPago } : { metodoPago: datos.metodoPago } }
      );
      const venta = await Sale.findById(abierta._id).select("numero total estado").lean();
      return NextResponse.json({
        ok: true,
        agregado: true,
        id: String(abierta._id),
        numero: venta?.numero,
        total: venta?.total,
        estado: venta?.estado,
      });
    }

    // 4b. Mesa sin cuenta abierta (o para llevar): crea una venta nueva
    const total = lineas.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
    const estado = esAdmin ? "cobrado" : "pendiente";

    const venta = await Sale.create({
      numero: await siguienteNumero("ventas"),
      tipo: datos.tipo,
      mesa: datos.tipo === "mesa" ? datos.mesa : undefined,
      items: lineas,
      metodoPago: datos.metodoPago,
      total,
      estado,
      mesero: auth.sesion.sub,
    });

    return NextResponse.json(
      { ok: true, agregado: false, id: String(venta._id), numero: venta.numero, total, estado },
      { status: 201 }
    );
  } catch (err) {
    await revertir(aplicados);
    throw err;
  }
}
