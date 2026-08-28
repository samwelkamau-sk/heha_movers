// Material Symbols Outlined icon wrapper.
// Renders a single <span> using the Material Symbols font loaded in index.html.
export default function Icon({ name, fill = false, className = '', style }) {
  return (
    <span
      className={`material-symbols-outlined${fill ? ' icon-fill' : ''} ${className}`}
      style={style}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}
