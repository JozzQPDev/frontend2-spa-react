export default function FormField({ label, htmlFor, required = false, hint, children }) {
  return (
    <div>
      <label className="label-field" htmlFor={htmlFor}>
        {label}
        {required && <span className="ml-0.5 text-accent-dark">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
    </div>
  );
}
