import { useEffect, useState } from "react";
import api from "../../services/api";

const CATEGORIAS = ["clásicos", "de autor", "aperitivos", "sin alcohol"];

// El formulario vacío (para un cóctel nuevo)
const FORM_VACIO = {
  name: "",
  category: "clásicos",
  price: "",
  description: "",
  ingredients: "", // en el formulario es texto: "Vodka, Lima, Soda"
  image: "/images/cocteles/",
  available: true,
};

function AdminCarta() {
  const [cocteles, setCocteles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // editando: null = formulario cerrado · "nuevo" = creando · un _id = editando ese cóctel
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(FORM_VACIO);

  // 1. Pedimos TODOS los cócteles (también los ocultos)
  useEffect(() => {
    async function cargarCocteles() {
      try {
        const respuesta = await api.get("/api/cocktails/all");
        setCocteles(respuesta.data);
      } catch (err) {
        console.error(err);
        setError("No hemos podido cargar la carta.");
      } finally {
        setCargando(false);
      }
    }

    cargarCocteles();
  }, []);

  // 2. Abrir el formulario vacío
  function abrirNuevo() {
    setForm(FORM_VACIO);
    setEditando("nuevo");
    setError(null);
  }

  // 3. Abrir el formulario con los datos de un cóctel
  function abrirEditar(coctel) {
    setForm({
      ...coctel,
      ingredients: coctel.ingredients.join(", "), // array → texto
    });
    setEditando(coctel._id);
    setError(null);
  }

  function cerrarForm() {
    setEditando(null);
    setForm(FORM_VACIO);
  }

  // 4. Un solo handleChange. El checkbox guarda "checked", el resto "value"
  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  // 5. Guardar: crear (POST) o editar (PUT)
  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    // Preparamos los datos como los espera el servidor
    const datos = {
      ...form,
      price: Number(form.price),
      // "Vodka, Lima , Soda" → ["Vodka", "Lima", "Soda"]
      ingredients: form.ingredients
        .split(",")
        .map((ing) => ing.trim())
        .filter((ing) => ing !== ""),
    };

    try {
      if (editando === "nuevo") {
        const respuesta = await api.post("/api/cocktails", datos);
        setCocteles([...cocteles, respuesta.data]);
      } else {
        const respuesta = await api.put(`/api/cocktails/${editando}`, datos);
        setCocteles(cocteles.map((c) => (c._id === editando ? respuesta.data : c)));
      }
      cerrarForm();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "No hemos podido guardar el cóctel.");
    }
  }

  // 6. Mostrar / ocultar en la carta pública sin abrir el formulario
  async function cambiarVisible(coctel) {
    try {
      const respuesta = await api.put(`/api/cocktails/${coctel._id}`, {
        ...coctel,
        available: !coctel.available, // lo contrario de lo que tenía
      });
      setCocteles(cocteles.map((c) => (c._id === coctel._id ? respuesta.data : c)));
    } catch (err) {
      console.error(err);
      setError("No hemos podido cambiar la visibilidad.");
    }
  }

  // 7. Borrar
  async function borrar(coctel) {
    const seguro = window.confirm(`¿Borrar «${coctel.name}» de la carta? No se puede deshacer.`);
    if (!seguro) return;

    try {
      await api.delete(`/api/cocktails/${coctel._id}`);
      setCocteles(cocteles.filter((c) => c._id !== coctel._id));
    } catch (err) {
      console.error(err);
      setError("No hemos podido borrar el cóctel.");
    }
  }

  if (cargando) return <p className="admin-message">Cargando carta…</p>;

  return (
    <section>
      <div className="carta-top">
        <p className="carta-total">
          {cocteles.length} cócteles · {cocteles.filter((c) => c.available).length} visibles en la web
        </p>
        {editando === null && (
          <button className="admin-boton" onClick={abrirNuevo}>
            + Nuevo cóctel
          </button>
        )}
      </div>

      {error && <p className="admin-error">{error}</p>}

      {/* ===== Formulario (crear o editar) ===== */}
      {editando !== null && (
        <form className="carta-form" onSubmit={handleSubmit}>
          <p className="carta-form-titulo">
            {editando === "nuevo" ? "Nuevo cóctel" : `Editando «${form.name}»`}
          </p>

          <div className="carta-form-grid">
            <label>
              Nombre
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>

            <label>
              Categoría
              <select name="category" value={form.category} onChange={handleChange}>
                {CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Precio (€)
              <input
                name="price"
                type="number"
                min="0"
                step="0.5"
                value={form.price}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Foto (ruta)
              <input name="image" value={form.image} onChange={handleChange} />
            </label>
          </div>

          <label>
            Descripción
            <textarea name="description" rows="2" value={form.description} onChange={handleChange} />
          </label>

          <label>
            Ingredientes (separados por comas)
            <input
              name="ingredients"
              value={form.ingredients}
              onChange={handleChange}
              placeholder="Ginebra, Vermut rojo, Bitter"
            />
          </label>

          <label className="carta-check">
            <input name="available" type="checkbox" checked={form.available} onChange={handleChange} />
            Visible en la carta de la web
          </label>

          <div className="carta-form-botones">
            <button type="submit" className="admin-boton">
              Guardar
            </button>
            <button type="button" className="admin-boton secundario" onClick={cerrarForm}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* ===== Lista ===== */}
      <ul className="admin-lista">
        {cocteles.map((coctel) => (
          <li key={coctel._id} className={coctel.available ? "carta-fila" : "carta-fila oculto"}>
            <div className="carta-foto">
              {coctel.image && <img src={coctel.image} alt="" />}
            </div>

            <div>
              <p className="admin-nombre">{coctel.name}</p>
              <p className="admin-contacto">{coctel.category}</p>
            </div>

            <p className="carta-precio">{coctel.price} €</p>

            <div className="admin-acciones">
              <button onClick={() => cambiarVisible(coctel)}>
                {coctel.available ? "Ocultar" : "Mostrar"}
              </button>
              <button onClick={() => abrirEditar(coctel)}>Editar</button>
              <button className="admin-borrar" onClick={() => borrar(coctel)}>
                Borrar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default AdminCarta;
