import { useFormikContext } from 'formik'

const inputMetaByValidator = {
  email: { type: 'email', inputMode: 'email', autoComplete: 'email' },
  phone: { type: 'tel', inputMode: 'tel', autoComplete: 'tel' },
  website: { type: 'url', inputMode: 'url', autoComplete: 'url' },
  required: { type: 'text', inputMode: 'text', autoComplete: 'on' },
}

export default function FormField({
  name,
  value,
  placeholder,
  validator,
  errorMessage,
}) {
  const { values, errors, submitCount, setFieldValue } = useFormikContext()

  const effectiveValue = value ?? values[name] ?? ''
  const showError = submitCount > 0 && Boolean(errors?.[name])

  const meta = inputMetaByValidator[validator] ?? inputMetaByValidator.required
  const displayedError = errorMessage ?? errors?.[name]

  return (
    <div>
      <label className="fieldLabel" htmlFor={name}>
        {placeholder}
      </label>
      <input
        id={name}
        name={name}
        className="input"
        placeholder={placeholder}
        value={effectiveValue}
        type={meta.type}
        inputMode={meta.inputMode}
        autoComplete={meta.autoComplete}
        onChange={(e) => setFieldValue(name, e.target.value)}
        aria-invalid={showError ? 'true' : 'false'}
        aria-describedby={showError ? `${name}-error` : undefined}
      />

      {/* We keep validation running, but only SHOW errors after the first submit. */}
      {showError ? (
        <div id={`${name}-error`} className="errorText">
          {displayedError}
        </div>
      ) : null}
    </div>
  )
}

