"use client";

interface Props {
  action: () => Promise<void>;
  mensaje?: string;
  label?: string;
}

const btnDanger: React.CSSProperties = {
  padding: "0.4rem 0.85rem",
  borderRadius: "6px",
  background: "rgba(192,57,43,0.12)",
  border: "1px solid rgba(192,57,43,0.3)",
  color: "var(--color-rojo)",
  fontSize: "0.8rem",
  cursor: "pointer",
};

export default function BtnEliminar({ action, mensaje = "¿Eliminar este elemento?", label = "Eliminar" }: Props) {
  return (
    <form action={async () => {
      if (!confirm(mensaje)) return;
      await action();
    }}>
      <button type="submit" style={btnDanger}>{label}</button>
    </form>
  );
}
