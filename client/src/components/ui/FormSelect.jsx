const FormSelect = ({ label, error, options = [], ...props }) => (
  <div>
    {label && <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <select className="input-field" {...props}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
    {error && <p className="mt-1 text-xs text-danger-500">{error}</p>}
  </div>
);

export default FormSelect;
