export default function Section({ id, title, innerRef, children }) {
  return (
    <section id={id} ref={innerRef} className="section">
      <h2 className="sectionHeading">{title}</h2>
      {children}
    </section>
  )
}

